# ReportCam native release 2.62.0-rc.1

Prepared locally on 2026-11-23 from Viro `9ef10f84` (podspec fix on top of the merge `4b9897d9`) and ViroCore `fa077af9` on `fork/reportcam`.
Both are merges of upstream ReactVision 3.2.3 (Viro `7ef23875`, ViroCore `24e8440d`) into the fork.
This package targets Expo 58 / React Native 0.88. The iOS bridge was built against React Native 0.88.1.

Every native binary in the package was rebuilt from the merged sources in this run. No old binary is mixed in.

## Package

- Archive: `viro/syedfarhan-react-viro-2.62.0-rc.1.tgz` (187.1 MB, 4928 files, not committed).
- sha256: `5903845cce84fab20b89e52ca4f2e73097f79be8dc01dfb2e4a272b0ed9b672b`
- Size limit: npm refused the first pack (212.2 MB) with `413 Payload Too Large`; 2.61.79-quest.3 at 199.5 MB was accepted. The `files` list now leaves out three files that nothing refers to: `bin/ViroFBX`, `android/viro_renderer/viro_renderer-release-upstream.aar` and `android/viro_renderer/viroreact-release.aar`. They stay in the repository.
- Replaces the first pack (`9f60966a…d209834`), which failed to compile in the app: its podspec compiled the loose `ios/*.mm` bridge files on iOS although their classes are in `libViroReact.a`. Only the podspec and the checks changed; every binary is byte-identical to the first pack.
- `prepack` passed: `prebuilt bridge is fresh (8a71253eea76)`, `check-ios-bridge.sh` printed `ok`, and `check-ios-source-set.js` found no iOS source that duplicates the archive.
- Not published. Publish with:

```sh
npm publish ./syedfarhan-react-viro-2.62.0-rc.1.tgz --access restricted --tag next
```

## Build environment

- Xcode 26.6 (17F113), iOS, iOS Simulator and visionOS SDK 26.5.
- Node 22.23.2, CocoaPods 1.17.0.
- React Native 0.88.1, React 19.3.1, Expo 58.0.25 (dev dependencies), Hermes 260318099.0.5 (pods).
- Android: Homebrew OpenJDK 21.0.3, NDK 27.1.12297006, CMake 3.22.1.
  - Renderer: Gradle 8.13, Android Gradle Plugin 8.12.0, compile SDK 33.
  - Bridge: Gradle 9.4.1, Android Gradle Plugin 9.2.1 (upstream 3.2.3), compile SDK 36.
- All builds used at most 4 jobs.

## iOS layout (changed by upstream 3.1)

iOS ships two xcframeworks, each with a device slice (`ios-arm64`) and a simulator slice (`ios-arm64_x86_64-simulator`):

- `ios/dist/ViroRenderer/ViroKit.xcframework`: the renderer (dynamic framework).
- `ios/dist/lib/ViroReact.xcframework`: the prebuilt bridge (`libViroReact.a`).

An Xcode build phase stages each slice into its xcframework. The phase replaces only the slice it built and copies the other slice from disk. So always delete the xcframework before a rebuild. The old `ViroKit.framework`, `armv7_arm64`, `x86_64` and flat `ios/dist/lib/libViroReact.a` are removed.

The iOS deployment target stays 18.0 in the fork (upstream lowered it to 15.1). The fork's camera zoom uses iOS 18 APIs, and ReportCam targets 18.0. `ViroReact.podspec` says 18.0. `ViroKit.podspec` (from virocore) says 15.1 while its binary has minos 18.0; this was already so before (13.0 vs 18.0). The app's 18.0 target covers it.

## Rebuild order

1. iOS renderer, device and simulator. From `virocore/ios`, after `pod install`:

   ```sh
   rm -rf ../../viro/ios/dist/ViroRenderer/ViroKit.xcframework
   xcodebuild -workspace ViroRenderer.xcworkspace -scheme ViroKit -configuration Release \
     -sdk iphoneos -destination 'generic/platform=iOS' \
     -derivedDataPath /tmp/virocore-262-dd CODE_SIGNING_ALLOWED=NO -jobs 4 build
   xcodebuild -workspace ViroRenderer.xcworkspace -scheme ViroKit -configuration Release \
     -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' \
     -derivedDataPath /tmp/virocore-262-dd CODE_SIGNING_ALLOWED=NO \
     ARCHS="arm64 x86_64" ONLY_ACTIVE_ARCH=NO -jobs 4 build
   ```

   The simulator build must ask for both architectures. Otherwise the staging phase skips it with a warning and leaves no simulator slice.

