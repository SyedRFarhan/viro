#!/bin/zsh
# Rebuild the prebuilt iOS bridge (ios/dist/lib/ViroReact.xcframework, device and
# simulator slices of libViroReact.a) from current sources, check it, and stamp it
# for the prepack freshness gate.
#
# The ViroReact target's "Stage ViroReact.xcframework" phase replaces only the slice it
# builds and copies every other slice from the xcframework on disk. This script deletes
# the xcframework first, so a stale slice from an older build can never survive.
set -e
cd "$(dirname "$0")/../ios"
# Do not manufacture a matching manifest: the installed Pods must match the lockfile.
if ! cmp -s Podfile.lock Pods/Manifest.lock; then
  echo 'Pods are out of sync. Run pod install before building the bridge.' >&2
  exit 1
fi
JOBS="${VIRO_BUILD_JOBS:-4}"
rm -rf dist/lib/ViroReact.xcframework dist/lib/.source-hash dist/lib/libViroReact.a

# Device slice (arm64).
xcodebuild -workspace ViroReact.xcworkspace -scheme Pods-ViroReact -sdk iphoneos \
  -configuration Release -jobs "$JOBS" SYMROOT="$PWD/build" CODE_SIGNING_ALLOWED=NO build
xcodebuild -project ViroReact.xcodeproj -target ViroReact -sdk iphoneos \
  -configuration Release -jobs "$JOBS" SYMROOT="$PWD/build" CODE_SIGNING_ALLOWED=NO build

# Simulator slice (arm64 + x86_64). The staging phase skips a simulator build that lacks
# either architecture, so both are requested explicitly.
xcodebuild -workspace ViroReact.xcworkspace -scheme Pods-ViroReact -sdk iphonesimulator \
  -configuration Release -jobs "$JOBS" SYMROOT="$PWD/build" CODE_SIGNING_ALLOWED=NO \
  ARCHS="arm64 x86_64" ONLY_ACTIVE_ARCH=NO build
xcodebuild -project ViroReact.xcodeproj -target ViroReact -sdk iphonesimulator \
  -configuration Release -jobs "$JOBS" SYMROOT="$PWD/build" CODE_SIGNING_ALLOWED=NO \
  ARCHS="arm64 x86_64" ONLY_ACTIVE_ARCH=NO build

cd ..
for slice in ios-arm64 ios-arm64_x86_64-simulator; do
  if [ ! -f "ios/dist/lib/ViroReact.xcframework/$slice/libViroReact.a" ]; then
    echo "Missing $slice slice in ios/dist/lib/ViroReact.xcframework" >&2
    exit 1
  fi
done
# Every source in the Xcode target, every view manager in the archive, slices agree.
bash scripts/check-ios-bridge.sh
# No iOS source the podspec compiles may duplicate a class in the archive.
node scripts/check-ios-source-set.js
node -e "const{bridgeSourceHash}=require('./scripts/bridge-hash');require('fs').writeFileSync('ios/dist/lib/.source-hash',bridgeSourceHash(process.cwd()))"
echo "bridge rebuilt + stamped:"
ls -la ios/dist/lib/ViroReact.xcframework/*/libViroReact.a
