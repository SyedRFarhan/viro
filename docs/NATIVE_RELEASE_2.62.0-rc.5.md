# ReportCam native release 2.62.0-rc.5 (test version, iPhone only)

Prepared on 2026-12-25, not published. Same upstream and same renderer (ViroCore `bb6322e1`) as
[2.62.0-rc.4](NATIVE_RELEASE_2.62.0-rc.4.md). **Only the iOS bridge is rebuilt.** Do not ship this
version on Android, Quest or visionOS.

## What is new in the fork

- **`getFramePatch(frameId, { x, y, size })`** gives a 48 x 48 grey picture round a point, as base64.
  The caller keeps it, so it outlives the frame in the ring buffer.
- **`matchFramePatch(frameId, patch, places)`** gives one score for each place: 1 = the same,
  -1 = nothing to compare. The code only compares. Which places to try, and what score is enough, is
  the caller's choice, so it changes with no native build. Both run off the main thread.
- **The check of guessed surfaces in `resolveDetections`.** When ARKit's points gave the depth model
  a scale, or `monoDepthScaleEnabled` is off, nothing changes. When no scale was measured, the
  model's depth refuses only what is nearer than 0.3 of it or clearly behind it. A point may carry
  `monoScale`, the scale that the caller knows; then the check is as strict as with a measured one.
  `sources` follows the same rule.

## Package

- Archive: `viro/syedfarhan-react-viro-2.62.0-rc.5.tgz` (not committed; `npm pack` prints its sha).

## Verified

- Bridge, Release, device and simulator. TypeScript; Jest: 138 suites, 1497 tests;
  bridge and podspec checks.
- `VROPatchMatch.h`, compiled on a Mac, on 108 pairs of photos with LiDAR as the truth, made like the
  stream (480 x 640, JPEG 0.7): a score over 0.7 answered for 58 to 65 pairs, 5 cm off (median), 0 or 1
  over 20 cm wrong. No score over 0.7 on 36 pictures without the thing. 57 places take 10 to 20 ms.

## Not verified

- Anything on a phone. The simulator has no ARKit camera, so the frame, the bridge call and the speed
  on a phone have not run.
