// Ancient Egypt sets of «بقيت طباخ الفرعون بالغلط» + its effects. Characters stand at y = 0 around the origin, cameras look from +z.
import * as THREE from "three";
// @ts-ignore plain JS shared with the sheet pages
import { PROPS, createChefHat } from "../story/cast3d.js";
import { sets } from "./index";
import { vfx } from "../vfx";
import { hash01 } from "../core/rng";

type V3 = [number, number, number];
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, rx = 1, ry = 1) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  let i = 0; draw(c.getContext("2d")!, () => hash01(i++, 91));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
};
const speckle = (g: CanvasRenderingContext2D, r: () => number, n: number, w: number, h: number) => {
  for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? "rgba(0,0,0,.07)" : "rgba(255,255,255,.08)"; g.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 4); }
};
/** courses of hand-cut blocks with uneven tones and dark joints */
const blocks = (base: number, rx: number, ry: number, cols = 4, rows = 4) => canvasTex(512, 512, (g, r) => {
  const c = new THREE.Color(base), bw = 512 / cols, bh = 512 / rows;
  g.fillStyle = "#" + c.clone().multiplyScalar(0.55).getHexString(); g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < rows; y++) for (let x = -1; x < cols; x++) {
    g.fillStyle = "#" + c.clone().multiplyScalar(0.86 + r() * 0.24).getHexString();
    g.beginPath(); g.roundRect(x * bw + (y % 2) * bw / 2 + 3, y * bh + 3, bw - 6 - r() * 5, bh - 6 - r() * 4, 9); g.fill();
  }
  speckle(g, r, 2600, 512, 512);
}, rx, ry);
const plaster = (base: string, rx = 1, ry = 1) => canvasTex(512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512); speckle(g, r, 4000, 512, 512);
  g.strokeStyle = "rgba(80,50,25,.22)"; g.lineWidth = 2;
  for (let i = 0; i < 14; i++) { let x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) g.lineTo((x += r() * 40 - 20), (y += r() * 30)); g.stroke(); }
}, rx, ry);
/** painted geometric frieze: bands, triangles and dots (no figures, no script, no symbols) */
const frieze = (rx: number) => canvasTex(256, 128, (g) => {
  const band = (y: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(0, y, 256, h); };
  band(0, 128, "#e8d3a2"); band(0, 18, "#1f6f8b"); band(18, 8, "#c8932c"); band(102, 8, "#c8932c"); band(110, 18, "#a83a26");
  for (let i = 0; i < 4; i++) {
    g.fillStyle = i % 2 ? "#1f6f8b" : "#a83a26"; g.beginPath(); g.moveTo(i * 64, 98); g.lineTo(i * 64 + 32, 34); g.lineTo(i * 64 + 64, 98); g.fill();
    g.fillStyle = "#c8932c"; g.beginPath(); g.arc(i * 64, 52, 12, 0, 7); g.fill();
  }
}, rx, 1);

