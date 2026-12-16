/**
 * Copyright © 2026 ReactVision
 *
 * The fork's video settings: a take without options makes the same native call as before, one
 * with options uses the method that carries them, and a platform without the native side keeps
 * recording or answers "nothing to choose from".
 */
let mockNativeModules: Record<string, unknown> = {};

jest.mock("react-native", () => ({
  get NativeModules() {
    return mockNativeModules;
  },
  Platform: { OS: "ios", constants: {}, select: (o: any) => o.ios ?? o.default },
  StyleSheet: { create: (s: any) => s },
  findNodeHandle: () => 42,
  requireNativeComponent: () => "VRTARSceneNavigator",
  Text: "Text",
  View: "View",
}));

function load<T>(nativeModule: Record<string, unknown> | null, use: () => T): T {
  mockNativeModules = nativeModule ? { VRTARSceneNavigatorModule: nativeModule } : {};
  let result!: T;
  jest.isolateModules(() => {
    result = use();
  });
  return result;
}

const navigatorWith = (nativeModule: Record<string, unknown> | null) =>
  load(nativeModule, () => {
    const Navigator =
      require("../components/AR/ViroARSceneNavigator").ViroARSceneNavigatorClass;
    return new Navigator({ initialScene: { scene: () => null } }).arSceneNavigator;
  });

const getSupportedARVideoFormatsWith = (nativeModule: Record<string, unknown> | null) =>
  load(nativeModule, () =>
    require("../components/AR/ViroARVideoFormats").getSupportedARVideoFormats
  );

const format = {
  id: "AVCaptureDeviceTypeBuiltInWideAngleCamera:1920x1440@60",
  width: 1920,
  height: 1440,
  framesPerSecond: 60,
  captureDeviceType: "AVCaptureDeviceTypeBuiltInWideAngleCamera",
  videoHDRSupported: true,
  recommendedForHighResolutionCapture: false,
};
const onError = () => {};

describe("startVideoRecording", () => {
  const start = (options?: object) => {
    const startVideoRecording = jest.fn();
    const startVideoRecordingWithOptions = jest.fn();
    navigatorWith({
      startVideoRecording,
      startVideoRecordingWithOptions,
    }).startVideoRecording("take", false, onError, options);
    return { startVideoRecording, startVideoRecordingWithOptions };
  };

  it.each([[undefined], [{}], [{ burnInObjects: true }], [{ bitrate: 0 }]])(
    "makes the call without options for %j",
    (options) => {
      const native = start(options);
      expect(native.startVideoRecording).toHaveBeenCalledWith(42, "take", false, onError);
      expect(native.startVideoRecordingWithOptions).not.toHaveBeenCalled();
    }
  );

  it("passes the bit rate and the clean picture on", () => {
    const native = start({ bitrate: 20_000_000.4, burnInObjects: false });
    expect(native.startVideoRecordingWithOptions).toHaveBeenCalledWith(
      42,
      "take",
      false,
      { bitrate: 20_000_000, burnInObjects: false },
      onError
    );
    expect(native.startVideoRecording).not.toHaveBeenCalled();
  });

  it("still records, with a warning, where native has no options", () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const startVideoRecording = jest.fn();
    navigatorWith({ startVideoRecording }).startVideoRecording("take", false, onError, {
      burnInObjects: false,
    });
    expect(startVideoRecording).toHaveBeenCalledWith(42, "take", false, onError);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("startVideoRecording options"));
    warn.mockRestore();
  });
});

describe("video formats", () => {
  it("lists what native lists", async () => {
    const getSupportedVideoFormats = jest.fn(async () => [format]);
    await expect(getSupportedARVideoFormatsWith({ getSupportedVideoFormats })()).resolves.toEqual([
      format,
    ]);
  });

  it("is empty without native", async () => {
    await expect(getSupportedARVideoFormatsWith({})()).resolves.toEqual([]);
    await expect(getSupportedARVideoFormatsWith(null)()).resolves.toEqual([]);
  });

  it("reports the active format, and null without native", async () => {
    const getActiveVideoFormat = jest.fn(async () => format);
    await expect(navigatorWith({ getActiveVideoFormat }).getActiveVideoFormat()).resolves.toEqual(
      format
    );
    expect(getActiveVideoFormat).toHaveBeenCalledWith(42);
    await expect(navigatorWith({}).getActiveVideoFormat()).resolves.toBeNull();
  });
});
