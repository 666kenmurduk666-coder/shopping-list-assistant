// Auto-patch for @expo/cli (Expo SDK 50) on very new Node.js versions (e.g., Node 26).
// New Node versions list builtins like "node:ffi" with a colon — Windows cannot create
// folders with colons, so expo start crashes with:
//   ENOENT: no such file or directory, mkdir '.expo/metro/externals/node:ffi'
// This script filters those out. Safe no-op on other setups.
const fs = require('fs');
const path = require('path');

const target = path.join(
  __dirname, '..', 'node_modules', '@expo', 'cli',
  'build', 'src', 'start', 'server', 'metro', 'externals.js'
);

try {
  if (fs.existsSync(target)) {
    let content = fs.readFileSync(target, 'utf8');
    if (!content.includes('!x.includes(":")')) {
      const patched = content.replace(
        '.filter((x)=>!/^_|',
        '.filter((x)=>!x.includes(":") && !/^_|'
      );
      if (patched !== content) {
        fs.writeFileSync(target, patched);
        console.log('✅ Patched @expo/cli for Windows + new Node.js compatibility');
      }
    }
  }
} catch (e) {
  // Silent no-op — the app works normally on supported Node versions
}