/**
 * Reads a recording made by `startRecording(dir, { depth: true })` into what the
 * web navigator replays: `arOptions={{ playback }}`.
 *
 * The folder holds session.jsonl (one JSON object a line: `header`, `imu`,
 * `pose`, `depth`), video.mp4 and, with depth on, depth/NNNNNN.png (16-bit grey,
 * millimetres) with depth/NNNNNN_c.png (8-bit confidence). Written by
 * VROARSessionRecorderIOS.mm. Everything in it is in the sensor's own landscape;
 * `video_rotation` is the clockwise turn players show the video with.
 */
import type { ArPlaybackFrame, ArPlaybackSource } from "@reactvision/viro-web-renderer";
import type { ViroDepthMap, ViroPlaybackDepth } from "./viroDepth";

export type ViroRecordingPlayback = ArPlaybackSource & { depth?: ViroPlaybackDepth };

type Intrinsics = { fx: number; fy: number; cx: number; cy: number };
type DepthLine = { t: number; file: string; confidence?: string; scale?: number; source?: string };

/** The recorder takes depth at 10 Hz; a frame further than this from any map has none. */
const MAX_DEPTH_AGE_S = 0.15;
/** Decoded maps kept: a replay steps forward, and each is about 250 KB. */
const KEPT_MAPS = 8;

/**
 * @param sessionJsonl the text of session.jsonl
 * @param urlOf where a file of the folder can be fetched, e.g. "video.mp4" or "depth/000000.png"
 */
export function readViroRecording(sessionJsonl: string, urlOf: (file: string) => string): ViroRecordingPlayback {
  let header: { intrinsics: Intrinsics & { width: number; height: number }; video_rotation?: number } | null = null;
  const poses: { t: number; orientation: number[]; position: number[] }[] = [];
  const depths: DepthLine[] = [];
  for (const line of sessionJsonl.split("\n")) {
    if (!line.trim()) continue;
    let entry: any;
    try {
      entry = JSON.parse(line);
    } catch {
      continue; // A recording cut short ends in half a line.
    }
    if (entry.type === "header") header = entry;
    else if (entry.type === "pose") poses.push(entry);
    else if (entry.type === "depth") depths.push(entry);
  }
  if (!header || !poses.length) throw new Error("not a Viro recording: session.jsonl has no header or no poses");

  // The video starts at the first pose. Aim between a frame and the next one, so
  // rounding cannot land the seek on the frame before.
  const start = poses[0]!.t;
  const frames = poses.map((pose, i): ArPlaybackFrame => {
    const next = poses[i + 1]?.t ?? pose.t;
    return {
      t: (pose.t - start + Math.min(next - pose.t, 2e7) / 2) / 1e9,
      q: pose.orientation as [number, number, number, number],
      p: pose.position as [number, number, number],
    };
  });

  const { width, height, fx, fy, cx, cy } = header.intrinsics;
  const turn = header.video_rotation ?? 90;
  const cache = new Map<string, Promise<ViroDepthMap>>();
  const load = (line: DepthLine): Promise<ViroDepthMap> => {
    let map = cache.get(line.file);
    if (!map) {
      map = loadDepth(line, urlOf, turn);
      cache.set(line.file, map);
      if (cache.size > KEPT_MAPS) cache.delete(cache.keys().next().value!);
    }
    return map;
  };
  return {
    videoUrl: urlOf("video.mp4"),
    frames,
    intrinsics: { fx, fy, cx, cy },
    intrinsicsSize: { width, height },
    // The session takes the container's sign, where clockwise is negative.
    intrinsicsRotation: turn ? -turn : 0,
    ...(depths.length
      ? {
          depth: (index: number) => {
            const pose = poses[index];
            const line = pose && nearest(depths, pose.t);
            return line && Math.abs(line.t - pose.t) <= MAX_DEPTH_AGE_S * 1e9 ? load(line) : null;
          },
        }
      : null),
  };
}

function nearest(lines: DepthLine[], t: number): DepthLine | undefined {
  let best: DepthLine | undefined;
  for (const line of lines) if (!best || Math.abs(line.t - t) < Math.abs(best.t - t)) best = line;
  return best;
}

