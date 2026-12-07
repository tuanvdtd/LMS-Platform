// Xuất từng trang trong pages/*.xml ra ../png/<slug>.png bằng trình xem của draw.io (cần mạng).
// node render.mjs [slug...]
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const { chromium } = require('D:/LMS-Platform/tools/rive-mcp/node_modules/playwright-core');
const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(here, '..', 'png');
fs.mkdirSync(outDir, { recursive: true });

const only = process.argv.slice(2);
const files = fs.readdirSync(path.join(here, 'pages')).filter((f) => f.endsWith('.xml') && (!only.length || only.includes(f.slice(0, -4))));

const browser = await chromium.launch({ executablePath: 'C:/Users/Asus/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe' });
const page = await browser.newPage({ deviceScaleFactor: 2.5 });
page.on('console', (m) => m.type() === 'error' && console.log('console:', m.text()));
page.on('pageerror', (e) => console.log('pageerror:', e.message));
for (const f of files) {
  const xml = fs.readFileSync(path.join(here, 'pages', f), 'utf8');
  const cfg = JSON.stringify({ xml, toolbar: null, nav: false, lightbox: false, resize: true, border: 24 }).replace(/&/g, '&amp;').replace(/'/g, '&#39;').replace(/</g, '&lt;');
  // goto file thay vì setContent: setContent dùng document.write nên Chrome có thể chặn script viewer khác site.
  const tmp = path.join(here, '_render.html');
  fs.writeFileSync(tmp, `<!doctype html><html><head><meta charset="utf-8">
<style>body{margin:0;background:#fff}</style></head>
<body><div class="mxgraph" id="g" data-mxgraph='${cfg}'></div>
<script src="https://viewer.diagrams.net/js/viewer-static.min.js"></script></body></html>`);
  await page.goto('file:///' + tmp.replace(/\\/g, '/'), { waitUntil: 'load' });
  await page.waitForSelector('#g svg', { state: 'attached', timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  await page.locator('#g svg').first().screenshot({ path: path.join(outDir, f.replace('.xml', '.png')) });
  console.log('ok', f);
}
await browser.close();
