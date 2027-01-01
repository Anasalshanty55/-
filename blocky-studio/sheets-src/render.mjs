// node sheets-src/render.mjs cast faces poses -> projects/pharaoh-cook/sheets/<view>.png (2x)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import path from 'node:path';
const root = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const pw = createRequire('/opt/node22/lib/node_modules/x.js')('playwright');
const out = path.join(root, '..', 'projects', 'pharaoh-cook', 'sheets');
const html = `<!doctype html><meta charset="utf-8"><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js"}}</script>
<style>@font-face{font-family:Cairo;font-weight:900;src:url(/node_modules/@fontsource/cairo/files/cairo-arabic-900-normal.woff2)}
body{margin:0;overflow:hidden;font-family:Cairo,sans-serif}canvas{position:absolute;left:0;top:0}
#l div{position:absolute;transform:translateX(-50%);white-space:nowrap;direction:rtl;font-weight:900}</style>
<canvas id="fg"></canvas><div id="l"></div><script type="module" src="/sheets-src/sheet.js"></script>`;
const types = { '.js': 'text/javascript', '.woff2': 'font/woff2' };
const browser = await pw.chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const v of process.argv.slice(2)) {
  const size = { cast: [2400, 1900], faces: [2350, 2430], poses: [2400, 2250], lick: [2400, 1620] }[v];
  const page = await browser.newPage({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: 2 });
  page.on('pageerror', e => console.log('PAGE', e.message));
  page.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text()));
  await page.route('http://k/**', r => {
    const p = new URL(r.request().url()).pathname;
    if (p === '/') return r.fulfill({ body: html, contentType: 'text/html' });
    try { r.fulfill({ body: readFileSync(path.join(root, p)), contentType: types[path.extname(p)] }); } catch { r.fulfill({ status: 404 }); }
  });
  await page.goto(`http://k/?view=${v}`);
  await page.waitForFunction(() => document.title === 'ready', null, { timeout: 600000 });
  await page.screenshot({ path: path.join(out, v + '.png'), scale: 'device', timeout: 600000 });
  await page.close();
  console.log(path.join(out, v + '.png'));
}
await browser.close();
