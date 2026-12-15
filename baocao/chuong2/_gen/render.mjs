// Xuất từng trang của ../Chuong2.drawio ra ../pdf/<id>.pdf (vector, cho LaTeX) và ../png/<id>.png (xem nhanh)
// bằng trình xem của draw.io (cần mạng). node render.mjs [id...]
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const { chromium } = require('D:/LMS-Platform/tools/rive-mcp/node_modules/playwright-core');
const here = path.dirname(fileURLToPath(import.meta.url));
const pngDir = path.join(here, '..', 'png');
const pdfDir = path.join(here, '..', 'pdf');
fs.mkdirSync(pngDir, { recursive: true });
fs.mkdirSync(pdfDir, { recursive: true });

const only = process.argv.slice(2);
const src = fs.readFileSync(path.join(here, '..', 'Chuong2.drawio'), 'utf8');
const pages = [...src.matchAll(/<diagram\b[^>]*\bid="([^"]+)"[^>]*>[\s\S]*?<\/diagram>/g)]
  .map((m) => ({ id: m[1], xml: `<mxfile>${m[0]}</mxfile>` }))
  .filter((p) => !only.length || only.includes(p.id));

const browser = await chromium.launch({ executablePath: 'C:/Users/Asus/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe' });
const page = await browser.newPage({ deviceScaleFactor: 2.5 });
page.on('console', (m) => m.type() === 'error' && console.log('console:', m.text()));
page.on('pageerror', (e) => console.log('pageerror:', e.message));
const tmp = path.join(here, '_render.html');
for (const { id, xml } of pages) {
  const cfg = JSON.stringify({ xml, toolbar: null, nav: false, lightbox: false, resize: true, border: 24 }).replace(/&/g, '&amp;').replace(/'/g, '&#39;').replace(/</g, '&lt;');
  // goto file thay vì setContent: setContent dùng document.write nên Chrome có thể chặn script viewer khác site.
  fs.writeFileSync(tmp, `<!doctype html><html><head><meta charset="utf-8">
<style>html,body{margin:0;background:#fff}@page{margin:0}</style></head>
<body><div class="mxgraph" id="g" data-mxgraph='${cfg}'></div>
<script src="https://viewer.diagrams.net/js/viewer-static.min.js"></script></body></html>`);
  await page.goto('file:///' + tmp.replace(/\\/g, '/'), { waitUntil: 'load' });
  await page.waitForSelector('#g svg', { state: 'attached', timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  const svg = page.locator('#g svg').first();
  await svg.screenshot({ path: path.join(pngDir, id + '.png') });
  const { w, h } = await svg.evaluate((el) => { const r = el.getBoundingClientRect(); return { w: Math.ceil(r.width), h: Math.ceil(r.height) }; });
  await page.pdf({ path: path.join(pdfDir, id + '.pdf'), width: w + 'px', height: h + 'px', printBackground: true, pageRanges: '1' });
  console.log(id, w, h);
}
fs.rmSync(tmp, { force: true });
await browser.close();