async function loadDepth(line: DepthLine, urlOf: (file: string) => string, turn: number): Promise<ViroDepthMap> {
  const read = async (file: string) => {
    const response = await fetch(urlOf(file));
    if (!response.ok) throw new Error(`recording: ${file} (${response.status})`);
    return decodeGreyPng(new Uint8Array(await response.arrayBuffer()));
  };
  const [depth, confidence] = await Promise.all([read(line.file), line.confidence ? read(line.confidence) : null]);
  const metres = new Float32Array(depth.data.length);
  const scale = line.scale ?? 1000;
  for (let i = 0; i < metres.length; i++) metres[i] = depth.data[i]! / scale;
  const turned = turnClockwise(metres, depth.width, depth.height, turn);
  return {
    ...turned,
    estimated: line.source !== undefined && line.source !== "lidar",
    ...(confidence && confidence.width === depth.width && confidence.height === depth.height
      ? { confidence: turnClockwise(confidence.data as Uint8Array, depth.width, depth.height, turn).data }
      : null),
  };
}

/** The pixels as they lie after the image is turned clockwise by a multiple of 90 degrees. */
export function turnClockwise<T extends Float32Array | Uint8Array>(
  data: T,
  width: number,
  height: number,
  degrees: number,
): { data: T; width: number; height: number } {
  const turns = ((Math.round(degrees / 90) % 4) + 4) % 4;
  if (turns === 0) return { data, width, height };
  const out = new (data.constructor as new (n: number) => T)(data.length);
  const w = turns === 2 ? width : height;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const to =
        turns === 1
          ? x * w + (height - 1 - y)
          : turns === 2
            ? (height - 1 - y) * w + (width - 1 - x)
            : (width - 1 - x) * w + y;
      out[to] = data[y * width + x]!;
    }
  }
  return { data: out, width: w, height: turns === 2 ? height : width };
}

/**
 * An 8- or 16-bit grey PNG's own values. The browser's decoder cannot be used:
 * a canvas gives back 8 bits, and 16-bit millimetres lose all but 25 cm steps.
 */
export async function decodeGreyPng(
  png: Uint8Array,
): Promise<{ data: Uint8Array | Uint16Array; width: number; height: number }> {
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
  if (png.length < 33 || view.getUint32(0) !== 0x89504e47) throw new Error("not a PNG");
  let width = 0;
  let height = 0;
  let bits = 0;
  const parts: Uint8Array[] = [];
  for (let at = 8; at + 8 <= png.length; ) {
    const size = view.getUint32(at);
    const type = String.fromCharCode(...png.subarray(at + 4, at + 8));
    const body = at + 8;
    if (type === "IHDR") {
      width = view.getUint32(body);
      height = view.getUint32(body + 4);
      bits = png[body + 8]!;
      if ((bits !== 8 && bits !== 16) || png[body + 9] !== 0 || png[body + 12] !== 0) {
        throw new Error("a depth PNG has to be 8- or 16-bit grey and not interlaced");
      }
    } else if (type === "IDAT") parts.push(png.subarray(body, body + size));
    else if (type === "IEND") break;
    at = body + size + 4;
  }
  const raw = new Uint8Array(
    await new Response(new Blob(parts as BlobPart[]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer(),
  );

  const bytes = bits / 8;
  const stride = width * bytes;
  if (raw.length < (stride + 1) * height) throw new Error("a depth PNG ends early");
  const rows = new Uint8Array(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]!;
    const from = y * (stride + 1) + 1;
    const to = y * stride;
    for (let i = 0; i < stride; i++) {
      const left = i >= bytes ? rows[to + i - bytes]! : 0;
      const up = y ? rows[to + i - stride]! : 0;
      const corner = y && i >= bytes ? rows[to + i - stride - bytes]! : 0;
      const guess =
        filter === 1 ? left : filter === 2 ? up : filter === 3 ? (left + up) >> 1 : filter === 4 ? paeth(left, up, corner) : 0;
      rows[to + i] = raw[from + i]! + guess;
    }
  }
  if (bits === 8) return { data: rows, width, height };
  const data = new Uint16Array(width * height);
  for (let i = 0; i < data.length; i++) data[i] = (rows[2 * i]! << 8) | rows[2 * i + 1]!;
  return { data, width, height };
}

function paeth(left: number, up: number, corner: number): number {
  const p = left + up - corner;
  const [a, b, c] = [Math.abs(p - left), Math.abs(p - up), Math.abs(p - corner)];
  return a <= b && a <= c ? left : b <= c ? up : corner;
}
