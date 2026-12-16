# ReportCam native release 2.62.0-rc.2 (test version, iPhone only)

Prepared locally on 2026-12-16 on `trial/upstream-3.5`, the merge of upstream ReactVision 3.5.0
(Viro `b1c66751`, ViroCore `77d86ebe`) plus the fork's video settings. Sources: ViroCore `84dfe28f`.
Expo 58 / React Native 0.88, as 2.62.0-rc.1.

**Only the iPhone binaries (device and simulator) are rebuilt.** The Android, Quest and visionOS
binaries are byte-identical to 2.62.0-rc.1 (upstream 3.2.3), under 3.5.0 JavaScript. Do not ship
this version on those platforms.

## Package

- Archive: `viro/syedfarhan-react-viro-2.62.0-rc.2.tgz` (106.3 MB, 4973 files, not committed).
- sha256: `db2e6ccb623b32e55f33fae6f7654a999dae89a51b4f6a12ce1e9fb77633e8b5`
- Before: 187.4 MB. Left out: the four body tracking models (both slices) and the monocular depth
  model (simulator slice only).
- Not published. `.npmrc` reads the token from `NPM_PUBLISH_TOKEN`. Publish from this folder with:

```sh
npm publish ./syedfarhan-react-viro-2.62.0-rc.2.tgz --access restricted --tag next
```

## Build

Same order and tools as [2.62.0-rc.1](NATIVE_RELEASE_2.62.0-rc.1.md), iOS steps only. Two traps in a
fresh worktree:

- `ios/build/generated` (written by `pod install`) must exist before `npm run build:bridge`.
- `ios/dist/ViroRendererVisionOS/ViroKit.xcframework` is gitignored; here it is rc.1's copy.

## Verified

- Renderer and bridge, Release, device and simulator (arm64, x86_64). TypeScript; Jest: 133 suites,
  1464 tests; bridge and podspec checks.
- A small app links against both framework slices. On the simulator it starts, asks for body tracking
  and monocular depth without their models (a log line, no crash), and records: clean and burned-in
  takes with sound, stop followed by the home screen, and a double stop.

## Not verified

- No app build, no phone. Nothing on Android, Quest or visionOS. See `VIDEO_SETTINGS.md` for what
  the settings do.
