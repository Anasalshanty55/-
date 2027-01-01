// node title.cjs -> cover-chatgpt.jpg (1080x1920): art2.png + the title lettering taken from ../scene.js
const fs = require("fs"), { chromium } = require("/opt/node22/lib/node_modules/playwright");
const fonts = __dirname + "/../../../../blocky-studio/node_modules/@fontsource/cairo/files/";
const b64 = (f) => fs.readFileSync(f).toString("base64");
const font = (s, r) => `new FontFace("Cairo","url(data:font/woff2;base64,${b64(`${fonts}cairo-${s}-900-normal.woff2`)})",{weight:"900",unicodeRange:"${r}"})`;
const title = fs.readFileSync(__dirname + "/../scene.js", "utf8").split("// ---- title")[1];
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.setContent('<canvas id="c" width="1080" height="1920"></canvas>');
  await p.evaluate(`Promise.all([${font("arabic", "U+0600-06FF,U+200C-200F")},${font("latin", "U+0000-00FF")}].map(f=>(document.fonts.add(f),f.load())))`);
  const url = await p.evaluate(`(async()=>{const c=document.getElementById("c"),g=c.getContext("2d"),i=new Image();i.src="data:image/png;base64,${b64(__dirname + "/art2.png")}";await i.decode();
    g.imageSmoothingQuality="high";g.drawImage(i,0,0,1080,1920);g.translate(0,-15);${title};return c.toDataURL("image/jpeg",0.93)})()`);
  fs.writeFileSync(__dirname + "/cover-chatgpt.jpg", Buffer.from(url.split(",")[1], "base64"));
  await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
