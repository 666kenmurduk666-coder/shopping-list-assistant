// ============================================================================
// Inaayos ang expo export output para gumana nang tama sa GitHub Pages
// subpath hosting (https://<user>.github.io/<repo>/).
//
// Ginagawa nito:
//   1. Ang mga asset path sa JS bundle ay ginagawang FULL URL (para sa fonts/icons).
//   2. Ang index.html script src ay ginagawang relative.
//   3. Naglalagay ng SVG app icon, web manifest, at mobile meta tags.
// ============================================================================

const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, '..', 'dist');

if (!fs.existsSync(distDir)) {
  console.error('Hindi mahanap ang dist/ folder. Patakbuhin muna ang: npx expo export -p web');
  process.exit(1);
}

// ---- Tukuyin ang base URL ng site ------------------------------------------
let BASE = process.env.PAGES_BASE_URL || '';
if (!BASE && process.env.GITHUB_REPOSITORY) {
  const [owner, repo] = process.env.GITHUB_REPOSITORY.split('/');
  BASE = `https://${owner}.github.io/${repo}/`;
}
if (!BASE) {
  BASE = 'https://666kenmurduk666-coder.github.io/shopping-list-assistant/';
}
console.log('🔗 Base URL:', BASE);

// ---- 1) index.html ----------------------------------------------------------
const indexPath = path.join(distDir, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

// Relative na script path
html = html.split('src="/_expo/').join('src="./_expo/');

// SVG favicon (green basket + cart emoji), naka-embed bilang data URI
const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="#2E7D32"/><text x="50" y="74" font-size="60" text-anchor="middle">🛒</text></svg>`;
const faviconHref = 'data:image/svg+xml,' + encodeURIComponent(iconSvg);

const headTags = `
    <link rel="icon" href="${faviconHref}" />
    <link rel="apple-touch-icon" href="icon.svg" />
    <link rel="manifest" href="manifest.webmanifest" />
    <meta name="theme-color" content="#2E7D32" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="Palengke List" />`;

if (!html.includes('rel="manifest"')) {
  html = html.replace('</head>', `${headTags}\n  </head>`);
}
fs.writeFileSync(indexPath, html);

// ---- 2) icon.svg + manifest -------------------------------------------------
fs.writeFileSync(path.join(distDir, 'icon.svg'), iconSvg, 'utf8');

const manifest = {
  name: 'Palengke List — Shopping List at Mga Recipe',
  short_name: 'Palengke',
  description: 'Shopping list app na may 90+ Filipino ulam ideas, recipes, at weekly menu.',
  start_url: BASE,
  scope: BASE,
  display: 'standalone',
  orientation: 'portrait',
  background_color: '#F6F8F3',
  theme_color: '#2E7D32',
  lang: 'fil',
  icons: [
    { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
    { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
  ],
};
fs.writeFileSync(path.join(distDir, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2), 'utf8');

// ---- 3) JS bundles: full URL para sa mga asset (fonts, icons, images) -------
const jsDir = path.join(distDir, '_expo', 'static', 'js', 'web');
if (fs.existsSync(jsDir)) {
  for (const file of fs.readdirSync(jsDir)) {
    if (!file.endsWith('.js')) continue;
    const filePath = path.join(jsDir, file);
    let js = fs.readFileSync(filePath, 'utf8');
    const before = js;

    // Orihinal na anyo: httpServerLocation:"/assets/..."
    js = js.split('httpServerLocation:"/assets/').join(`httpServerLocation:"${BASE}assets/`);
    // Kung na-patch na ng nakaraang run bilang relative: httpServerLocation:"assets/..."
    js = js.split('httpServerLocation:"assets/').join(`httpServerLocation:"${BASE}assets/`);

    if (js !== before) {
      fs.writeFileSync(filePath, js);
      console.log('  ✓ na-patch ang asset URLs sa', file);
    }
  }
}

console.log('✅ Handang i-deploy ang dist/ sa', BASE);
