# ReportCam native release 2.61.78

Prepared locally from Viro `de95b15` and ViroCore `e1677d9e` on `fork/reportcam`, plus the build-tool changes in this checkout. This package targets Expo 57 / React Native 0.86; the bridge was built against React Native 0.86.3.

## Build environment

- Xcode 26.6, iOS and visionOS SDK 26.5.
- Node 22.23.2 and CocoaPods 1.17.0.
- Android: Java 21, Gradle 8.13, NDK 27.1.12297006, CMake 3.22.1.
- Bridge Android Gradle Plugin 8.12.0, Kotlin 2.1.20 and compile SDK 36, aligned with React Native 0.86.3. Renderer also uses AGP 8.12.0 (the old 8.2.0 JDK-image transform fails with Java 21), retaining compile SDK 33.

## Rebuild order

From `virocore/ios`, install Pods (`pod install --repo-update` if the local spec index is stale), then build the iOS renderer:

```sh
xcodebuild -workspace ViroRenderer.xcworkspace -scheme ViroKit \
  -configuration Release -sdk iphoneos -destination 'generic/platform=iOS' \
  -derivedDataPath /tmp/virocore-native-rebuild \
  CODE_SIGNING_ALLOWED=NO -jobs 4 build
```

The renderer build stages its framework in `viro/ios/dist/ViroRenderer`. Synchronize the complete built framework, including headers/resources, into both the root and legacy `armv7_arm64` distribution folders. The current iOS artifact is arm64 for devices; this release does not establish iOS simulator support.

From `viro/ios`, run `pod install` against the installed React Native 0.86.3 dependency. Then, from `viro`:

```sh
npm run build:bridge
```

The bridge build now refuses mismatched Podfile/installed-Pods lockfiles. It stamps `.source-hash` only after successful compilation; do not generate that stamp manually.

For visionOS, from `virocore/ios`:

```sh
./build_visionos.sh
```

This produces device arm64 and simulator arm64/x86_64 slices, matching headers, and the shader source resource.

For Android, set `JAVA_HOME` to JDK 21, `ANDROID_HOME` to the SDK installation and add Node/Java to `PATH`. From `virocore/android`:

```sh
./gradlew :viroreact:assembleRelease --max-workers=4 --console=plain
```

This builds both arm64-v8a and armeabi-v7a renderer/ARCore libraries and copies the renderer AAR to the sibling Viro checkout. From `viro`, regenerate the bridge autolinking configuration, then build against that renderer:

```sh
mkdir -p android/.gradle
node node_modules/@react-native-community/cli/build/bin.js config > android/.gradle/autolinking.json
cd android
./gradlew -PnodeExecutable="$(command -v node)" :viro_bridge:assembleRelease --max-workers=4 --console=plain
cd ..
cp android/viro_bridge/build/outputs/aar/viro_bridge-release.aar android/react_viro/react_viro-release.aar
```

## Verification results

- iOS device renderer and React Native 0.86.3 bridge: successful Release builds; bridge freshness gate passed.
- visionOS renderer: successful device arm64 and simulator arm64/x86_64 builds.
- Android renderer and bridge: successful Release builds; renderer contains arm64-v8a and armeabi-v7a libraries, including the OpenXR loader and ARCore JNI bridge. Quest OpenXR JNI entrypoints are present in the rebuilt arm64 renderer.
- TypeScript build passed; 52 Jest suites / 678 tests passed.
- Removed the Expo plugin's obsolete AGP 4.1.1 override so SDK 57 hosts retain their own build tools; two regression cases cover versioned and versionless host declarations.
- The packed archive contains no build/cache directories. Native files are checked against the staged build outputs; hashes are saved in `native-release-2.61.78.json` and the archive's `.sha256` file.

Build logs are under `/tmp/virocore-*` and `/tmp/viro-*`. Native sources and regenerated artifacts remain uncommitted in the two fork checkouts.

## Package and publish

The version is already bumped locally to 2.61.78. Build TypeScript, run tests, and pack only after all native artifacts pass:

```sh
npm run build
npm test -- --runInBand
npm pack
```

Publish the verified archive, preserving the fork's restricted access:

```sh
npm publish ./syedfarhan-react-viro-2.61.78.tgz --access restricted
```

The current shell could not read the private package from npm (404), so registry availability for 2.61.78 was not confirmed. Authenticate with an account that can publish the fork (`npm login`) before publishing if necessary. No package has been published by this rebuild. ReportCam's dependency remains unchanged until the release is published and selected there.

Native compilation does not verify physical Quest passthrough, AR camera orientation, or Meta glasses operation. Those require a new app build and device testing.
