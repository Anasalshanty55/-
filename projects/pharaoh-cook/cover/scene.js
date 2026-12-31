// Cover art: the video's own rigs in a night scene, composed with the title on one 2D canvas.
import * as THREE from "three";
import { Rig, lightRigs } from "../../../blocky-studio/src/engine/story/rig";

const W = 1080, H = 1920;
const out = document.getElementById("c"), g = out.getContext("2d");
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(W * 2, H * 2, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const camera = new THREE.PerspectiveCamera(30, W / H, 0.3, 2000);
camera.position.set(0, 6.6, 33); camera.lookAt(0, 5.7, 0);
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
const add = (scene, geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
const rnd = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
const layer = (scene) => { renderer.render(scene, camera); g.drawImage(renderer.domElement, 0, 0, W, H); };
const glow = (x, y, r, c, a = 1) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
const screen = (v) => { const p = v.clone().project(camera); return [(p.x + 1) * W / 2, (1 - p.y) * H / 2]; };

// ---- sky
const sky = g.createLinearGradient(0, 0, 0, 1500);
for (const [s, c] of [[0, "#070b2e"], [0.45, "#1d1c66"], [0.72, "#6b2f86"], [0.9, "#e0578a"], [1, "#ffa066"]]) sky.addColorStop(s, c);
g.fillStyle = sky; g.fillRect(0, 0, W, H);
for (let i = 0; i < 130; i++) { g.fillStyle = `rgba(255,255,255,${0.25 + rnd() * 0.6})`; g.beginPath(); g.arc(rnd() * W, rnd() * 900, 1 + rnd() * 1.8, 0, 7); g.fill(); }
// ---- skyline: pyramids, palace with warm windows, palms, stone floor
const bg = new THREE.Scene();
bg.add(new THREE.HemisphereLight("#8f86e0", "#3a1c40", 1.3));
const moon = new THREE.DirectionalLight("#ffb48a", 1.6); moon.position.set(20, 14, 6); bg.add(moon);
const stone = mat("#6d3f86", { flatShading: true }), dark = mat("#140a2c"), lit = new THREE.MeshBasicMaterial({ color: "#ffc24d" });
for (const [x, z, s] of [[-15, -90, 14], [7, -105, 22], [22, -80, 11]]) {   // two-tone faces: the moon side lighter
  const geo = new THREE.ConeGeometry(s, s * 1.15, 4).toNonIndexed(); geo.computeVertexNormals();
  const n = geo.attributes.normal, lightC = new THREE.Color("#c4668a"), darkC = new THREE.Color("#35145c");
  geo.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: n.count }, (_, i) => (n.getX(i) > 0 ? lightC : darkC).toArray()).flat(), 3));
  add(bg, geo, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), x, s * 0.55 - 1, z);
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: "#ffd9a0", toneMapped: false })); e.position.set(x, s * 0.55 - 1, z); bg.add(e);
}
for (const [x, w, h] of [[-10, 4, 8], [-6.5, 3.4, 5], [-2.5, 4, 6.5], [2.5, 4, 4.5], [7, 3.6, 7], [10.5, 4, 5.5]]) {
  add(bg, new THREE.BoxGeometry(w, h, 3), dark, x, h / 2, -40);
  add(bg, new THREE.BoxGeometry(w + 0.5, 0.45, 3.4), stone, x, h, -40);
  for (let i = -w / 2 + 0.8; i < w / 2 - 0.4; i += 1.2) for (let y = h - 1.2; y > 0.5; y -= 1.7) if (rnd() > 0.3) add(bg, new THREE.BoxGeometry(0.45, 0.8, 0.1), lit, x + i, y, -38.45);
}
for (const [x, z, h] of [[-9.5, -28, 11], [11.5, -32, 12]]) {
  add(bg, new THREE.CylinderGeometry(0.22, 0.4, h, 8), dark, x, h / 2 - 2, z);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, l = add(bg, new THREE.SphereGeometry(1, 12, 8), mat("#173b4a"), x + Math.cos(a) * 1.7, h - 2.2 - Math.abs(Math.sin(a)) * 0.3, z + Math.sin(a) * 1.7); l.scale.set(2, 0.14, 0.5); l.rotation.set(0, -a, -0.45); }
}
add(bg, new THREE.PlaneGeometry(600, 300), mat("#8a4a63"), 0, -0.05, -135).rotation.x = -Math.PI / 2;
layer(bg);
glow(915, 145, 230, "255,235,190", 0.45);
g.fillStyle = "#fff3cf"; g.beginPath(); g.arc(915, 145, 78, 0, 7); g.fill();
g.fillStyle = "rgba(230,200,150,.5)"; for (const [x, y, r] of [[890, 125, 16], [935, 170, 22], [940, 115, 9]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }


// ---- characters
const fg = new THREE.Scene();
lightRigs(renderer, fg);
fg.add(new THREE.HemisphereLight("#b9c4ff", "#6a3550", 0.9));
const key = new THREE.DirectionalLight("#ffe0b8", 2.6); key.position.set(-8, 16, 18); key.castShadow = true;
key.shadow.mapSize.set(4096, 4096); Object.assign(key.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 80 }); key.shadow.normalBias = 0.03; fg.add(key);
const floor = add(fg, new THREE.PlaneGeometry(200, 60), new THREE.ShadowMaterial({ opacity: 0.45 }), 0, 0, 0); floor.rotation.x = -Math.PI / 2;
const put = (rig, x, z, yaw, s) => { rig.root.position.set(x, 0, z); rig.root.rotation.y = yaw; rig.root.scale.setScalar(s); fg.add(rig.root); };