2. iOS bridge. From `viro/ios`, run `pod install` against the installed React Native 0.88.1. Then from `viro`:

   ```sh
   npm run build:bridge
   ```

   The script refuses to run when `Podfile.lock` and `Pods/Manifest.lock` differ. It deletes `ios/dist/lib/ViroReact.xcframework`, builds the device slice and the simulator slice (`arm64 x86_64`), checks that both slices exist, runs `scripts/check-ios-bridge.sh`, and only then writes `.source-hash`. Do not write the stamp by hand.

3. visionOS. From `virocore/ios`:

   ```sh
   LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8 ./build_visionos.sh
   ```

   Without a UTF-8 locale, `generate_shader_source.rb` fails after both slices compile. The script now takes `VIRO_BUILD_JOBS` (default 4). The output (`ios/dist/ViroRendererVisionOS/ViroKit.xcframework`) is gitignored, as upstream does. `npm pack` ships it.

4. Android renderer. Set `JAVA_HOME` to JDK 21 and `ANDROID_HOME` to the SDK. From `virocore/android`:

   ```sh
   ./gradlew :viroreact:assembleRelease --max-workers=4 --console=plain
   ```

   This copies the renderer AAR to `viro/android/viro_renderer/`.

5. Android bridge. From `viro`:

   ```sh
   mkdir -p android/.gradle
   node node_modules/@react-native-community/cli/build/bin.js config > android/.gradle/autolinking.json
   cd android
   ./gradlew -PnodeExecutable="$(command -v node)" :viro_bridge:assembleRelease --max-workers=4 --console=plain
   cd ..
   cp android/viro_bridge/build/outputs/aar/viro_bridge-release.aar android/react_viro/react_viro-release.aar
   ```

6. `npm run build`, `npm test -- --runInBand`, `npm pack`.

## What was verified

- Both repos: upstream 3.2.3 is an ancestor of `fork/reportcam`. Working trees are clean.
- TypeScript build passed. Jest: 107 suites, 1267 tests passed.
- `plutil -lint` passed for both Xcode projects. `git diff --check` reports only lines that are identical in upstream 3.2.3 (`patches/visionos/*.patch`, `__test__/webGestures.test.tsx`, `ViroRenderer/test/worldmesh/VROTestPlatformStubs.mm`).
- iOS renderer: Release builds passed for the device (arm64, minos 18.0) and the simulator (arm64 + x86_64). Both slices export fork symbols (`VROARWorldMesh::setCoverageScene`) and upstream 3.2 symbols (`VROARSessioniOS::createAnchoredNode`, `VROARWorldMesh::clusterMesh`). Both slices have the same 249 headers.
- iOS bridge: Release builds passed for both slices against React Native 0.88.1 pods. `check-ios-bridge.sh`: every bridge source is in the Xcode target, every view manager is in the archive, and both slices define the same Objective-C classes. The staged `ios/dist/include` headers match their sources.
- visionOS renderer: device arm64 and simulator arm64 + x86_64 built; the `ViroKit/ViroKit.h` forwarding header is present.
- Android renderer: arm64-v8a and armeabi-v7a libraries, with the OpenXR loader and ARCore bridge. The arm64 renderer exports the fork's environment raycast JNI entry points and upstream's hand occlusion entry points.
- Android bridge: Release build passed; the AAR contains `startRecordingWithOptions`.
- `pod ipc spec` evaluates the archive's `ViroReact.podspec` (iOS 18.0, vendors `dist/lib/ViroReact.xcframework`, compiles no bridge `.m/.mm` on iOS: all files under `ios/ViroReact` and the loose `ios/*.{m,mm}` are excluded) and `ViroKit.podspec` (vendors `ViroKit.xcframework`).
- Every `VRTARSceneNavigatorModule` call in `ViroARSceneNavigator.tsx` (98 methods) has the same argument count as the iOS `RCT_EXPORT_METHOD` and the Android `@ReactMethod`.
- A fresh `npm run build` gives the same `dist/` as the packed one (no orphan files).
- The only usage-ping sender is `ViroUsagePing.ts`.
- The archive's iOS and Android binaries are byte-identical to the built files. The archive's `ViroVersion` is `2.62.0-rc.1` and the usage ping defaults to off.