const mat = (color: number | string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
const tm = (map: THREE.Texture, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.9, ...o });
const add = (p: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, pos: V3, rot: V3 = [0, 0, 0]) => {
  const o = new THREE.Mesh(geo, m); o.position.set(...pos); o.rotation.set(...rot); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
const box = (p: THREE.Object3D, s: V3, m: THREE.Material, pos: V3, rot?: V3) => add(p, new THREE.BoxGeometry(...s), m, pos, rot);
const cyl = (p: THREE.Object3D, r0: number, r1: number, h: number, m: THREE.Material, pos: V3, rot?: V3, seg = 24) => add(p, new THREE.CylinderGeometry(r0, r1, h, seg), m, pos, rot);
const ball = (p: THREE.Object3D, r: number, m: THREE.Material, pos: V3, scale: V3 = [1, 1, 1]) => { const o = add(p, new THREE.SphereGeometry(r, 24, 16), m, pos); o.scale.set(...scale); return o; };
const ground = (s: THREE.Object3D, map: THREE.Texture, y = 0, size: [number, number] = [220, 220], pos: [number, number] = [0, 0]) => {
  const o = add(s, new THREE.PlaneGeometry(...size), tm(map), [pos[0], y, pos[1]], [-Math.PI / 2, 0, 0]); o.castShadow = false; return o;
};
const jar = (p: THREE.Object3D, pos: V3, k: number, color = 0xb0643a) => {
  const pts = [[0, 0], [0.45, 0], [0.8, 0.5], [0.82, 1.1], [0.5, 1.7], [0.3, 1.9], [0.42, 2.15], [0.3, 2.18]].map(([x, y]) => new THREE.Vector2(x, y));
  const o = add(p, new THREE.LatheGeometry(pts, 28), mat(color, { roughness: 0.6, side: THREE.DoubleSide }), pos); o.scale.setScalar(k);
  add(o, new THREE.TorusGeometry(0.8, 0.06, 8, 32), mat(0x3a2418), [0, 0.85, 0], [Math.PI / 2, 0, 0]);
  return o;
};
const palm = (p: THREE.Object3D, pos: V3, h: number, seed: number) => {
  const trunk = mat(0x8a6236), leaf = mat(0x3f7a2a, { side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) cyl(p, 0.34 - i * 0.015, 0.42 - i * 0.015, h / 9, trunk, [pos[0] + Math.sin(i / 6) * 0.5, pos[1] + (i + 0.5) * h / 9, pos[2]], [0, 0, -0.05], 10);
  const top: V3 = [pos[0] + 0.5, pos[1] + h, pos[2]];
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group(); g.position.set(...top); g.rotation.y = i / 9 * 6.28 + seed; p.add(g);
    for (let k = 0; k < 6; k++) box(g, [0.62 - k * 0.07, 0.06, 0.95], leaf, [0, 0.35 - k * k * 0.075, 0.4 + k * 0.52], [0.12 + k * 0.17, 0, 0]);
  }
  for (let i = 0; i < 4; i++) ball(p, 0.28, mat(0x8a4a1c), [top[0] + Math.sin(i * 2) * 0.35, top[1] - 0.35, top[2] + Math.cos(i * 2) * 0.35]);
};
const column = (p: THREE.Object3D, x: number, z: number, h = 13) => {
  const stone = tm(plaster("#e6d0a0", 2, 3));
  box(p, [2.3, 0.5, 2.3], stone, [x, 0.25, z]); cyl(p, 0.85, 0.95, h, stone, [x, h / 2 + 0.5, z]);
  for (const [y, c] of [[1.6, 0xa83a26], [2.1, 0x1f6f8b], [h - 1.3, 0x1f6f8b], [h - 0.8, 0xc8932c], [h - 0.3, 0xa83a26]] as const) cyl(p, 0.99, 0.99, 0.34, mat(c), [x, y, z]);
  cyl(p, 1.55, 0.85, 1.4, mat(0x2e7d5b), [x, h + 1.2, z]); box(p, [3, 0.6, 3], stone, [x, h + 2.2, z]);
};
const flag = (p: THREE.Object3D, x: number, y: number, z: number, c: number) => { cyl(p, 0.1, 0.1, 5, mat(0x6a4a2a), [x, y + 2.5, z]); box(p, [1.6, 1, 0.05], mat(c), [x + 0.85, y + 4.4, z]); };
const fire = (s: THREE.Scene, pos: V3, k: number) => {
  const g = new THREE.Group(); s.add(g);
  const flames = [0xff4a10, 0xff8a10, 0xffd040].flatMap((c, j) => [0, 1, 2].map((i) =>
    add(g, new THREE.ConeGeometry((0.42 - j * 0.1) * k, (1.5 - j * 0.3) * k, 8), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9 }),
      [pos[0] + (i - 1) * 0.5 * k + (j - 1) * 0.08, pos[1] + 0.6 * k, pos[2] + j * 0.12])));
  const light = new THREE.PointLight(0xff8a30, 26 * k, 18, 1.6); light.position.set(pos[0], pos[1] + 1.6, pos[2] + 0.6); g.add(light);
  return { object: new THREE.Group(), update: (f: number) => {
    flames.forEach((o, i) => { const w = 0.8 + 0.35 * Math.abs(Math.sin(f * 0.45 + i * 1.7)); o.scale.set(1, w, 1); o.rotation.z = Math.sin(f * 0.3 + i) * 0.12; });
    light.intensity = 26 * k * (0.85 + 0.15 * Math.sin(f * 0.9));
  } };
};

