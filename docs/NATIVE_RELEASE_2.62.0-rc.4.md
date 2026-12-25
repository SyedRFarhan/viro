# ReportCam native release 2.62.0-rc.4 (test version, iPhone only)

Prepared on 2026-12-25, not published. Same upstream and same renderer (ViroCore `bb6322e1`) as
[2.62.0-rc.3](NATIVE_RELEASE_2.62.0-rc.3.md). **Only the iOS bridge is rebuilt.** Do not ship this
version on Android, Quest or visionOS.

## What is new in the fork

All on `resolveDetections`, iOS. No existing field and no order of sources changes.

- A result says the surface that a raycast hit: `normal`, `planeId` (the `anchorId` of the plane
  events) and `planeType`.
- A point may ask for `sources: true`. Its result then lists each source's own answer, so that a
  caller can take one source for a group of points. A guess that the depth model refuses is left
  out. With LiDAR, LiDAR is the only source.

## Cost

A point with `sources` runs up to three raycasts more. A group on one frame runs the depth model
once at most, also when the plain answer did not need it.

## Package

- Archive: `viro/syedfarhan-react-viro-2.62.0-rc.4.tgz` (106.4 MB, 4980 files, not committed).
- sha256: `5b577e58206bd9f00d8977f3df8e9af5fbea92258e209b349f68554e10235547`

## Verified

- Bridge, Release, device and simulator. TypeScript; Jest: 138 suites, 1497 tests;
  bridge and podspec checks.

## Not verified

- The new fields on a phone. The simulator has no ARKit camera, so nothing here has run.
- The `normal` of an estimated plane is the Y axis of the raycast result. For a detected plane
  ARKit's header says so; for an estimated plane it is an assumption.
