# Updating the ReportCam fork

The checkout contains two independent Git repositories, `viro` (React Native bridge)
and `virocore` (renderer). Update `fork/reportcam` in both. `origin` is the private
fork; `upstream` is ReactVision. Use `upstream/main`, not the older local `main`.

## Merge order

Start with clean working trees. In each repository:

```sh
git fetch upstream
git switch fork/reportcam
git merge feat/frame-rotation-contract
git merge --no-ff --no-commit upstream/main
```

Resolve source conflicts by preserving the fork APIs and incorporating upstream
changes. Keep the private package name, restricted publication setting, and
prepack freshness gate. A source sync does not itself publish a new version.
Check callers as well as conflict markers: upstream Fabric view lookup changes
must also apply to fork-only native methods.

## Generated output and native artifacts

Regenerate JavaScript/declarations with `npm run build`; do not resolve generated
`dist/` files by hand. Use the published web renderer dependency rather than an
unavailable `../viro-web-renderer` checkout. Jest maps the renderer to `sceneApi.js`
and transforms that ESM dependency.

A binary conflict cannot be resolved by combining Git hunks. Neither parent's
native binaries contain the merged implementation. Preserve complete existing
artifact sets while merging source, then rebuild them before app integration or
publication. Do not mix one parent's headers with another parent's framework.

For iOS, rebuild the merged renderer first, then the bridge. Since upstream 3.1 both iOS
binaries are xcframeworks with a device and a simulator slice. An Xcode build phase stages
each build into its xcframework, and it replaces only the slice it built. Delete
`ios/dist/ViroRenderer/ViroKit.xcframework` before you rebuild the renderer, so no old slice
survives. Build the simulator with `ARCHS="arm64 x86_64" ONLY_ACTIVE_ARCH=NO`; the phase skips
a simulator build that lacks either. `npm run build:bridge` deletes and rebuilds
`ios/dist/lib/ViroReact.xcframework` (both slices), runs `scripts/check-ios-bridge.sh`, then
stamps `.source-hash`. See [NATIVE_RELEASE_2.62.0-rc.1.md](NATIVE_RELEASE_2.62.0-rc.1.md).
For Android, rebuild the renderer and bridge AARs from the merged sources using
the repository's Gradle/release workflow. Old AARs do not prove Quest support.
Never forge or refresh `.source-hash` without actually rebuilding the bridge.

Upstream no longer tracks `dist/` (TypeScript output) or the visionOS xcframework. The fork
follows that: `npm run build` and `build_visionos.sh` produce them, and `npm pack` ships them.
Take upstream's deletion of tracked `dist/` files in a merge.

Check the fork's own changes against upstream patterns, not only conflict markers:

- Navigator native calls take the native view's tag, `findNodeHandle(this._component)`, never
  `findNodeHandle(this)`. The fork's forwardRef wrapper sits on top of the class.
- Upstream tests drive `ViroARSceneNavigator` as a class. In the fork use
  `ViroARSceneNavigatorClass`.
- Look for members that both sides added under the same name (C++ methods, shader inputs).
  Git merges them silently and the compiler or the renderer finds them later.

## Validation and completion

```sh
npm run build
npm test -- --runInBand
npm run check:ios-bridge
git diff --check
plutil -lint ios/ViroReact.xcodeproj/project.pbxproj
# In virocore:
plutil -lint ios/ViroRenderer.xcodeproj/project.pbxproj
```

Check native project references and retained capture APIs, then stage the resolved
merge and commit. Verify both the feature head and fetched upstream head are
ancestors of `fork/reportcam`. Push/publish only when requested. Native builds
and physical phone/headset testing remain separate from TypeScript/Jest checks.

## Source sync on 2026-09-30

- Viro feature head: `282a13d`; upstream main: `a5eec04` (3.0.2).
- ViroCore feature head: `9f848764`; upstream main: `59a1096c` (3.0.2).
- Both feature branches were fast-forwarded into `fork/reportcam` before the
  upstream merges. Fork package identity/version remains `@syedfarhan/react-viro@2.61.77`;
  this is not a new release.
- Preserved frame rotation, interface-following recordings, frame streaming,
  on-demand depth, scan coverage/waves, zoom, high-resolution capture, and
  direct native-anchor hosting. Kept upstream window-scene orientation fallback,
  Fabric lookup, cloud status/shared-frame APIs, and Quest/visionOS changes.
- Retained the complete fork iOS framework, static bridge, matching headers,
  and conflicting Android AARs pending rebuild. New upstream visionOS resources
  remain in the tree. The iOS prepack freshness check must fail until rebuilding.
- Upstream peer requirements are now React Native 0.86 and Expo 57. Evaluate the
  consuming app's upgrade before installing this source sync.
- TypeScript build and all 51 Jest suites / 676 tests passed. Native projects
  parsed and their build references were checked. No native build, package
  publication, app dependency update, or device validation was performed.

## Source sync on 2026-11-23 (2.62.0-rc.1)

- Viro merged upstream `7ef23875` (3.2.3); ViroCore merged upstream `24e8440d` (3.2.3).
- Peers: React Native 0.88 and Expo 58. The dev `react-native` is pinned to `0.88.1` for the
  bridge build. Version `2.62.0-rc.1`.
- Usage ping (upstream 3.1): off by default in the fork. `ViroTelemetry.setEnabled(true)` turns
  it on.
- iOS deployment target stays 18.0 in the fork (upstream lowered it to 15.1). Fork camera zoom
  uses iOS 18 APIs, and ReportCam targets 18.0.
- Details, builds and checks: [NATIVE_RELEASE_2.62.0-rc.1.md](NATIVE_RELEASE_2.62.0-rc.1.md).
