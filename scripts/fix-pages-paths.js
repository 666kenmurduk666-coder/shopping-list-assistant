// Pinapagana ang expo export output sa GitHub Pages subpath (/repo-name/).
// Binabago ang mga absolute path ("/_expo/..." at "/assets/...") para maging relative.
const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, '..', 'dist');

if (!fs.existsSync(distDir)) {
  console.error('Hindi mahanap ang dist/ folder. Patakbuhin muna ang: npx expo export -p web');
  process.exit(1);
}

// 1) index.html: "/_expo/..." -> "./_expo/..."
const indexPath = path.join(distDir, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');
html = html.split('src="/_expo/').join('src="./_expo/');
fs.writeFileSync(indexPath, html);

// 2) Lahat ng JS bundles: "/assets/..." -> "assets/..." (relative)
const jsDir = path.join(distDir, '_expo', 'static', 'js', 'web');
if (fs.existsSync(jsDir)) {
  for (const file of fs.readdirSync(jsDir)) {
    if (!file.endsWith('.js')) continue;
    const filePath = path.join(jsDir, file);
    let js = fs.readFileSync(filePath, 'utf8');
    const before = js;
    js = js.split('"/assets/').join('"assets/');
    if (js !== before) {
      fs.writeFileSync(filePath, js);
      console.log('  ✓ na-patch ang paths sa', file);
    }
  }
}

console.log('✅ Handang i-deploy ang dist/ sa subpath hosting (GitHub Pages).');
