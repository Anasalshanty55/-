import { bundle } from "@remotion/bundler";
import { selectComposition, renderStill, openBrowser } from "@remotion/renderer";
import fs from "fs";
import path from "path";
const [B, ...frames] = process.argv.slice(2);
const inputProps = JSON.parse(fs.readFileSync("projects/akher/shots.json", "utf8"));
delete inputProps.audio;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const puppeteerInstance = await openBrowser("chrome", { browserExecutable: B, chromiumOptions: { gl: "swangle" } });
const composition = await selectComposition({ serveUrl, id: "Final", inputProps, puppeteerInstance, timeoutInMilliseconds: 180000 });
let next = 0;
const worker = async () => {
  while (next < frames.length) {
    const i = next++;
    await renderStill({ serveUrl, composition, inputProps, frame: +frames[i], output: `../st/${String(i).padStart(4, "0")}.jpg`, imageFormat: "jpeg", scale: 0.4, puppeteerInstance, timeoutInMilliseconds: 180000 });
  }
};
await Promise.all([worker(), worker(), worker()]);
await puppeteerInstance.close({ silent: true });