/** palace kitchen: tight mud-plaster room, clay oven, jars, shelves, hanging food, a wide low window onto the Nile */
sets.add("egKitchen", (s, p) => {
  const wall = tm(plaster("#c9955c", 2, 2)), side = tm(plaster("#b58250", 2, 2)), wood = mat(0x6e4a28), dark = mat(0x3a2214);
  ground(s, blocks(0xa8835a, 9, 22), 0, [24, 40], [0, 13]);
  // back wall with the window opening: x -3.6..3.6, y 1.1..8
  const Z = -6;
  box(s, [7, 16, 0.8], wall, [-7.1, 8, Z]); box(s, [7, 16, 0.8], wall, [7.1, 8, Z]); box(s, [7.3, 8, 0.8], wall, [0, 12, Z]); box(s, [7.3, 1.1, 0.8], wall, [0, 0.55, Z]);
  for (const x of [-3.7, 3.7]) box(s, [0.45, 7.2, 1.1], wood, [x, 4.6, Z]);
  for (const y of [1.15, 8.05]) box(s, [8, 0.4, 1.2], wood, [0, y, Z]);
  box(s, [21.4, 0.9, 0.2], tm(frieze(8)), [0, 9.6, Z + 0.5]);
  for (const sx of [-1, 1]) { box(s, [0.8, 16, 15], side, [sx * 9.4, 8, 1]); for (const y of [6.4, 8.6]) { box(s, [1.4, 0.25, 6], wood, [sx * 8.4, y, -1.5]); for (let i = 0; i < 5; i++) jar(s, [sx * 8.3, y + 0.1, -3.7 + i * 1.15], 0.45, i % 2 ? 0x8c4a2a : 0xc07a48); } }
  for (let i = 0; i < 6; i++) box(s, [20, 0.4, 0.5], dark, [0, 13.4, -5 + i * 2]);
  for (const [x, z, k, c] of [[-7.4, -4.6, 1.5, 0xb0643a], [-6, -5, 1.1, 0x8c4a2a], [7.6, -4.4, 1.6, 0xc07a48], [6.2, -5.1, 0.9, 0x8c4a2a], [8, -1.8, 1.0, 0xb0643a]] as const) jar(s, [x, 0, z], k, c);
  // clay oven, woodpile, low table with bread and vegetables, sacks, hanging onions and ladles
  const clay = tm(plaster("#8e5a38"));
  ball(s, 1.9, clay, [-6.6, 0, -0.5], [1, 1.25, 1]); ball(s, 0.75, mat(0x150a05), [-5.1, 0.75, 0.3], [0.6, 1, 0.9]); cyl(s, 0.5, 0.75, 5, clay, [-7.2, 4, -1]);
  for (let i = 0; i < 12; i++) cyl(s, 0.22, 0.22, 2.2, i % 3 ? wood : dark, [6.9 + (i % 2) * 0.1, 0.25 + Math.floor(i / 4) * 0.42, -0.6 + (i % 4) * 0.46], [0, 0.1 * (i % 3), Math.PI / 2], 8);
  box(s, [3, 0.3, 1.6], wood, [6.4, 1.6, -3]); for (const x of [5.2, 7.6]) box(s, [0.3, 1.5, 1.2], dark, [x, 0.75, -3]);
  for (let i = 0; i < 4; i++) ball(s, 0.45, mat(0xd9a45a), [5.4 + i * 0.65, 1.95, -3 + (i % 2) * 0.3], [1, 0.55, 1]);
  for (let i = 0; i < 6; i++) ball(s, 0.24, mat(i % 2 ? 0x6a9a2a : 0xc0391f), [6.1 + (i % 3) * 0.45, 2 + Math.floor(i / 3) * 0.3, -2.7]);
  for (const x of [-5.6, -4.9, 4.9, 5.6]) { cyl(s, 0.03, 0.03, 2.4, dark, [x, 12, -4.8]); for (let i = 0; i < 4; i++) ball(s, 0.27, mat(x < 0 ? 0xcf8a9a : 0xe8dcb0), [x + (i % 2) * 0.25 - 0.12, 10.9 - i * 0.34, -4.8]); }
  for (const x of [-5.4, -4.6, -3.8]) { cyl(s, 0.06, 0.06, 1.5, wood, [x + 9.4, 6.4, -5.4]); ball(s, 0.28, wood, [x + 9.4, 5.6, -5.4], [1, 1, 0.5]); }
  // outside the window: sunny bank, the river, palms and the far shore
  ground(s, plaster("#d8b878", 12, 6), 0, [90, 10], [0, -11.4]);
  const water = vfx.get("water")({ size: [160, 40], deep: "#2f8fb8", light: "#63bcd0", line: "#dff6ff", scale: 0.35 }, 3); water.object.position.set(0, 0.05, -36); s.add(water.object);
  box(s, [120, 1.2, 4], mat(0x5f8a3a), [0, 0.4, -58]); for (let i = 0; i < 7; i++) palm(s, [-16 + i * 5.5 + (i % 2), 1, -57], 7 + (i % 3), i);
  palm(s, [-7.4, 0, -13], 9, 1);
  const sun = new THREE.PointLight(0xfff0d0, 120, 22, 1.5); sun.position.set(0, 9, -10); s.add(sun);
  const fx = [water];
  if (p.fire !== false) fx.push(fire(s, [(p.fireX as number) ?? 2.6, 0.2, -1.4], (p.fireSize as number) ?? 1));
  const fx2 = (p.fireX as number) ?? 2.6;
  for (let i = 0; i < 6; i++) cyl(s, 0.16, 0.16, 1.8, dark, [fx2, 0.18, -1.4], [0, i / 6 * Math.PI, Math.PI / 2], 8);
  return fx;
});

