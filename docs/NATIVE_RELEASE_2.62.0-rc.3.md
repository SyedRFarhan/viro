# ReportCam native release 2.62.0-rc.3 (test version, iPhone only)

Prepared and published on 2026-12-23: upstream ReactVision 3.6.0 (Viro `4121dab7`, ViroCore
`1a55c804`) plus the changes below. Sources: Viro `348fb4f3`, ViroCore `bb6322e1`. Expo 58 /
React Native 0.88, as 2.62.0-rc.2.

**Only the iPhone binaries (device and simulator) are rebuilt.** The Android, Quest and visionOS
binaries are the same as in 2.62.0-rc.2 and 2.62.0-rc.1 (upstream 3.2.3), under 3.6.0 JavaScript.
Do not ship this version on those platforms.

## What is new in the fork

- `onCameraTap` on `ViroARSceneNavigator` (iOS): the place of a tap on the camera picture, as
  `{ x, y, imageX, imageY }`, with the render zoom undone. A scene node keeps its own taps.
- `monoDepthScaleEnabled` (iOS): sizes the depth model's map with ARKit's feature points. The scale
  is the median of ARKit depth to model depth over 8 points or more. A crop with too few points
  uses the scaled full frame; with none, the behaviour is as before. A result says its `monoScale`.
- A pose-only recording that has frames now ends with `success: true`.

## A behaviour of upstream 3.6 to know

When the AR view closes, the phone can lock by itself again (`VROScreenAwakeHold`). Viro puts back
the setting from before the view opened, so an app that holds the screen on itself must set it
again after the view closes.

## Package

- Archive: `viro/syedfarhan-react-viro-2.62.0-rc.3.tgz` (106.4 MB, 4980 files, not committed).
- sha256: `6348478da835c4135af6c9bbe0656dff73e7b95981ca235e5247e54b71a589a5`
- Published as `@syedfarhan/react-viro@2.62.0-rc.3`, restricted. The registry's hash matches.

## Build

Same order and tools as [2.62.0-rc.2](NATIVE_RELEASE_2.62.0-rc.2.md), iOS steps only.

## Verified

- Renderer and bridge, Release, device and simulator. TypeScript; Jest: 138 suites, 1497 tests;
  bridge, podspec and project file checks.
- An app build for the iPhone, used on an iPhone 16e (no LiDAR): a general look by the owner, good.

## Not verified

- The distance of a mark, measured on a phone. On 23 iPhone photos with LiDAR as the truth, a scale
  from 8 known points took the average error from 69% to 9%. That was a test on a Mac.
- Nothing on Android, Quest or visionOS.
