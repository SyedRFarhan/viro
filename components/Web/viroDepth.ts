/**
 * Real-world depth on the web: what lets a real surface hide AR content, and
 * what a hit test reads when no plane was found.
 *
 * The browser measures no depth, so the host supplies it: a recording's LiDAR
 * maps (viroRecording.ts), a made-up room, or a model's guess. virocore then
 * runs the same occlusion shader as on a phone (createOcclusionMaskModifier).
 *
 * The calls go straight to the WASM module, because viro-web-renderer's scene
 * API has no depth. A binary built before they existed keeps drawing as it
 * did, with one warning.
 */
import type { ViroArSession, ViroWebRenderer } from "@reactvision/viro-web-renderer";
import type { ViroOcclusionMode } from "../AR/ViroARSceneNavigator";
import type { ViroARHitTestResult } from "../Types/ViroEvents";
import { warnUnsupported } from "../Utilities/ViroUnsupported";
import type { CameraView } from "./viroDrag";
import { rotateByQuaternion, type Vec3 } from "./viroMath";

/**
 * The depth of the camera picture: metres along the camera's forward axis (what
 * ARKit's sceneDepth holds), not along each pixel's own ray. Row 0 is the top.
 * It covers the whole picture before the viewport crops it, the way up the
 * picture is shown, at any resolution. 0 is "not measured" and hides nothing.
 */
export type ViroDepthMap = {
  data: Float32Array;
  width: number;
  height: number;
  /** A model's guess rather than a measurement: the shader then allows it no tolerance, as on native. */
  estimated?: boolean;
  /** 0 to 255 per pixel. Only hit tests read it; native's occlusion does not either. */
  confidence?: Uint8Array;
};

/** A recording's depth for one of its frames, or null where it has none. */
export type ViroPlaybackDepth = (
  frameIndex: number,
) => ViroDepthMap | null | undefined | Promise<ViroDepthMap | null | undefined>;

export type ViroDepthHit = ViroARHitTestResult & { position: Vec3; distance: number };

type DepthModule = {
  viroARSetOcclusionMode?: (mode: string) => boolean;
  viroARSetDepthMap?: (data: Float32Array, width: number, height: number, estimated: boolean) => boolean;
  viroARClearDepthMap?: () => void;
};

const maps = new WeakMap<ViroWebRenderer, ViroDepthMap>();

const depthModule = (renderer: ViroWebRenderer) => renderer.wasmModule as unknown as DepthModule;

const OLD_BINARY = "This virocore web build takes no depth maps; real surfaces do not hide content.";

/** Native's `occlusionMode` prop. Only "depthBased" hides anything on the web. */
export function setOcclusionMode(renderer: ViroWebRenderer, mode: ViroOcclusionMode | undefined): void {
  const m = depthModule(renderer);
  const wanted = mode ?? "disabled";
  if (typeof m.viroARSetOcclusionMode !== "function") {
    if (wanted !== "disabled") warnUnsupported(`occlusionMode="${wanted}"`, "this web renderer", OLD_BINARY);
    return;
  }
  if (!m.viroARSetOcclusionMode(wanted)) {
    warnUnsupported(`occlusionMode="${wanted}"`, "the web", "Nothing finds people in the picture; use depthBased.");
  }
}

/**
 * The depth of the picture now on screen; null when there is none. The AR scene
 * has to be running (a session or a virtual camera), and starting one again
 * forgets the map. The data is copied, so the array can be reused. False when
 * the renderer did not take it.
 */
export function setDepthMap(renderer: ViroWebRenderer, map: ViroDepthMap | null): boolean {
  const m = depthModule(renderer);
  if (typeof m.viroARSetDepthMap !== "function" || typeof m.viroARClearDepthMap !== "function") {
    if (map) warnUnsupported("A depth map", "this web renderer", OLD_BINARY);
    return false;
  }
  if (map && m.viroARSetDepthMap(map.data, map.width, map.height, !!map.estimated)) {
    maps.set(renderer, map);
    return true;
  }
  m.viroARClearDepthMap();
  maps.delete(renderer);
  return map === null;
}

/**
 * Makes a replay hand over each frame's depth with the frame. The map is read
 * first and set right after the pose, before the browser can draw in between,
 * so no drawn frame pairs one frame's depth with another's picture.
 */
export function attachPlaybackDepth(
  renderer: ViroWebRenderer,
  session: ViroArSession,
  depthAt: ViroPlaybackDepth,
): void {
  const render = session.renderPlaybackFrame.bind(session);
  session.renderPlaybackFrame = async (index: number) => {
    const map = await depthAt(index);
    const drawn = await render(index);
    if (drawn) setDepthMap(renderer, map ?? null);
    return drawn;
  };
}

type Picture = { intr: { fx: number; fy: number; cx: number; cy: number }; width: number; height: number };

/**
 * What the depth map says is under a viewport point (CSS pixels from the view's
 * top left), as native's authoritative DepthPoint: null with no map, nothing
 * measured there, or a confidence native would not trust.
 */
export function hitTestDepth(
  renderer: ViroWebRenderer,
  view: CameraView,
  session: ViroArSession | null,
  x: number,
  y: number,
): ViroDepthHit | null {
  const map = maps.get(renderer);
  return map ? depthHit(map, view, pictureOf(session), x, y) : null;
}

// Private on the session, which crops the picture to the viewport with it. A
// virtual camera has no picture: its map covers the viewport.
const pictureOf = (session: ViroArSession | null) =>
  (session as unknown as { appliedIntrinsics?: Picture | null } | null)?.appliedIntrinsics ?? null;

export function depthHit(
  map: ViroDepthMap,
  view: Pick<CameraView, "position" | "orientation" | "fx" | "fy" | "cx" | "cy"> & {
    element: { clientWidth: number; clientHeight: number };
  },
  picture: Picture | null,
  x: number,
  y: number,
): ViroDepthHit | null {
  // The ray at one metre forward; the picture sees the same ray at its own pixel.
  const rx = (x - view.cx) / view.fx;
  const ry = (y - view.cy) / view.fy;
  const u = picture ? (rx * picture.intr.fx + picture.intr.cx) / picture.width : x / view.element.clientWidth;
  const v = picture ? (ry * picture.intr.fy + picture.intr.cy) / picture.height : y / view.element.clientHeight;
  if (!(u >= 0 && u <= 1 && v >= 0 && v <= 1)) return null;

  const at =
    Math.min(map.height - 1, Math.floor(v * map.height)) * map.width +
    Math.min(map.width - 1, Math.floor(u * map.width));
  const depth = map.data[at]!;
  if (!(depth > 0)) return null;
  const confidence = map.confidence ? map.confidence[at]! / 255 : undefined;
  // Native's gate for LiDAR: ARKit's "low" is out, "medium" and "high" are in.
  if (confidence !== undefined && confidence <= 0.3) return null;

  const offset = rotateByQuaternion(view.orientation, [rx * depth, -ry * depth, -depth]);
  const p = view.position;
  const position: Vec3 = [p[0] + offset[0], p[1] + offset[1], p[2] + offset[2]];
  return {
    type: "DepthPoint",
    transform: { position: [...position] as Vec3, rotation: [0, 0, 0], scale: [1, 1, 1] },
    hasDepthData: true,
    depthValue: depth,
    ...(confidence !== undefined ? { depthConfidence: confidence } : null),
    depthSource: map.estimated ? "monocular" : "lidar",
    position,
    distance: Math.hypot(...offset),
  };
}
