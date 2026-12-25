import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distAssetsDir = path.join(rootDir, 'dist', 'assets');
const outputPath = path.join(rootDir, 'public', 'standalone.html');

const files = fs.readdirSync(distAssetsDir);
const cssFile = files.find((f) => f.endsWith('.css'));
const jsFile = files.find((f) => f.endsWith('.js'));

if (!cssFile || !jsFile) {
  throw new Error(`Missing built CSS/JS bundle in ${distAssetsDir}`);
}

let css = fs.readFileSync(path.join(distAssetsDir, cssFile), 'utf8');
let js = fs.readFileSync(path.join(distAssetsDir, jsFile), 'utf8');

// Replace external font names with system Cyrillic+Latin stacks
css = css
  .replace(/--font-display:"Vollkorn",\s*Georgia,\s*serif/g, '--font-display:Georgia, "Palatino Linotype", "Times New Roman", serif')
  .replace(/--font-mono:"IBM Plex Mono",\s*ui-monospace,\s*monospace/g, '--font-mono:ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace')
  .replace(/--font-ui:"Rubik",\s*system-ui,\s*-apple-system,\s*sans-serif/g, '--font-ui:system-ui, -apple-system, "Segoe UI", Roboto, sans-serif');

// Prefix custom properties with --lx- to avoid collisions in embedded viewers
const vars = [
  'accent-btn-a', 'accent-btn-b', 'accent-btn-ink',
  'bg-deep', 'bg-grad-a', 'bg-grad-b', 'bg-header-a', 'bg-header-b', 'bg-panel-a', 'bg-panel-b', 'bg-well',
  'border-brass', 'brass-bright', 'brass',
  'danger-bg', 'danger',
  'font-display', 'font-mono', 'font-ui',
  'ink-muted', 'ink',
  'paper-edge', 'paper',
  'shadow-heavy', 'success-bg', 'success',
  'text-light', 'text-muted',
];
const varRegex = new RegExp(`--(${vars.join('|')})(?![a-z0-9-])`, 'g');
css = css.replace(varRegex, '--lx-$1');
js = js.replace(varRegex, '--lx-$1');

if (/<\/script/i.test(js)) {
  throw new Error('Found </script inside compiled JS bundle');
}
if (/https?:\/\//i.test(css) || /https?:\/\//i.test(js)) {
  throw new Error('Found external URL inside compiled CSS/JS bundle');
}

// Validate syntax as a classic inline script
new Function(js);

const html = `<!doctype html>
<html lang="uk" data-theme="christmas">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <meta name="theme-color" content="#0b1c14" />
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230e2219'/%3E%3Ccircle cx='32' cy='32' r='22' fill='%23d4a64a'/%3E%3Ccircle cx='32' cy='32' r='17' fill='%23f6efe0'/%3E%3Ctext x='32' y='40' text-anchor='middle' font-family='Georgia,serif' font-weight='700' font-size='26' fill='%23241911'%3EA%3C/text%3E%3C/svg%3E" />
  <title>LexiScrew — Друкарська Майстерня Слів</title>
  <style>${css}</style>
</head>
<body>
  <div id="app"></div>
  <script>${js}</script>
</body>
</html>
`;

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, html, 'utf8');
console.log(`Built standalone HTML: ${outputPath} (${Buffer.byteLength(html, 'utf8')} bytes)`);
