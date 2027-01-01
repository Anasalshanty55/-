// node render.cjs  ->  cover.png (1080x1920), and cover.jpg when the png is over 2 MB
const fs = require("fs"), path = require("path"), cp = require("child_process");
const root = path.join(__dirname, "../../../blocky-studio"), nm = root + "/node_modules";
const esbuild = require(nm + "/esbuild"), { chromium } = require("/opt/node22/lib/node_modules/playwright");
const js = esbuild.buildSync({ entryPoints: [__dirname + "/scene.js"], bundle: true, write: false, nodePaths: [nm], logLevel: "error" }).outputFiles[0].text;
const font = (s) => `new FontFace("Cairo","url(data:font/woff2;base64,${fs.readFileSync(`${nm}/@fontsource/cairo/files/cairo-${s}-900-normal.woff2`).toString("base64")})",{weight:"900"${s === "arabic" ? ',unicodeRange:"U+0600-06FF,U+200C-200F"' : ',unicodeRange:"U+0000-00FF"'}})`;
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage(); const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.setContent('<canvas id="c" width="1080" height="1920"></canvas>');
  await p.evaluate(`Promise.all([${font("arabic")},${font("latin")}].map(f=>(document.fonts.add(f),f.load())))`);
  if (process.env.LICK) await p.evaluate("window.LICK=true");
  await p.addScriptTag({ content: js });
  if (errors.length) throw new Error(errors.join("\n"));
  await p.waitForFunction("window.DONE", null, { timeout: 120000 });
  const png = __dirname + "/cover.png";
  fs.writeFileSync(png, Buffer.from((await p.evaluate("document.getElementById('c').toDataURL('image/png')")).split(",")[1], "base64"));
  await b.close();
  if (fs.statSync(png).size > 2e6) cp.execFileSync("ffmpeg", ["-y", "-v", "error", "-i", png, "-q:v", "2", __dirname + "/cover.jpg"]);
  console.log(fs.readdirSync(__dirname).map((f) => f + " " + fs.statSync(path.join(__dirname, f)).size).join("\n"));
})().catch((e) => { console.error(e.message); process.exit(1); });