/** palace courtyard at noon; `side` picks what stands behind the actors, so neighbouring shots read as different corners */
sets.add("egCourtyard", (s, p) => {
  ground(s, blocks(0xe0c48e, 36, 36, 3, 3), 0);
  const wall = tm(plaster("#f0dcae", 5, 2)), cap = mat(0xc8a468), wood = mat(0x6a4a2a), W = -13;
  const side = (p.side as string) ?? "gate";
  const paintedWall = (h: number) => {
    box(s, [90, h, 1.6], wall, [0, h / 2, W]); box(s, [90, 0.6, 2], cap, [0, h + 0.2, W]); box(s, [90, 1.3, 0.2], tm(frieze(42)), [0, h - 1.4, W + 0.9]); box(s, [90, 1.1, 0.2], mat(0xa83a26), [0, 0.55, W + 0.9]);
  };
  const awning = (x: number, z: number, c: number) => {
    for (const dx of [-2.6, 2.6]) { cyl(s, 0.14, 0.14, 6, wood, [x + dx, 3, z + 3]); cyl(s, 0.14, 0.14, 7, wood, [x + dx, 3.5, z]); }
    for (let k = 0; k < 6; k++) box(s, [1, 0.18, 3.6], mat(k % 2 ? 0xf2e6c8 : c), [x - 2.5 + k, 6.5, z + 1.5], [0.3, 0, 0]);
  };
  const palms = () => { for (const [x, z, h] of [[-14, -18, 15], [-6, -22, 17], [1, -20, 14], [9, -19, 16], [18, -20, 14], [-22, -18, 13], [24, -19, 15]] as const) palm(s, [x, 0, z], h, x); };
  if (side === "gate") {
    for (const sx of [-1, 1]) {
      box(s, [30, 8, 1.6], wall, [sx * 18.5, 4, W]); box(s, [30.4, 0.6, 2], cap, [sx * 18.5, 8.2, W]); box(s, [30, 1.3, 0.2], tm(frieze(14)), [sx * 18.5, 6.6, W + 0.9]); box(s, [30, 1.1, 0.2], mat(0xa83a26), [sx * 18.5, 0.55, W + 0.9]);
      box(s, [3.4, 12, 2.6], wall, [sx * 5.2, 6, W]); box(s, [4, 0.7, 3.1], cap, [sx * 5.2, 12.3, W]); box(s, [3.4, 1.3, 0.2], tm(frieze(2)), [sx * 5.2, 9.8, W + 1.4]); flag(s, sx * 5.2, 12.6, W, sx < 0 ? 0xc0261c : 0x1f6f8b);
      for (const x of [11, 16.5]) column(s, sx * x, -9);
    }
    box(s, [7.2, 2.2, 2.2], wall, [0, 10, W]); box(s, [7, 1.1, 0.2], tm(frieze(4)), [0, 10, W + 1.2]); box(s, [7, 9, 0.3], mat(0x3a2414), [0, 4.4, W - 0.7]);
    for (const [x, z] of [[-9.5, -10.8], [-8, -11.2], [8.4, -11], [9.8, -10.4]] as const) jar(s, [x, 0, z], 1.3);
    palms();
  } else if (side === "colonnade") {
    box(s, [90, 16, 1], tm(plaster("#b9925c", 6, 2)), [0, 8, W - 6]); box(s, [90, 1.3, 0.2], tm(frieze(42)), [0, 4, W - 5.4]);
    for (let x = -27; x <= 27; x += 6) column(s, x, W, 10);
    box(s, [60, 1.4, 3.4], wall, [0, 13.4, W]); box(s, [60, 1.3, 0.2], tm(frieze(28)), [0, 13.4, W + 1.8]);
    for (let x = -24; x <= 24; x += 12) jar(s, [x, 0, W + 2.5], 1.1, 0x8c4a2a);
  } else if (side === "awning") {
    paintedWall(9);
    for (const [x, c] of [[-10, 0xb8452a], [0, 0x2a7a8c], [10, 0xc8932c]] as const) {
      awning(x, -11.6, c); box(s, [4, 0.3, 1.8], wood, [x, 1.7, -10.4]); for (const dx of [-1.7, 1.7]) box(s, [0.3, 1.6, 1.4], wood, [x + dx, 0.8, -10.4]);
      for (let k = 0; k < 7; k++) ball(s, 0.38, mat([0xd9a45a, 0x6a9a2a, 0xc0391f][k % 3]), [x - 1.5 + k * 0.5, 2.15, -10.4 + (k % 2) * 0.4]);
      for (const dx of [-3.8, 4]) jar(s, [x + dx, 0, -11], 1.5, dx < 0 ? 0xc07a48 : 0x8c4a2a);
    }
    palms();
  } else if (side === "palms") {
    paintedWall(5.4);
    for (let i = 0; i < 11; i++) palm(s, [-27 + i * 5.4, 0, -16 - (i % 3) * 3], 12 + (i % 4) * 1.6, i);
    box(s, [13, 1.1, 3.4], mat(0xc8a468), [0, 0.55, -10]); box(s, [12, 0.1, 2.6], mat(0x2f8fb8, { roughness: 0.2 }), [0, 1.14, -10]);
    for (const x of [-9, -7.6, 7.6, 9]) jar(s, [x, 0, -10.5], 1.4);
  } else if (side === "kitchen") {
    box(s, [90, 8, 1.6], tm(plaster("#c9955c", 8, 2)), [0, 4, W]); box(s, [90, 0.7, 2.1], mat(0x8e5a38), [0, 8.2, W]);
    for (let x = -30; x <= 30; x += 3) cyl(s, 0.2, 0.2, 1.4, wood, [x, 7, W + 1], [Math.PI / 2, 0, 0], 8);
    for (const x of [-7, 7]) { box(s, [3, 5.4, 0.3], mat(0x2a1206), [x, 2.7, W + 0.75]); box(s, [3.8, 0.5, 0.5], wood, [x, 5.6, W + 0.9]); const l = new THREE.PointLight(0xff7a20, 40, 10, 1.6); l.position.set(x, 2, W + 2); s.add(l); }
    const clay = tm(plaster("#8e5a38"));
    for (const x of [-12.5, 0, 12.5]) { ball(s, 2, clay, [x, 0, -10.6], [1, 1.2, 0.8]); ball(s, 0.7, mat(0x150a05), [x, 0.8, -8.9], [1, 1, 0.5]); cyl(s, 0.5, 0.7, 9, clay, [x, 6, -11.6]); }
    for (let i = 0; i < 16; i++) cyl(s, 0.25, 0.25, 2.4, wood, [3.8 + (i % 4) * 0.52, 0.3 + Math.floor(i / 4) * 0.45, -10.6], [Math.PI / 2, 0, 0], 8);
    for (const x of [-4.4, -3, 17, -17]) jar(s, [x, 0, -10.8], 1.3, 0x8c4a2a);
    palms();
  } else { // "open": no wall, the building site beyond
    for (const sx of [-1, 1]) { box(s, [28, 2.2, 1.2], wall, [sx * 24, 1.1, W]); box(s, [28.4, 0.4, 1.5], cap, [sx * 24, 2.4, W]); flag(s, sx * 10.5, 0, W, sx < 0 ? 0xc0261c : 0x1f6f8b); }
    const stone = tm(blocks(0xdcc9a0, 6, 1, 3, 1));
    for (let i = 0; i < 7; i++) box(s, [30 - i * 3.6, 2, 8], stone, [-3, 1 + i * 2, -48]);
    add(s, new THREE.ConeGeometry(13, 13, 4), mat(0xb87c4c), [22, 6.5, -56], [0, Math.PI / 4, 0]);
    for (const x of [13, 16]) for (const z of [-41, -38]) cyl(s, 0.2, 0.2, 12, wood, [x, 6, z], [0, 0, 0], 8);
    for (const y of [4, 8, 12]) box(s, [3.6, 0.3, 3.4], wood, [14.5, y, -39.5]);
    for (const [x, z, h] of [[-20, -22, 12], [-26, -30, 15], [27, -26, 13], [17, -20, 10]] as const) palm(s, [x, 0, z], h, x);
  }
  for (const sx of [-1, 1]) box(s, [1.6, 8, 40], wall, [sx * 24, 4, 6]);
  for (const x of [-17, 17]) { column(s, x, 1); column(s, x, 11); }
  for (const [x, z] of [[-13, -4], [13.4, -3]] as const) jar(s, [x, 0, z], 1.3);
});

