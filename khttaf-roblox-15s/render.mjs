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
const types = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2' };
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
for (const n of frames) {
  const file = path.join(out, `${String(n).padStart(4, '0')}.jpg`);
  if (process.env.RESUME && existsSync(file)) continue;
  const t = Date.now();
  const url = await page.evaluate(n => { window.frame(n); return (window.canvas ? window.outCanvas : document.getElementById('gl')).toDataURL('image/jpeg', .95); }, n);
  writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
  if (n % 30 === 0 || frames.length < 20) console.log(n, names[n], Date.now() - t, 'ms');
}
await browser.close();
