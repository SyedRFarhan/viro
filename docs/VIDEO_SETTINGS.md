# Video settings (fork, iOS)

Three settings JavaScript can change without a new native build. Left out, each one keeps the
behaviour of 2.62.0-rc.1. Android ignores them.

## Bit rate of a take

```ts
arSceneNavigator.startVideoRecording("take", false, onError, { bitrate: 20_000_000 });
```

`bitrate` is the video bit rate in bits per second, 11,000,000 by default. It is a target for the
encoder: a still scene can come out lower. Values above 200,000,000 count as 200,000,000.

The pose recorder has its own: `startRecording(dir, { bitrate })`.

## Objects in the take

```ts
arSceneNavigator.startVideoRecording("take", false, onError, { burnInObjects: false });
```

`burnInObjects` is `true` by default: the video is the rendered view, markers included. With
`false` the video is the camera picture alone, with the same size, framing, zoom and sound.
Its frame times are the camera's, at most 40 a second. Nothing the scene draws is in it, so neither are the background
effects (the scan wave).

## Lens and camera format

```tsx
import { getSupportedARVideoFormats } from "@syedfarhan/react-viro";

const formats = await getSupportedARVideoFormats();
const ultraWide = formats.find(
  (f) => f.captureDeviceType === "AVCaptureDeviceTypeBuiltInUltraWideCamera"
);

<ViroARSceneNavigator videoFormatId={ultraWide?.id} … />;

await arSceneNavigator.getActiveVideoFormat(); // what the session really runs with
```

Each format has `id`, `width`, `height`, `framesPerSecond`, `captureDeviceType`,
`videoHDRSupported` and `recommendedForHighResolutionCapture`. The list is ARKit's own for this
phone; on many phones it has the wide lens only. Do not store an `id` for another phone model.

`videoFormatId` wins over `videoQuality`. Without it, or with an unknown id, `videoQuality`
decides as before. If ARKit refuses the format next to the session's other settings (depth, mesh),
the session goes back to `videoQuality` and logs a warning, so check `getActiveVideoFormat()`.
Changing the format restarts the camera and keeps tracking. Do not change it during a take.