/** a half-built pyramid at sunset: stepped courses, a long ramp, scaffolding, sledges and loose blocks */
export const PYRAMID_TOP = 9.6;
sets.add("egPyramid", (s) => {
  ground(s, plaster("#e0ab68", 40, 40), 0);
  const stone = tm(blocks(0xe6d6b4, 6, 1, 3, 1)), stone2 = tm(blocks(0xc9b896, 5, 1, 3, 1));
  for (let i = 0; i < 6; i++) { const w = 26 - i * 3.4; box(s, [w, 1.6, w * 0.7], i % 2 ? stone : stone2, [0, 0.8 + i * 1.6, -9 - (26 - w) * 0.05]); }
  // ragged unfinished top: single blocks waiting to be laid
  for (const [x, z, y] of [[-3.6, -11, 10.2], [-2.2, -12.4, 10.2], [3.4, -11.6, 10.2], [3.6, -9.4, 10.2], [-3.5, -12.3, 11.4]] as const) box(s, [1.3, 1.2, 1.2], stone, [x, y, z], [0, x * 0.1, 0]);
  // ramp up the right face
  const a = Math.atan2(PYRAMID_TOP, 17), len = Math.hypot(PYRAMID_TOP, 17);
  box(s, [len, 0.5, 3], tm(plaster("#b9824a", 8, 1)), [12, PYRAMID_TOP / 2 - 0.25, -7.5], [0, 0, -a]);
  for (let i = 1; i < 6; i++) box(s, [0.6, i * 1.6, 2.6], stone2, [20.5 - i * 2.8, i * 0.8 - 0.3, -7.5]);
  const wood = mat(0x8a5c30);
  for (const x of [-12, -9.5, -7]) { for (const z of [-0.6, 1]) cyl(s, 0.13, 0.13, 9, wood, [x, 4.5, z], [0, 0, 0], 8); }
  for (const y of [3, 6, 8.8]) { box(s, [6, 0.2, 2.2], wood, [-9.5, y, 0.2]); box(s, [6.6, 0.12, 0.12], wood, [-9.5, y - 1.4, 1.05], [0, 0, 0.45]); }
  for (const [x, z, k] of [[-13, 5, 1.6], [-10.6, 7.5, 1.1], [13, 7, 1.7], [15, 4, 1.2], [9.5, 10, 0.9]] as const) { box(s, [k * 1.4, k, k], stone, [x, k / 2, z], [0, x * 0.2, 0]); box(s, [k * 1.8, 0.2, k * 1.3], wood, [x, 0.1, z], [0, x * 0.2, 0]); }
  for (const [x, z, h] of [[-22, -14, 11], [-25, -6, 9], [24, -18, 12]] as const) palm(s, [x, 0, z], h, x);
  for (const [x, z, k] of [[-38, -60, 16], [34, -75, 22]] as const) add(s, new THREE.ConeGeometry(k, k * 0.85, 4), mat(0xb87c4c), [x, k * 0.42, z], [0, Math.PI / 4, 0]);
  const sun = add(s, new THREE.CircleGeometry(6, 48), new THREE.MeshBasicMaterial({ color: 0xffe0a0, fog: false }), [-17, 12, -90]); sun.castShadow = false;
});

