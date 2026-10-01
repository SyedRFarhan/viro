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

For iOS, rebuild the merged renderer first using [VIROCORE_BUILD_GUIDE.md](VIROCORE_BUILD_GUIDE.md),
then rebuild the bridge with `npm run build:bridge`; see also
[PREBUILD_GUIDE.md](PREBUILD_GUIDE.md). Build the required device/simulator slices.
For Android, rebuild the renderer and bridge AARs from the merged sources using
the repository's Gradle/release workflow. Old AARs do not prove Quest support.
Never forge or refresh `.source-hash` without actually rebuilding the bridge.

## Validation and completion

```sh
npm run build
npm test -- --runInBand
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