## What was not verified

- No app build, no simulator or device run, no Quest or Meta glasses test. AR camera orientation, recording, zoom, frame streaming, depth and Quest passthrough need a ReportCam build on devices.
- The visionOS bridge is not prebuilt. On visionOS the app compiles `ios/ViroReact` from source, as upstream does. That compile was not run here.
- The simulator slices were built and checked by symbols only. No app was linked against them.
- Android x86/x86_64 renderer ABIs are not built (same as 2.61.78).

## Prepack checks

`npm pack` runs `scripts/check-prebuilt-bridge.js`. It fails when a bridge slice is missing, when `.source-hash` does not match the bridge sources, when `scripts/check-ios-bridge.sh` fails, or when `scripts/check-ios-source-set.js` finds an iOS source (resolved with `pod ipc spec`: `source_files` minus `exclude_files`) whose class is already in `libViroReact.a`. The last check needs CocoaPods and Ruby. `npm run build:bridge` runs the same two checks.

## Merge notes

- `dist/` is no longer tracked (upstream untracks it). `npm run build` makes it before pack.
- Silent duplicates found by the compiler or by review, not by conflict markers:
  - `VROMaterialVisual::setContentsTransform`: both sides added it. Kept upstream's (it drives the `texture_transform` shader modifier) and removed the fork's base-shader multiply, which would apply the transform twice.
  - `VROARSessioniOS::onWorldMeshEnabled`: both sides added it. One definition now does both jobs: upstream's depth request and the fork's scene reconstruction toggle.
- `Podfile.lock` was regenerated with `pod install` against 0.88.1; upstream's lock pinned other local pod versions.

## Usage ping (upstream 3.1)

Off by default in the fork. The ping is sent only after the app calls `ViroTelemetry.setEnabled(true)`. The Expo plugin option `telemetry: false` still writes the native off flag. `telemetry: true` (or no option) only removes that flag, so it does not turn the ping on by itself.

## API changes the app must check

Removed or renamed exports: none (checked against `524b053`: `index.ts` exports, and exported names and type members in every TS file the fork changed). Exported native methods: only `startRecording` changed (below). `ViroARSceneNavigatorHandle` (the ref API) is unchanged. The `arSceneNavigator` object that scenes receive only gained methods.

- `startRecording(outputDir, options?)`: options type is now `ViroRecordingOptions = { depth?, recordVideo?, videoFollowsOrientation? }`. Same fields as before plus `depth`. Calls with options now go through the native `startRecordingWithOptions`; a call without options uses the two-argument native `startRecording`.
- `stopRecording()`: now resolves `ViroRecordingResult` = `{ success, error?, durationSec, frames, depthFrames, gpsFixes, bytes? }` once the files are complete. Before it resolved `{ success, error? }` at once. `success` is now false when no frame was recorded.
- `getRecordingStatus()`: now typed `Promise<ViroRecordingStatus>` (same values).
- `ViroNativeRef` is `HostInstance | null` (upstream 3.2.0).
- `ViroARTrackingReasonConstants.TRACKING_REASON_RELOCALIZING = 5` is kept. It is fork-only (upstream never had it); the renderer still reports ARKit relocalizing as 5.
- Layout: upstream now puts the caller's `style` on a plain `View` that wraps the native navigator. The native navigator fills that View. Check screens that style the navigator.
- New navigator props from upstream: `depthCaptureEnabled`, `onTrackingUpdated`, deprecated `cloudAnchorProvider` / `geospatialAnchorProvider` (use `provider`).
- New `ViroWorldMeshConfig` fields: `accumulate`, `voxelSize`, `maxMemoryMB`. New stats fields: `accumulated`, `source`.
- New type export: `ViroARSceneNavigatorInstance` (the class behind the wrapper, for typing `arSceneNavigator`).
- Usage ping: see above.
- Native module: `VRTARSceneNavigatorModule.startRecording` now takes two arguments (tag, outputDir). Only code that calls the native module directly is affected.