/** the Nile bank at night: moon and its path on the water, stars, reeds, lilies, a reed boat, palms */
sets.add("egNile", (s) => {
  ground(s, plaster("#8a7a5a", 16, 6), 0, [80, 24], [0, 6]);
  const water = vfx.get("water")({ size: [200, 80], deep: "#10305c", light: "#1c4a80", line: "#8fc4ff", lineAmount: 0.6, foamAmount: 0.03, scale: 0.3 }, 5); water.object.position.set(0, 0.04, -46); s.add(water.object);
  const glow = (c: number, o = 1) => new THREE.MeshBasicMaterial({ color: c, fog: false, transparent: o < 1, opacity: o, depthWrite: o === 1 });
  add(s, new THREE.CircleGeometry(3.4, 48), glow(0xfdf6d8), [-7, 17, -70]); for (const [r, o] of [[4.4, 0.16], [6, 0.08]]) add(s, new THREE.CircleGeometry(r, 48), glow(0xbcd4ff, o), [-7, 17, -70.2 - r * 0.01]);
  for (let i = 0; i < 90; i++) add(s, new THREE.SphereGeometry(0.07 + hash01(i, 3) * 0.1, 6, 4), glow(0xffffff), [-45 + hash01(i, 1) * 90, 10 + hash01(i, 2) * 38, -74]);
  const shine = Array.from({ length: 26 }, (_, i) => add(s, new THREE.PlaneGeometry(0.8 + i * 0.12 + hash01(i, 7), 0.14), glow(0xfff3c8, 0.7), [-5.5 + i * 0.05 + (hash01(i, 9) - 0.5) * 1.6, 0.09, -45 + i * 1.3], [-Math.PI / 2, 0, 0]));
  const reed = mat(0x3f6a34), head = mat(0x8a5a28);
  for (let i = 0; i < 90; i++) {
    const side = i % 2 ? 1 : -1, x = side * (6 + hash01(i, 11) * 8), z = -7.5 + hash01(i, 13) * 6, h = 2 + hash01(i, 15) * 3.4;
    cyl(s, 0.04, 0.07, h, reed, [x, h / 2, z], [0, 0, (hash01(i, 17) - 0.5) * 0.3], 5); if (i % 3 === 0) cyl(s, 0.14, 0.14, 0.8, head, [x, h, z], [0, 0, 0], 8);
  }
  for (let i = 0; i < 12; i++) { const x = -10 + hash01(i, 21) * 20, z = -9 - hash01(i, 23) * 9; cyl(s, 0.7, 0.7, 0.06, mat(0x2f6a48), [x, 0.1, z]); if (i % 3 === 0) ball(s, 0.3, mat(0xf0c8d8), [x, 0.3, z], [1, 0.7, 1]); }
  const hull = mat(0xa8803c), boat = new THREE.Group(); boat.position.set(6, 0.5, -13); boat.rotation.y = 0.15; s.add(boat);
  add(boat, new THREE.TorusGeometry(4.2, 0.55, 10, 40, Math.PI * 0.62), hull, [0, 3.3, 0], [0, 0, Math.PI * 1.19]);
  box(boat, [4.6, 0.5, 1.6], hull, [0, -0.3, 0]); cyl(boat, 0.1, 0.1, 6, mat(0x6a4a2a), [0.6, 2.6, 0]); box(boat, [2.4, 2.6, 0.08], mat(0xcfc6a8), [1.9, 3.8, 0]);
  box(s, [130, 1.4, 4], mat(0x1d3428), [0, 0.5, -68]); for (let i = 0; i < 9; i++) palm(s, [-24 + i * 6, 1, -66], 7 + (i % 3) * 1.5, i);
  palm(s, [-12, 0, -4], 12, 2); palm(s, [13, 0, -5], 10, 4);
  for (const [x, z] of [[-9, 5], [10, 3]] as const) { jar(s, [x, 0, z], 1.1, 0x8a5636); ball(s, 0.7, mat(0x6a6a72), [x + 1.4, 0.2, z + 0.6], [1.3, 0.6, 1]); }
  const lamp = new THREE.PointLight(0xffa850, 60, 16, 1.6); lamp.position.set(-7, 3, 2); s.add(lamp); cyl(s, 0.12, 0.12, 2.4, mat(0x4a2e18), [-7.6, 1.2, 1]); ball(s, 0.32, glow(0xffb040), [-7.6, 2.6, 1]);
  return [water, { object: new THREE.Group(), update: (f: number) => shine.forEach((o, i) => { o.scale.x = 0.7 + 0.4 * Math.abs(Math.sin(f * 0.11 + i * 1.3)); }) }];
});

