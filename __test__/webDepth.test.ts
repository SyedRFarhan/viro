/**
 * Depth on the web: what the renderer is handed, and what a hit test reads back
 * through the picture's crop.
 */
import type { ViroArSession, ViroWebRenderer } from "@reactvision/viro-web-renderer";
import { resetUnsupportedWarnings } from "../components/Utilities/ViroUnsupported";
import {
  attachPlaybackDepth,
  depthHit,
  setDepthMap,
  setOcclusionMode,
  type ViroDepthMap,
} from "../components/Web/viroDepth";

const flat = (metres: number, width = 4, height = 4): ViroDepthMap => ({
  data: new Float32Array(width * height).fill(metres),
  width,
  height,
});
const rendererWith = (wasmModule: object) => ({ wasmModule }) as unknown as ViroWebRenderer;

describe("setOcclusionMode and setDepthMap", () => {
  let warn: jest.SpyInstance;
  beforeEach(() => {
    resetUnsupportedWarnings();
    warn = jest.spyOn(console, "warn").mockImplementation(() => undefined);
  });
  afterEach(() => warn.mockRestore());

  it("hands the map over and forgets it on null", () => {
    const m = { viroARSetDepthMap: jest.fn(() => true), viroARClearDepthMap: jest.fn() };
    const renderer = rendererWith(m);
    const map = { ...flat(2), estimated: true };
    expect(setDepthMap(renderer, map)).toBe(true);
    expect(m.viroARSetDepthMap).toHaveBeenCalledWith(map.data, 4, 4, true);
    expect(setDepthMap(renderer, null)).toBe(true);
    expect(m.viroARClearDepthMap).toHaveBeenCalledTimes(1);
  });

  it("does not leave the last map on when a new one is refused", () => {
    const m = { viroARSetDepthMap: jest.fn(() => false), viroARClearDepthMap: jest.fn() };
    expect(setDepthMap(rendererWith(m), flat(2))).toBe(false);
    expect(m.viroARClearDepthMap).toHaveBeenCalled();
  });

  it("warns on a renderer without depth only when depth was asked for", () => {
    const old = rendererWith({});
    setOcclusionMode(old, undefined);
    setDepthMap(old, null);
    expect(warn).not.toHaveBeenCalled();
    setOcclusionMode(old, "depthBased");
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it("says that peopleOnly does nothing", () => {
    setOcclusionMode(rendererWith({ viroARSetOcclusionMode: (mode: string) => mode !== "peopleOnly" }), "peopleOnly");
    expect(warn).toHaveBeenCalledTimes(1);
  });
});

describe("attachPlaybackDepth", () => {
  it("sets a frame's depth right after the frame, and none past the end", async () => {
    const order: string[] = [];
    const renderer = rendererWith({
      viroARSetDepthMap: (_d: Float32Array, w: number) => (order.push(`depth ${w}`), true),
      viroARClearDepthMap: () => order.push("clear"),
    });
    const session = {
      renderPlaybackFrame: async (i: number) => (order.push(`frame ${i}`), i < 2),
    } as unknown as ViroArSession;
    attachPlaybackDepth(renderer, session, (i) => (i === 0 ? flat(1, 7, 1) : null));
    expect(await session.renderPlaybackFrame(0)).toBe(true);
    expect(await session.renderPlaybackFrame(1)).toBe(true);
    expect(await session.renderPlaybackFrame(2)).toBe(false);
    expect(order).toEqual(["frame 0", "depth 7", "frame 1", "clear", "frame 2"]);
  });
});

describe("depthHit", () => {
  // A 100x100 picture seen through a 50x100 viewport: a quarter is cut off each side.
  const picture = { intr: { fx: 100, fy: 100, cx: 50, cy: 50 }, width: 100, height: 100 };
  const view = {
    position: [1, 2, 3] as [number, number, number],
    orientation: [0, 0, 0, 1] as [number, number, number, number],
    fx: 100, fy: 100, cx: 25, cy: 50,
    element: { clientWidth: 50, clientHeight: 100 },
  };

  it("puts the point at that depth along the camera's axis", () => {
    const hit = depthHit(flat(2), view, picture, 25, 0)!;
    expect(hit.type).toBe("DepthPoint");
    expect(hit.position[0]).toBeCloseTo(1);
    expect(hit.position[1]).toBeCloseTo(3); // 50 px up at 100 px focal, 2 m away: 1 m up
    expect(hit.position[2]).toBeCloseTo(1);
    expect(hit.depthValue).toBe(2);
    expect(hit.distance).toBeCloseTo(Math.sqrt(5));
  });

  it("reads the map through the same crop as the picture", () => {
    const columns = { data: new Float32Array([1, 2, 3, 4]), width: 4, height: 1 };
    expect(depthHit(columns, view, picture, 1, 50)!.depthValue).toBe(2);
    expect(depthHit(columns, view, picture, 49, 50)!.depthValue).toBe(3);
    // Without a picture (a virtual camera) the map covers the viewport itself.
    expect(depthHit(columns, view, null, 1, 50)!.depthValue).toBe(1);
  });

  it("finds nothing where nothing was measured or it is not trusted", () => {
    expect(depthHit(flat(0), view, picture, 25, 50)).toBeNull();
    expect(depthHit({ ...flat(2), confidence: new Uint8Array(16) }, view, picture, 25, 50)).toBeNull();
    expect(depthHit({ ...flat(2), confidence: new Uint8Array(16).fill(127) }, view, picture, 25, 50)).not.toBeNull();
  });
});
