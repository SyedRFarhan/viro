#!/bin/zsh
# Rebuild the prebuilt bridge (ios/dist/lib/libViroReact.a) from current
# sources and stamp it for the prepack freshness gate.
set -e
cd "$(dirname "$0")/../ios"
# Do not manufacture a matching manifest: the installed Pods must match the lockfile.
if ! cmp -s Podfile.lock Pods/Manifest.lock; then
  echo 'Pods are out of sync. Run pod install before building the bridge.' >&2
  exit 1
fi
xcodebuild -workspace ViroReact.xcworkspace -scheme Pods-ViroReact -sdk iphoneos \
  -configuration Release -jobs "${VIRO_BUILD_JOBS:-4}" SYMROOT="$PWD/build" CODE_SIGNING_ALLOWED=NO build
xcodebuild -project ViroReact.xcodeproj -target ViroReact -sdk iphoneos \
  -configuration Release -jobs "${VIRO_BUILD_JOBS:-4}" SYMROOT="$PWD/build" CODE_SIGNING_ALLOWED=NO build
cd ..
node -e "const{bridgeSourceHash}=require('./scripts/bridge-hash');require('fs').writeFileSync('ios/dist/lib/.source-hash',bridgeSourceHash(process.cwd()))"
echo "bridge rebuilt + stamped: $(ls -la ios/dist/lib/libViroReact.a | awk '{print $5, $6, $7, $8}')"