// ---- effects
/** a prop lying, standing or flying: { name, pos, rot?, scale?, from?, f0?, f1?, arc?, spin?, until? } (frames local to the shot) */
vfx.add("prop", (p) => {
  const o: THREE.Object3D = p.name === "hat" ? createChefHat(THREE) : PROPS[p.name](THREE), g = new THREE.Group(); g.add(o);
  o.rotation.set(...((p.rot ?? [0, 0, 0]) as V3)); o.scale.multiplyScalar(p.scale ?? 1);
  return { object: g, update: (f) => {
    const u = p.from ? Math.min(1, Math.max(0, (f - (p.f0 ?? 0)) / ((p.f1 ?? 30) - (p.f0 ?? 0)))) : 1;
    const a = (p.from ?? p.pos) as V3, b = p.pos as V3;
    o.position.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + (p.arc ?? 0) * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u);
    if (p.spin && u < 1) o.rotation.z = u * p.spin;
    g.visible = f >= (p.show ?? -999) && f < (p.until ?? 1e9);
  } };
});
/** an orange seasoning burst: { pos, f0, color? } */
vfx.add("burst", (p, seed) => {
  const g = new THREE.Group(), tex = canvasTex(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, "#fff"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
  const bits = Array.from({ length: 70 }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: p.color ?? (i % 3 ? "#ff8a00" : "#ffb020"), transparent: true, depthWrite: false }));
    g.add(s); const th = hash01(i, seed) * 6.28, up = hash01(i, seed + 1) - 0.3, v = 0.5 + hash01(i, seed + 2);
    return { s, d: [Math.cos(th) * v, up * v, Math.sin(th) * v * 0.6], k: i < 16 ? 2.4 : 0.55 };
  });
  return { object: g, update: (f) => {
    const t = f - (p.f0 ?? 0), u = 1 - Math.exp(-Math.max(0, t) / 9), pos = p.pos as V3;
    g.visible = t >= 0 && t < 60;
    for (const b of bits) { b.s.position.set(pos[0] + b.d[0] * u * 5 * Math.sqrt(p.size ?? 1), pos[1] + b.d[1] * u * 4 * Math.sqrt(p.size ?? 1) - t * t * 0.0008, pos[2] + b.d[2] * u * 4); b.s.scale.setScalar(b.k * (p.size ?? 1) * (0.5 + u)); b.s.material.opacity = Math.max(0, 0.85 - t / 65); }
  } };
});