const kh = new Rig("khttaf", "shocked"); kh.hold("hat"); kh.hold("packet");
kh.pose({ armR: { pitch: 1.2, roll: 0.15, elbow: [0.8, -0.15] }, armL: { roll: 0.15, pitch: 0.35, elbow: [1.9, -0.9], hand: "open" }, head: [0, -0.06, -0.07] });
kh.upright();
const packet = kh.held[0].o; packet.scale.setScalar(1.3);
put(kh, -1.55, 3.2, 0.2, 1.03);

const ph = new Rig("pharaohOrange", "happy");
ph.pose({ armL: { roll: 0.12, pitch: 0.3, elbow: [0.5, 0], hand: "open" }, armR: { pitch: 1.0, roll: 0.15, elbow: [1.6, 0], hand: "open" }, head: [-0.05, -0.05, 0.08] });
if (window.LICK) ph.act("lick", 16, -1);
put(ph, 1.8, 2.0, -0.26, 1.13);
fg.updateMatrixWorld(true);

const [kx, ky] = screen(new THREE.Vector3(-1.55, 5.2, 3.2)), [px, py] = screen(new THREE.Vector3(1.8, 4.8, 2.0));
glow(kx - 130, ky - 120, 560, "40,140,255", 0.8);
glow(kx + 120, ky + 120, 420, "255,140,40", 0.5);
glow(px, py, 500, "255,150,0", 0.95);
glow(px, py - 40, 300, "255,230,120", 0.75);
g.save(); g.translate(px, py - 60); const ray = g.createRadialGradient(0, 0, 80, 0, 0, 540); ray.addColorStop(0, "rgba(255,200,70,.3)"); ray.addColorStop(1, "rgba(255,200,70,0)"); g.fillStyle = ray;   // rays
for (let i = 0; i < 14; i++) { g.rotate(Math.PI / 7); g.beginPath(); g.moveTo(0, 0); g.lineTo(560, -42); g.lineTo(560, 42); g.fill(); }
g.restore();
g.save(); g.translate(560, 1610); g.scale(1, 0.22); glow(0, 0, 600, "255,150,70", 0.5); g.restore();
g.save(); g.shadowColor = "rgba(20,6,40,.55)"; g.shadowBlur = 30; g.shadowOffsetY = 8; layer(fg); g.restore();

// ---- spice dust and accent marks, kept off both faces
const faces = [kh, ph].map((r) => screen(r.c.parts.head.localToWorld(new THREE.Vector3(0, r === kh ? 0 : 0.5, 0))));
for (let i = 0; i < 420; i++) {
  const a = rnd() * 6.28, d = Math.sqrt(rnd()), x = px + Math.cos(a) * d * 330, y = py - 20 + Math.sin(a) * d * 430, r = 2 + rnd() ** 3 * 12;
  if (faces.some(([fx, fy]) => Math.hypot(x - fx, y - fy) < 185)) continue;
  g.fillStyle = `rgba(255,${130 + Math.floor(rnd() * 100)},${Math.floor(rnd() * 40)},${0.45 + rnd() * 0.5})`;
  g.shadowColor = "#ff9500"; g.shadowBlur = 14; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
}
g.shadowBlur = 0; g.lineCap = "round";
const marks = (x, y, a, c) => { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = c; g.lineWidth = 15; for (const k of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(Math.sin(k) * 40, -Math.cos(k) * 40); g.lineTo(Math.sin(k) * 95, -Math.cos(k) * 95); g.stroke(); } g.restore(); };
marks(faces[0][0] - 105, faces[0][1] - 130, -0.75, "#ffe23a");
marks(faces[1][0] + 70, faces[1][1] - 115, 0.65, "#ffffff");

// ---- title
const title = (text, cx, cy, size, tilt, fill, rims, depth) => {
  g.save(); g.translate(cx, cy); g.rotate(tilt); g.font = `900 ${size}px Cairo`; g.direction = "rtl"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  const total = rims.reduce((n, r) => n + r[1], 0);
  g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 26; g.shadowOffsetY = 18;
  g.strokeStyle = "#05030f"; g.lineWidth = total * 2; g.strokeText(text, depth * 0.5, depth); g.shadowColor = "transparent";
  for (let i = depth; i > 0; i--) { g.strokeStyle = g.fillStyle = "#140a26"; g.lineWidth = total * 2; g.strokeText(text, i * 0.5, i); }
  let w = total; for (const [c, t] of rims) { g.strokeStyle = c; g.lineWidth = w * 2; g.strokeText(text, 0, 0); w -= t; }
  g.fillStyle = fill; g.fillText(text, 0, 0); g.restore();
};
title("طباخ الفرعون", 525, 365, 158, -0.055, "#ffffff", [["#ffd21f", 6], ["#07040f", 18]], 18);
g.save(); g.translate(525, 562); g.rotate(-0.055);   // red brush stroke
g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 24; g.shadowOffsetY = 12;
const brush = (dx, dy, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(-340 + dx, -62 + dy);
  for (const [x, y] of [[-150, -92], [90, -78], [300, -96], [392, -70], [352, -48], [410, -26], [358, -4], [398, 28], [330, 40], [360, 68], [170, 74], [-60, 96], [-290, 80], [-396, 90], [-356, 52], [-418, 30], [-362, 8], [-404, -20], [-346, -30], [-384, -58]]) g.lineTo(x + dx, y + dy);
  g.closePath(); g.fill(); };
brush(0, 0, "#8e0b16"); g.shadowColor = "transparent"; brush(-4, -12, "#e3202c");
g.restore();
title("بالغلط!", 525, 540, 168, -0.055, "#ffe11f", [["#07040f", 15]], 14);
window.DONE = true;
