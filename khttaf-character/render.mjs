// node render.mjs [hero|sheet|before ...]
// needs `three@0.170` and `@fontsource/cairo` in $NODE_DIR (default ./node_modules) and playwright.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const nm = path.join(process.env.NODE_DIR || here, 'node_modules');
let pw;
try { pw = createRequire(path.join(nm, 'x.js'))('playwright'); }
catch { pw = createRequire('/opt/node22/lib/node_modules/x.js')('playwright'); }
const sizes = { hero: [1080, 1920, 'hero.png'], sheet: [2400, 1600, 'sheet.png'], before: [1920, 1500, 'before_after.png'] };
const views = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(sizes);
const browser = await pw.chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const types = { '.js': 'text/javascript', '.html': 'text/html', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
for (const v of views) {
  const [width, height, out] = sizes[v];
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
  page.on('pageerror', e => console.log('PAGE', e.message));
  page.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text()));
  await page.route('http://k/**', r => {
    const p = new URL(r.request().url()).pathname;
    const file = p.startsWith('/nm/') ? path.join(nm, p.slice(4)) : path.join(here, p);
    try { r.fulfill({ body: readFileSync(file), contentType: types[path.extname(file)] }); }
    catch { r.fulfill({ status: 404 }); }
  });
  await page.goto(`http://k/render.html?view=${v}`);
  await page.waitForFunction(() => document.title === 'ready', null, { timeout: 600000 });
  await page.screenshot({ path: path.join(here, out), scale: 'device', timeout: 600000 });
  await page.close();
  console.log(out);
}
await browser.close();
// downscale the 2x shots (supersampling) with Pillow
const { execFileSync } = await import('node:child_process');
execFileSync('python3', ['-I', '-c', `
import sys
from PIL import Image
for p in sys.argv[1:]:
    im = Image.open(p); im.resize((im.width//2, im.height//2), Image.LANCZOS).save(p, optimize=True)
`, ...views.map(v => path.join(here, sizes[v][2]))]);
