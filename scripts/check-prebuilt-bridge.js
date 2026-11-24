// prepack gate: the published tarball ships ios/dist/lib/ViroReact.xcframework
// (device and simulator slices of libViroReact.a).
// That lib silently went stale once (frozen at v2.61.50 while three
// releases shipped around it — Aug 23 2026). Never again: publishing is
// blocked unless the stamp written by `npm run build:bridge` matches the
// current bridge sources exactly.
const { readFileSync, existsSync } = require('fs');
const { execFileSync } = require('child_process');
const { join } = require('path');
const { bridgeSourceHash } = require('./bridge-hash');

const root = join(__dirname, '..');
const xcframework = 'ios/dist/lib/ViroReact.xcframework';
const slices = ['ios-arm64', 'ios-arm64_x86_64-simulator'];
const stamp = join(root, 'ios/dist/lib/.source-hash');

for (const slice of slices) {
  if (!existsSync(join(root, xcframework, slice, 'libViroReact.a'))) {
    console.error(`prepack: ${xcframework}/${slice}/libViroReact.a is missing — run \`npm run build:bridge\`.`);
    process.exit(1);
  }
}
if (existsSync(join(root, 'ios/dist/lib/libViroReact.a'))) {
  console.error('prepack: stray pre-xcframework ios/dist/lib/libViroReact.a — delete it.');
  process.exit(1);
}
if (!existsSync(stamp)) {
  console.error('prepack: no freshness stamp for ViroReact.xcframework — run `npm run build:bridge`.');
  process.exit(1);
}
const want = readFileSync(stamp, 'utf8').trim();
const have = bridgeSourceHash(root);
if (want !== have) {
  console.error('prepack: ViroReact.xcframework is STALE — bridge sources changed since it was built.');
  console.error('         Run `npm run build:bridge` and re-publish.');
  process.exit(1);
}
// Upstream's check: every bridge source is in the Xcode target, every view manager is in
// the archive, and the two slices define the same classes.
try {
  execFileSync('bash', [join(root, 'scripts/check-ios-bridge.sh')], { stdio: 'inherit' });
} catch (e) {
  console.error('prepack: scripts/check-ios-bridge.sh failed.');
  process.exit(1);
}
// The podspec must not compile a source on iOS whose class is already in the archive.
try {
  execFileSync('node', [join(root, 'scripts/check-ios-source-set.js')], { stdio: 'inherit' });
} catch (e) {
  console.error('prepack: scripts/check-ios-source-set.js failed.');
  process.exit(1);
}
console.log('prepack: prebuilt bridge is fresh (' + have.slice(0, 12) + ').');
