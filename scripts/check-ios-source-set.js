// Checks the iOS source set that CocoaPods resolves from ios/ViroReact.podspec against the
// prebuilt bridge archive. A .m/.mm file whose class is already in libViroReact.a must not be
// compiled from source on iOS: the app then sees two definitions (2.62.0-rc.1 compiled the loose
// ios/*.mm files again and failed with "duplicate interface definition for class 'VRTView'").
//
// The resolved set is source_files minus exclude_files, root plus the iOS platform values, as
// `pod ipc spec` reports them. Globs are expanded with Ruby's Dir.glob, as CocoaPods does.
// Exit 1 on a duplicate. Needs CocoaPods (`pod`) and Ruby on the PATH.
const { execFileSync } = require('child_process');
const { existsSync, readFileSync } = require('fs');
const { join } = require('path');

const root = join(__dirname, '..');
const iosDir = join(root, 'ios');
const archive = join(iosDir, 'dist/lib/ViroReact.xcframework/ios-arm64/libViroReact.a');

if (!existsSync(archive)) {
  console.log('check-ios-source-set: no prebuilt archive; iOS compiles the bridge from source.');
  process.exit(0);
}

const env = { ...process.env, LANG: 'en_US.UTF-8', LC_ALL: 'en_US.UTF-8' };
let spec;
try {
  const out = execFileSync('pod', ['ipc', 'spec', 'ViroReact.podspec'], { cwd: iosDir, env, encoding: 'utf8' });
  spec = JSON.parse(out.slice(out.indexOf('{')));
} catch (e) {
  console.error('check-ios-source-set: `pod ipc spec ios/ViroReact.podspec` failed: ' + e.message);
  process.exit(1);
}

const list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const ios = spec.ios || {};
const sourceGlobs = [...list(spec.source_files), ...list(ios.source_files)];
const excludeGlobs = [...list(spec.exclude_files), ...list(ios.exclude_files)];

function expand(globs) {
  const script = 'require "json"; g = JSON.parse(ARGV[0]); Dir.chdir(ARGV[1]) { puts g.flat_map { |p| Dir.glob(p) }.uniq }';
  const out = execFileSync('ruby', ['-e', script, JSON.stringify(globs), iosDir], { env, encoding: 'utf8' });
  return new Set(out.split('\n').filter(Boolean));
}

const excluded = expand(excludeGlobs);
const compiled = [...expand(sourceGlobs)].filter((f) => /\.(m|mm)$/.test(f) && !excluded.has(f)).sort();

const bin = readFileSync(archive);
const duplicates = [];
for (const file of compiled) {
  const text = readFileSync(join(iosDir, file), 'utf8');
  for (const m of text.matchAll(/^@implementation\s+(\w+)/gm)) {
    if (bin.includes(`_OBJC_CLASS_$_${m[1]}`)) duplicates.push(`${file} (${m[1]})`);
  }
}

if (duplicates.length) {
  console.error('check-ios-source-set: these iOS sources compile from source although their classes are in libViroReact.a:');
  for (const d of duplicates) console.error('   ' + d);
  console.error('   Add them to the iOS exclude list in ios/ViroReact.podspec.');
  process.exit(1);
}
console.log(`check-ios-source-set: ok (${compiled.length} file(s) compile from source on iOS, none duplicate the archive).`);
