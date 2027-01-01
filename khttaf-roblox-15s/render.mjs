// node render.mjs <gallery|film> <outDir> [frames: "0-449" | "0,30,60"] [scale]
// needs three@0.170 and @fontsource/cairo in $NODE_DIR/node_modules, plus a global playwright.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname), root = path.dirname(here);
const nm = path.join(process.env.NODE_DIR || here, 'node_modules');
const { chromium } = createRequire('/opt/node22/lib/node_modules/x.js')('playwright');
const [mode = 'film', out = '/tmp/frames', spec, scale = '1'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', e => { console.error('PAGE', e.message); process.exit(1); });
page.on('console', m => m.type() === 'error' && console.error('CONSOLE', m.text()));
const types = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
await page.route('http://k/**', r => {
  const p = new URL(r.request().url()).pathname;
  const file = p.startsWith('/nm/') ? path.join(nm, p.slice(4)) : p === '/' ? path.join(here, 'index.html') : path.join(root, p);
  try { r.fulfill({ body: readFileSync(file), contentType: types[path.extname(file)] }); } catch { r.fulfill({ status: 404 }); }
});
await page.goto(`http://k/?m=${mode}&s=${scale}`);
await page.waitForFunction(() => document.title === 'ready', null, { timeout: 600000 });
const names = await page.evaluate(() => window.names);
let frames = [];
for (const part of (spec || `0-${names.length - 1}`).split(',')) { const [a, b = a] = part.split('-').map(Number); for (let i = a; i <= b; i++) frames.push(i); }
// self-check (PROBE=1): the gull never covers KHTTAF's face, and the face stays at least three-quarter
if (process.env.PROBE) {
  const bad = {};
  for (const n of frames) {
    const p = await page.evaluate(n => window.probe(n), n);
    const [x0, y0, x1, y1] = p.gull, x = p.head[0] * 1080, y = p.head[1] * 1920, r = p.headR * 1080 * .9;
    const d = Math.hypot(x - Math.max(x0 * 1080, Math.min(x, x1 * 1080)), y - Math.max(y0 * 1920, Math.min(y, y1 * 1920)));
    if (d < r && p.shot !== 'gift') (bad[p.shot + ' gull-on-face'] ||= []).push(n);
    if (Math.abs(p.faceTurn) > .8) (bad[p.shot + ' face-turned ' ] ||= []).push(n);
  }
  console.log(JSON.stringify(bad)); await browser.close(); process.exit(0);
}
for (const n of frames) {
  const file = path.join(out, `${String(n).padStart(4, '0')}.jpg`);
  if (process.env.RESUME && existsSync(file)) continue;
  const t = Date.now();
  const url = await page.evaluate(n => { window.frame(n); return (window.canvas ? window.outCanvas : document.getElementById('gl')).toDataURL('image/jpeg', .95); }, n);
  writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
  if (n % 30 === 0 || frames.length < 20) console.log(n, names[n], Date.now() - t, 'ms');
}
await browser.close();