/** a ring of spears aimed at someone's neck from all round: { pos: [x, neckY, z], count } */
vfx.add("spearRing", (p) => {
  const g = new THREE.Group(), [x, y, z] = p.pos as V3, n = (p.count as number) ?? 24, up = new THREE.Vector3(0, 1, 0);
  const list = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + 0.13, front = Math.max(0, Math.cos(a)); // the front ones come from below, under the chin
    const tip = new THREE.Vector3(x + Math.sin(a) * 1.35, y - front * 0.5 - (i % 2) * 0.25, z + Math.cos(a) * 1.35);
    const dir = new THREE.Vector3(-Math.sin(a), 0.32 + front * 0.4 - (i % 3) * 0.08, -Math.cos(a)).normalize();
    const o = PROPS.spear(THREE); o.quaternion.setFromUnitVectors(up, dir); g.add(o);
    return { o, dir, tip };
  });
  return { object: g, update: (f) => list.forEach((s, i) => { // thrust in over the first frames, then keep jabbing
    const inn = 1 - Math.min(1, f / 10), jab = 0.18 * Math.max(0, Math.sin(f * 0.35 + i * 1.9));
    s.o.position.copy(s.tip).addScaledVector(s.dir, -5.1 - inn * 2.5 - 0.25 + jab);
  }) };
});
