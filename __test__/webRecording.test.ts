/** A recording by VROARSessionRecorderIOS, read for the web replay: 16-bit PNGs, the turn, and depth by time. */
import { deflateSync } from "zlib";
import { decodeGreyPng, readViroRecording, turnClockwise } from "../components/Web/viroRecording";

describe("a recording", () => {
  const chunk = (type: string, body: Buffer) => {
    const size = Buffer.alloc(4);
    size.writeUInt32BE(body.length);
    return Buffer.concat([size, Buffer.from(type), body, Buffer.alloc(4)]);
  };
  const png = (width: number, height: number, bits: number, raw: number[]) => {
    const head = Buffer.alloc(13);
    head.writeUInt32BE(width, 0);
    head.writeUInt32BE(height, 4);
    head[8] = bits;
    return new Uint8Array(Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]),
      chunk("IHDR", head), chunk("IDAT", deflateSync(Buffer.from(raw))), chunk("IEND", Buffer.alloc(0)),
    ]));
  };

  it("keeps all 16 bits, through every row filter", async () => {
    // 2x5 pixels, one row a filter: 0x0102 0x0304 each time.
    const rows = [
      [0, 1, 2, 3, 4],
      [1, 1, 2, 2, 2],
      [2, 0, 0, 0, 0],
      [3, 1, 1, 1, 1], // minus the floor of the mean of left and up
      [4, 0, 0, 0, 0],
    ];
    const { data, width, height } = await decodeGreyPng(png(2, 5, 16, rows.flat()));
    expect([width, height]).toEqual([2, 5]);
    expect([...data]).toEqual(Array(5).fill([0x0102, 0x0304]).flat());
  });

  it("turns the sensor's picture as the video is shown", () => {
    const d = new Uint8Array([1, 2, 3, 4, 5, 6]); // 1 2 3 / 4 5 6
    expect(turnClockwise(d, 3, 2, 90)).toEqual({ data: new Uint8Array([4, 1, 5, 2, 6, 3]), width: 2, height: 3 });
    expect(turnClockwise(d, 3, 2, 180)).toEqual({ data: new Uint8Array([6, 5, 4, 3, 2, 1]), width: 3, height: 2 });
    expect(turnClockwise(d, 3, 2, 270)).toEqual({ data: new Uint8Array([3, 6, 2, 5, 1, 4]), width: 2, height: 3 });
  });

  it("gives each frame the nearest depth in time, and none when there is no near one", async () => {
    const pose = (t: number) => ({ type: "pose", t, orientation: [0, 0, 0, 1], position: [0, 0, 0] });
    const depth = (t: number, file: string) => ({ type: "depth", t, file, width: 2, height: 1, scale: 1000, source: "lidar" });
    const text = [
      { type: "header", intrinsics: { fx: 1, fy: 1, cx: 1, cy: 1, width: 4, height: 3 }, video_rotation: 90 },
      pose(5e9), depth(5e9, "depth/a.png"), pose(5.06e9), depth(5.1e9, "depth/b.png"), pose(9e9),
    ].map((l) => JSON.stringify(l)).join("\n") + '\n{"type":"pose","t":9';
    const fetched: string[] = [];
    global.fetch = (async (url: string) => {
      fetched.push(url);
      const body = png(2, 1, 16, [0, ...(url.endsWith("a.png") ? [3, 232] : [7, 208]), 0, 0]);
      return { ok: true, arrayBuffer: async () => body.buffer };
    }) as unknown as typeof fetch;
    const playback = readViroRecording(text, (f) => `rec/${f}`);
    expect(playback.videoUrl).toBe("rec/video.mp4");
    expect(playback.frames).toHaveLength(3);
    expect(playback.frames[0]!.t).toBeCloseTo(0.01);
    expect(playback.intrinsicsRotation).toBe(-90);
    const first = (await playback.depth!(0))!;
    expect([first.width, first.height]).toEqual([1, 2]);
    expect([...first.data]).toEqual([1, 0]);
    expect((await playback.depth!(1))!.data[0]).toBe(2);
    expect(await playback.depth!(2)).toBeNull();
    await playback.depth!(0);
    expect(fetched).toEqual(["rec/depth/a.png", "rec/depth/b.png"]);
  });
});
