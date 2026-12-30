// «آخر حارس في القلعة»: castle places (sets) and story objects (vfx). Everything is a pure function of the local frame.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { sets } from "../sets";
import { vfx, type Vfx } from "../vfx";
import { looks } from "../looks";
import { rubbleMaterial } from "../tex/relief";
import { hash01 } from "../core/rng";
import { Avatar } from "../avatar/build";
import { legAt } from "./gait";
import { clips } from "../anim/clips";

type V = [number, number, number];
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
const back = (x: number) => { x = clamp(x); const c = 2.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

// ---------- shared pieces ----------
const mats = new Map<string, THREE.MeshStandardMaterial>();
const M = (color: string, rough = 0.85, emissive = 0) => {
  const k = color + rough + emissive;
  let m = mats.get(k);
  if (!m) mats.set(k, (m = new THREE.MeshStandardMaterial({ color, roughness: rough, emissive: color, emissiveIntensity: emissive })));
  return m;
};
const add = <T extends THREE.Object3D>(p: THREE.Object3D, o: T, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); p.add(o); return o; };
const B = (p: THREE.Object3D, w: number, h: number, d: number, c: string, x: number, y: number, z: number, emissive = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c, 0.85, emissive));
  m.castShadow = m.receiveShadow = true; return add(p, m, x, y, z);
};
const CYL = (p: THREE.Object3D, r0: number, r1: number, h: number, c: string, x: number, y: number, z: number, n = 14, emissive = 0) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, n), M(c, 0.85, emissive)); m.castShadow = m.receiveShadow = true; return add(p, m, x, y, z);
};
const beam = (p: THREE.Object3D, c: string, r = 0.07) => {          // a rope / chain between two points, re-aimed per frame
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 6), M(c)); p.add(m);
  return (a: THREE.Vector3, b: THREE.Vector3) => {
    const d = b.clone().sub(a); m.scale.set(1, d.length(), 1); m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  };
};
const stone = (seed: number, light: string, dark: string, mortar: string, rx: number, ry: number) => rubbleMaterial({
  seed, size: 512, light, dark, mortar, repeat: [rx, ry], strength: 2, cavity: 0.25, roughness: 0.85, variation: 0.8,
  courses: { rows: 8, width: [1, 2.2], rowVar: 0.12, joint: 0.06, round: 0.08, wobble: 0.04 } }).material;
const slab = (p: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.castShadow = o.receiveShadow = true; return add(p, o, x, y, z);
};
const ground = (p: THREE.Object3D, color: string, y: number, seed: number) => {
  const g = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), M(color, 1)); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; add(p, g, 0, y, 0);
  const n = 220, peb = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.35, 0.8), M(new THREE.Color(color).multiplyScalar(0.72).getStyle()), n), d = new THREE.Object3D();
  for (let i = 0; i < n; i++) { d.position.set((hash01(i, seed) - 0.5) * 90, y + 0.08, 14 - hash01(i + 999, seed) * 110); d.rotation.y = hash01(i + 5, seed) * 6; d.scale.setScalar(0.25 + hash01(i + 77, seed) * 0.8); d.updateMatrix(); peb.setMatrixAt(i, d.matrix); }
  peb.receiveShadow = true; p.add(peb);
};
const flame = (p: THREE.Object3D, x: number, y: number, z: number, s = 1, light = 14) => {
  const g = add(p, new THREE.Group(), x, y, z);
  const cubes = [["#ff5a1f", 0.55], ["#ff9a1f", 0.4], ["#ffd84a", 0.25]].map(([c, w], i) => B(g, +w * s, +w * s * 1.5, +w * s, c as string, 0, i * 0.3 * s, i * 0.05, 1.6));
  const l = light ? add(g, new THREE.PointLight("#ff8a30", light * s, 18 * s, 1.6), 0, 0.8, 0.6) : null;
  return (f: number) => { cubes.forEach((c, i) => { c.rotation.y = f * (0.15 + i * 0.07) + x; c.scale.y = 1 + 0.35 * Math.sin(f * (0.5 + i * 0.2) + x * 3 + i); }); if (l) l.intensity = light * s * (1 + 0.18 * Math.sin(f * 0.9 + x)); };
};
const banner = (p: THREE.Object3D, x: number, y: number, z: number, c = "#1668ff") => {
  B(p, 0.2, 7, 0.2, "#5a3d28", x, y, z);
  const flag = B(p, 2.2, 1.6, 0.1, c, x + 1.2, y + 2.6, z); B(p, 0.6, 0.6, 0.14, "#f4d44a", x + 1.1, y + 2.6, z).rotation.z = Math.PI / 4;
  return (f: number) => { flag.rotation.y = 0.25 * Math.sin(f * 0.16 + x); };
};
/** a fixed pale rim light from behind, so the black head separates from any backdrop */
const rim = (s: THREE.Scene, color = "#bcd6ff", k = 1.1) => { const l = new THREE.DirectionalLight(color, k); l.position.set(-8, 10, -12); s.add(l); };
const fx = (update: (f: number) => void, object: THREE.Object3D = new THREE.Group()): Vfx => ({ object, update });
const set = (name: string, build: (s: THREE.Scene, p: any, seed: number) => ((f: number) => void)[]) =>
  sets.add(name, (s, p, seed) => { const ups = build(s, p, seed); rim(s); return [fx((f) => ups.forEach((u) => u(f)))]; });

/** crenellated wall running along x at depth z, top of the walkway at y = 0 */
const parapet = (s: THREE.Object3D, z: number, seed: number, w = 60) => {
  const m = stone(seed, "#c9a98a", "#8d6f5c", "#4a382f", w / 8, 0.3);
  slab(s, w, 1.3, 1.4, m, 0, 0.65, z);
  for (let x = -w / 2; x <= w / 2; x += 3.2) slab(s, 1.7, 1.2, 1.4, stone(seed + 1, "#cfae8c", "#95765f", "#4a382f", 0.3, 0.3), x, 1.9, z);
};
const tower = (s: THREE.Object3D, x: number, z: number, h: number, y0: number, seed: number) => {
  const g = add(s, new THREE.Group(), x, y0, z);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.3, h, 16), stone(seed, "#bd9d80", "#84685a", "#463630", 2, h / 10)); body.castShadow = body.receiveShadow = true; add(g, body, 0, h / 2, 0);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; B(g, 1.1, 1.1, 0.8, "#b6957a", Math.sin(a) * 3.1, h + 0.5, Math.cos(a) * 3.1).rotation.y = a; }
  CYL(g, 0, 3.6, 4, "#8e2f2a", 0, h + 3, 0, 16);
  for (let i = 0; i < 3; i++) B(g, 0.6, 1.2, 0.3, "#ffca5a", 0, h * 0.3 + i * h * 0.22, 3.2, 0.8);
  return g;
};
const mountains = (s: THREE.Object3D, y: number, c: string, seed: number) => {
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(18 + hash01(i, seed) * 16, 16 + hash01(i + 40, seed) * 22, 4), M(c, 1)); add(s, m, -150 + i * 20, y + 6, -175 - hash01(i + 80, seed) * 30); }
};

// ---------- places ----------
set("ak_wall", (s, p, seed) => {
  const floor = stone(seed, "#a58a74", "#75604f", "#3f322a", 6, 5); slab(s, 60, 14, 36, floor, 0, -7, 13);
  ground(s, "#c28a55", -14, seed); parapet(s, -5, seed);
  tower(s, -15, -8, 19, -14, seed + 3); tower(s, 15, -8, 19, -14, seed + 4); mountains(s, -14, "#8a5f7a", seed);
  const b1 = banner(s, -7.4, 3.4, -5), b2 = banner(s, 6.2, 3.4, -5);
  B(s, 1.4, 1.4, 1.4, "#8a5a32", -5.6, 0.7, -1); B(s, 1.1, 1.1, 1.1, "#7a4e2c", -5.2, 1.95, -1); CYL(s, 0.6, 0.6, 1.5, "#6b4326", 5.8, 0.75, -2);
  const t = flame(s, 5.8, 1.7, -2, 0.8, p.night ? 16 : 6);
  return [b1, b2, t];
});
set("ak_yard", (s, _p, seed) => {
  ground(s, "#b49476", 0, seed);
  const m = stone(seed, "#c3a284", "#8a6c58", "#463630", 5, 1.8);
  slab(s, 60, 13, 2, m, 0, 6.5, -16); for (let x = -28; x <= 28; x += 3.2) B(s, 1.7, 1.3, 2, "#bd9b7d", x, 13.6, -16);
  B(s, 6, 8, 0.4, "#3b2517", 0, 4, -14.8); for (let x = -2.4; x <= 2.4; x += 1.2) B(s, 0.18, 8, 0.2, "#22150d", x, 4, -14.5);
  tower(s, -13, -15, 16, 0, seed + 1); tower(s, 13, -15, 16, 0, seed + 2);
  const b = [banner(s, -5.5, 6, -14.6), banner(s, 4.2, 6, -14.6)];
  for (const [x, z] of [[-7, -6], [7.2, -8], [6.4, -3]]) { CYL(s, 0.7, 0.7, 1.7, "#7a4e2c", x, 0.85, z); CYL(s, 0.74, 0.74, 0.2, "#3a2a1c", x, 1.3, z); }
  B(s, 3, 0.3, 2, "#6b4326", -6.4, 1.2, -10); for (const x of [-7.6, -5.2]) { const w = CYL(s, 1.1, 1.1, 0.3, "#3f2a1a", x, 1.1, -8.9, 10); w.rotation.x = Math.PI / 2; }
  return b;
});
set("ak_armory", (s, _p, seed) => {
  ground(s, "#6e5544", 0, seed);
  const m = stone(seed, "#8d7260", "#5a463a", "#2c211b", 4, 2);
  slab(s, 40, 22, 1, m, 0, 11, -13); slab(s, 1, 22, 30, m, -10, 11, 0); slab(s, 1, 22, 30, m, 10, 11, 0);
  for (const y of [5, 9]) { B(s, 13, 0.4, 1, "#4a3020", 0, y, -12.3); for (let i = -5; i <= 5; i += 2) { const sh = CYL(s, 0.95, 0.95, 0.25, i % 4 ? "#8c97a8" : "#1668ff", i * 1.15, y + 1.3, -12.2, 10); sh.rotation.x = Math.PI / 2; B(s, 0.5, 0.5, 0.2, "#e8b040", i * 1.15, y + 1.3, -12); } }
  for (let i = 0; i < 9; i++) { const x = -8.6 + (i % 3) * 0.7; CYL(s, 0.09, 0.09, 8, "#6a4a32", x, 4, -10 + i * 0.5, 6); CYL(s, 0, 0.28, 0.9, "#b9c2d0", x, 8.4, -10 + i * 0.5, 6); }
  for (const [x, y, z] of [[6.8, 0.8, -8], [8.2, 0.8, -6], [7.4, 2.4, -7.4], [-6.8, 0.8, -3], [7.6, 0.8, -1]]) { B(s, 2, 1.6, 1.6, "#e0b64a", x, y, z); B(s, 2.04, 0.18, 1.64, "#8a6a22", x, y, z); }
  return [flame(s, -6.5, 8, -12, 0.9), flame(s, 6.5, 8, -12, 0.9)];
});
set("ak_tower", (s, p, seed) => {
  const top = new THREE.Mesh(new THREE.CylinderGeometry(9, 9.6, 30, 24), stone(seed, "#a88c74", "#735d4e", "#3f322a", 6, 3)); add(s, top, 0, -15, 0); top.receiveShadow = true;
  for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; if (Math.cos(a) > 0.55) continue; B(s, 1.6, 1.8, 0.9, "#c2a084", Math.sin(a) * 8.6, 0.9, Math.cos(a) * 8.6).rotation.y = a; }
  ground(s, "#c28a55", -30, seed); mountains(s, -30, "#8a5f7a", seed);
  const far = [tower(s, -14, -34, 30, -30, seed + 1), tower(s, 9, -55, 34, -30, seed + 2), tower(s, 22, -30, 24, -30, seed + 3)];
  for (const t of far) flame(t as THREE.Object3D, 0, 36, 4, 1.6, 0)(0);
  slab(s, 12, 8, 3, stone(seed + 9, "#b6957a", "#7d6353", "#463630", 1.5, 1), -20, -10, -40);
  return [banner(s, -6.4, 3, -5.4), banner(s, 5, 3, -5.8, p.flag ?? "#1668ff")];
});
set("ak_tunnel", (s, p, seed) => {
  ground(s, "#4a3526", 0, seed);
  const n = 260, rock = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), M("#6a4d38", 1), n), d = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    const z = 16 - (i % 26) * 3, a = -0.25 + ((i / 26) | 0) / 9 * (Math.PI + 0.5);
    d.position.set(Math.cos(a) * (7.6 + hash01(i, seed)), Math.sin(a) * (10 + hash01(i + 3, seed)), z); d.rotation.set(hash01(i, seed + 1), hash01(i, seed + 2), hash01(i, seed + 3)); d.scale.setScalar(2.2 + hash01(i + 9, seed) * 1.6); d.updateMatrix(); rock.setMatrixAt(i, d.matrix);
  }
  rock.receiveShadow = true; s.add(rock); B(s, 40, 30, 1, p.exit ? "#cfe4ff" : "#120b07", 0, 6, -64, p.exit ? 1 : 0);
  for (let z = -4; z > -56; z -= 10) { B(s, 0.8, 9, 0.8, "#7a5434", -5.8, 4.5, z); B(s, 0.8, 9, 0.8, "#7a5434", 5.8, 4.5, z); B(s, 13, 0.9, 0.9, "#6a4830", 0, 9.2, z); }
  add(s, new THREE.HemisphereLight("#ffd0a0", "#6a4a38", 0.9));
  return [flame(s, -5.2, 6, -4, 0.8, 34), flame(s, 5.2, 6, -14, 0.8, 34), flame(s, -5.2, 6, -34, 0.8, 34)];
});
set("ak_camp", (s, _p, seed) => {
  ground(s, "#3d4660", 0, seed);
  for (const [x, z, k] of [[-10, -16, 1], [9, -20, 1.2], [-6, -32, 1], [13, -36, 1], [3, -46, 1.3], [-15, -48, 1.1]]) {
    CYL(s, 0, 4.2 * k, 6 * k, "#8d7f9e", x, 3 * k, z, 6); B(s, 1.6 * k, 2.6 * k, 0.3, "#1b1526", x, 1.3 * k, z + 3.3 * k);
    CYL(s, 0.08, 0.08, 2, "#4a3526", x, 6.8 * k, z); B(s, 1.3, 0.8, 0.08, "#7b2230", x + 0.65, 7.4 * k, z);
  }
  for (const [x, z] of [[-4.6, -4], [6, -9]]) for (let i = 0; i < 6; i++) B(s, 1.3, 0.25, 0.25, "#2b2018", x, 0.15, z).rotation.y = i * 1.05;   // cold fire pits
  const moon = new THREE.Mesh(new THREE.SphereGeometry(7, 24, 16), new THREE.MeshBasicMaterial({ color: "#eef3ff", fog: false })); add(s, moon, 24, 34, -170);
  mountains(s, -2, "#262c4a", seed);
  return [];
});
set("ak_gate", (s, p, seed) => {
  ground(s, "#b49476", 0, seed);
  const m = stone(seed, "#c3a284", "#8a6c58", "#463630", 2, 2);
  slab(s, 16, 16, 2, m, -11.5, 8, -12); slab(s, 16, 16, 2, m, 11.5, 8, -12); slab(s, 8, 5, 2, m, 0, 13.5, -12);
  for (let x = -18; x <= 18; x += 3.2) B(s, 1.7, 1.3, 2, "#bd9b7d", x, 16.6, -12);
  const doors = [-1, 1].map((sx) => { const h = add(s, new THREE.Group(), sx * 3.6, 0, -11); B(h, 3.6, 11, 0.6, "#6b4326", -sx * 1.8, 5.5, 0); for (const y of [2, 5.5, 9]) B(h, 3.6, 0.35, 0.75, "#3a2a1c", -sx * 1.8, y, 0); return h; });
  const bits = Array.from({ length: 34 }, (_, i) => B(s, 0.3 + hash01(i, seed), 0.25, 0.5, "#7a4e2c", 0, -5, 0));
  const glow = add(s, new THREE.PointLight("#ffb060", 0, 40, 1.4), 0, 6, -10);
  const sky = B(s, 30, 24, 0.5, "#ffb066", 0, 10, -22, 1);
  sky.castShadow = false;
  return [flame(s, -5.6, 6, -10.6), flame(s, 5.6, 6, -10.6), (f) => {
    const at = p.breakAt ?? 1e9, u = f - at;
    doors.forEach((d, i) => { const sx = i ? 1 : -1; d.rotation.y = sx * (u < 0 ? 0.012 * Math.sin(f * 1.7) * clamp((f - at + 30) / 10) : back(u / 9) * 1.45); });
    bits.forEach((b, i) => { if (u < 0) return void (b.position.y = -5); const t = u / 30; b.position.set((hash01(i, seed) - 0.5) * 7 * (1 + t * 2), Math.max(0.15, 2 + hash01(i + 1, seed) * 8 + (hash01(i + 2, seed) * 14 - 4) * t - 16 * t * t), -10 + hash01(i + 3, seed) * 14 * Math.min(t, 1.2)); b.rotation.set(t * 7 * hash01(i, 4), i, t * 5); });
    glow.intensity = u < 0 ? 0 : 60 * Math.max(0.25, 1 - u / 40);
  }];
});
set("ak_field", (s, p, seed) => {
  ground(s, p.dark ? "#8f6a4a" : "#c99a62", 0, seed); mountains(s, -2, p.dark ? "#4a3355" : "#93677f", seed);
  for (let i = 0; i < 14; i++) { const x = (hash01(i, seed + 2) - 0.5) * 36, z = -4 - hash01(i, seed + 3) * 50; CYL(s, 0.08, 0.08, 4, "#5a3d28", x, 1.5, z, 6).rotation.z = (hash01(i, 8) - 0.5) * 0.8; }
  const ups: ((f: number) => void)[] = [];
  for (const [x, z] of [[-13, -30], [14, -44]]) ups.push(flame(s, x, 0.6, z, 2, 0));
  if (p.castle) { const m = stone(seed, "#c3a284", "#8a6c58", "#463630", 4, 1.5); slab(s, 40, 10, 3, m, 0, 5, -40); tower(s, -17, -40, 14, 0, seed); tower(s, 17, -40, 14, 0, seed + 1); }
  return ups;
});
set("ak_tent", (s, _p, seed) => {
  ground(s, "#5c3c52", 0, seed);
  B(s, 8, 0.1, 9, "#8e2f2a", 0, 0.06, -2); B(s, 7, 0.12, 8, "#c9873a", 0, 0.08, -2);
  for (let i = 0; i < 17; i++) { const a = Math.PI * 0.55 + (i / 16) * Math.PI * 0.9; const q = B(s, 3.4, 26, 0.3, i % 2 ? "#b7584a" : "#e9c9a0", Math.sin(a) * 13, 11, 1 + Math.cos(a) * 13); q.rotation.y = a; q.rotation.order = "YXZ"; q.rotation.x = -0.12; }
  for (const x of [-5.6, 5.6]) { CYL(s, 0.2, 0.2, 14, "#6a4a32", x, 7, -7); }
  B(s, 12, 0.5, 0.5, "#6a4a32", 0, 10.4, -7);
  const wheels = [[-4.6, 7.6], [4.6, 8.2], [-2.8, 9.2], [3, 6.2]].map(([x, y], i) => { const g = add(s, new THREE.Group(), x, y, -7); for (let k = 0; k < 8; k++) B(g, 0.35, 0.45, 0.3, "#caa24a", Math.cos(k * 0.785) * 1.05, Math.sin(k * 0.785) * 1.05, 0).rotation.z = k * 0.785; const c = CYL(g, 1, 1, 0.3, "#a9853a", 0, 0, 0, 16); c.rotation.x = Math.PI / 2; return g; });
  return [flame(s, -6, 2.2, -5, 0.8, 26), flame(s, 6, 2.2, -5, 0.8, 26), (f) => wheels.forEach((w, i) => (w.rotation.z = f * 0.03 * (i % 2 ? -1 : 1)))];
});
set("ak_horizon", (s, _p, seed) => {
  ground(s, "#b9804f", 0, seed); mountains(s, -2, "#7d4f74", seed);
  const sun = new THREE.Mesh(new THREE.SphereGeometry(13, 24, 16), new THREE.MeshBasicMaterial({ color: "#ffd28a", fog: false })); add(s, sun, 6, 12, -190);
  parapet(s, 6, seed, 22);
  return [];
});

// ---------- characters as instanced armies ----------
const part = (w: number, h: number, d: number, color: string, x: number, y: number, z: number) => {
  const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z);
  const c = new THREE.Color(color), a = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < a.length; i += 3) a.set([c.r, c.g, c.b], i);
  g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g;
};
const armyGeo = (coat: string, trim: string) => ({
  leg: mergeGeometries([part(0.95, 2, 0.95, "#23262f", 0, -1, 0), part(1.0, 0.4, 1.1, trim, 0, -1.8, 0.05)]),
  body: mergeGeometries([part(2, 2, 1, coat, 0, 3, 0), part(0.95, 2, 0.95, coat, -1.5, 3, 0), part(0.95, 2, 0.95, coat, 1.5, 3, 0), part(2.04, 0.35, 1.04, trim, 0, 2.3, 0), part(1.5, 2.1, 0.25, trim, -1.45, 2.6, 0.7), part(0.45, 0.45, 0.1, "#e8d9a8", -1.45, 2.7, 0.86), part(0.18, 6, 0.18, "#4a3526", 1.75, 3.6, 0.5), part(0.45, 0.8, 0.2, "#cfd6e2", 1.75, 6.9, 0.5)]),
  head: mergeGeometries([part(1.15, 1.1, 1.05, "#2a2d36", 0, 4.55, 0), part(1.45, 0.75, 1.35, trim, 0, 5.15, 0), part(1.6, 0.22, 1.5, "#cfd6e2", 0, 4.78, 0), part(0.25, 0.55, 1.1, "#d8423a", 0, 5.7, 0), part(0.7, 0.14, 0.06, "#ff4a3a", 0, 4.45, 0.54)]),
});
const armyMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.25 });
/** a whole soldier for one-off uses (legs standing) */
const soldier = (coat = "#5b6480", trim = "#8b95b0") => {
  const geo = armyGeo(coat, trim), g = new THREE.Group();
  const body = new THREE.Mesh(geo.body!, armyMat), head = new THREE.Mesh(geo.head!, armyMat), legs = [-0.52, 0.52].map((x) => add(g, new THREE.Mesh(geo.leg!, armyMat), x, 2, 0));
  g.add(body, head); for (const m of [body, head, ...legs]) m.castShadow = true;
  return { g, body, head, legs };
};
/** identical soldiers in lockstep (that sameness is the story's clue) */
vfx.add("army", (p) => {
  const cols = p.cols ?? 9, rows = p.rows ?? 8, dx = p.dx ?? 4.6, dz = p.dz ?? 4.4, [ox, oy, oz] = (p.at ?? [0, 0, -30]) as V, n = cols * rows, k = p.scale ?? 1;
  const geo = armyGeo(p.coat ?? "#5b6480", p.trim ?? "#8b95b0"), g = new THREE.Group(), d = new THREE.Object3D(); d.rotation.order = "YXZ";
  const mk = (x: THREE.BufferGeometry) => { const m = new THREE.InstancedMesh(x, armyMat, n); m.frustumCulled = false; m.castShadow = !!p.shadow; g.add(m); return m; };
  const body = mk(geo.body!), head = mk(geo.head!), legs = [mk(geo.leg!), mk(geo.leg!)];
  const A = (25 * Math.PI) / 180, S = 4 * Math.sin(A) * k;   // step length in studs
  const face = THREE.MathUtils.degToRad(p.face ?? 0);
  return fx((f) => {
    const march = p.march ?? 0, leaving = p.leave !== undefined && f >= p.leave + 12;
    const away = p.leave !== undefined ? clamp((f - p.leave) / 12) : 0;
    // distance walked: advancing until `stopAt`, or retreating after having turned round
    const fwd = march * Math.max(0, Math.min(f, p.stopAt ?? 1e9) - (p.marchFrom ?? 0));
    const ret = leaving ? (p.retreat ?? 0.2) * (f - p.leave - 12) : 0, dist = leaving ? ret : fwd;
    const moving = leaving ? true : march > 0 && f > (p.marchFrom ?? 0) && f < (p.stopAt ?? 1e9);
    const ph = dist / S + 0.5, leg = [legAt(ph, 0, A), legAt(ph, 1, A)], st = leg[0].stance ? leg[0] : leg[1];
    const hipY = moving ? 2 * Math.cos(st.a) : 2;
    const yaw = p.turn ? (p.turn as number[][]).reduce((a, [t, v]) => a + (v - a) * smooth((f - t) / 5), 0) : 0;
    for (let i = 0; i < n; i++) {
      const c = i % cols, r = (i / cols) | 0, x = ox + (c - (cols - 1) / 2) * dx, z = oz - r * dz + fwd - ret, ry = face + away * Math.PI;
      d.scale.setScalar(k);
      d.position.set(x, oy + (hipY - 2) * k, z); d.rotation.set(0, ry, 0); d.updateMatrix(); body.setMatrixAt(i, d.matrix);
      d.rotation.y = ry + THREE.MathUtils.degToRad(yaw); d.updateMatrix(); head.setMatrixAt(i, d.matrix);
      legs.forEach((m, j) => {
        const sx = (j ? -0.52 : 0.52) * k;
        d.position.set(x + Math.cos(ry) * sx, oy + (hipY + (moving ? leg[j].up * 0.3 : 0)) * k, z - Math.sin(ry) * sx); d.rotation.set(moving ? -leg[j].a : 0, ry, 0); d.updateMatrix(); m.setMatrixAt(i, d.matrix);
      });
    }
    for (const m of [body, head, ...legs]) m.instanceMatrix.needsUpdate = true;
  }, g);
});

const helmet = (p: THREE.Object3D, s = 1, red = false) => {
  const g = add(p, new THREE.Group()), steel = new THREE.MeshStandardMaterial(red ? { color: "#e0141e", emissive: "#c00812", emissiveIntensity: 0.75, roughness: 0.18, metalness: 0.3 } : { color: "#c2ccdd", roughness: 0.3, metalness: 0.45 });
  const dome = add(g, new THREE.Mesh(new THREE.SphereGeometry(0.95, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), steel), 0, 0.1, 0); dome.castShadow = true;
  const inside = new THREE.Mesh(new THREE.SphereGeometry(0.9, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#07070c", side: THREE.BackSide })); add(g, inside, 0, 0.1, 0);
  add(g, new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.13, 10, 32), M("#e8b040", 0.4)), 0, 0.1, 0).rotation.x = Math.PI / 2;
  for (let i = 0; i < 5; i++) B(g, 0.26, 0.55 - Math.abs(i - 2) * 0.08, 0.3, "#d8423a", 0, 1.22 - Math.abs(i - 2) * 0.13, (i - 2) * 0.28);
  g.scale.setScalar(s); return g;
};
const scare = (p: THREE.Object3D) => {
  const g = add(p, new THREE.Group());
  B(g, 0.35, 2.6, 0.35, "#6a4a32", 0, 1.3, 0); B(g, 1.9, 2, 1, "#e0b64a", 0, 3, 0); const chest = B(g, 2.1, 1.3, 1.1, "#77829a", 0, 3.2, 0);
  for (const x of [-1.5, 1.5]) { B(g, 1.1, 0.55, 0.55, "#e0b64a", x, 3.7, 0); B(g, 0.35, 0.8, 0.6, "#c99a2e", x * 1.4, 3.7, 0); }
  B(g, 1.15, 1.1, 1.05, "#e8c568", 0, 4.6, 0); for (const x of [-0.25, 0.25]) B(g, 0.18, 0.18, 0.05, "#3a2a1c", x, 4.65, 0.54); B(g, 0.6, 0.1, 0.05, "#3a2a1c", 0, 4.3, 0.54);
  const h = helmet(g, 0.85); h.position.set(0, 5.05, 0);
  return { g, h, chest };
};
/** a row of straw soldiers; armour can fly on, ropes run to `hand`, they jerk on `pulls`, one helmet can be blown off */
vfx.add("scarecrows", (p) => {
  const root = new THREE.Group(), list = (p.list as V[]).map((v) => { const s = scare(root); s.g.position.set(...v); if (p.scale) s.g.scale.setScalar(p.scale); return { ...s, v }; });
  const ropes = p.hand ? list.map(() => beam(root, "#f6e3b0", 0.09)) : [];
  const hand = new THREE.Vector3(...((p.hand ?? [0, 4, 0]) as V));
  return fx((f) => {
    list.forEach((s, i) => {
      let y = 0; for (const t of (p.pulls ?? []) as number[]) { const u = f - t - (i % 2) * 3; if (u > 0 && u < 14) y += Math.sin((u / 14) * Math.PI) * 1.1; }
      s.g.position.y = s.v[1] + y; s.g.rotation.z = y * 0.12 * (i % 2 ? 1 : -1);
      if (p.armorAt !== undefined) {   // chest then helmet fly in
        const c = clamp((f - p.armorAt - i * 5) / 9), h = clamp((f - p.armorAt - 12 - i * 5) / 9);
        s.chest.visible = c > 0; s.chest.position.set(0, 3.2 + (1 - c) * 1.5, (1 - back(c)) * 5);
        s.h.visible = h > 0; s.h.position.set(0, 5.05 + (1 - smooth(h)) * 3.5, 0);
      }
      const tied = clamp((f - (p.ropeAt ?? -99) - i * 6) / 9);
      if (ropes[i]) ropes[i](hand, hand.clone().lerp(new THREE.Vector3(s.g.position.x, s.g.position.y + 3.7, s.g.position.z), Math.max(0.001, tied)));
    });
    if (p.blow) {
      const [i, at] = p.blow as number[], u = Math.max(0, f - at) / 30, h = list[i].h;
      h.position.set(u * 3.2, 5.05 + Math.max(-4.6 - list[i].v[1], u * 7 - u * u * 5), u * 3); h.rotation.set(-u * 5, 0, -u * 7);
    }
  }, root);
});
/** a giant empty helmet for the reveal */
vfx.add("bighelmet", (p) => {
  const root = new THREE.Group(), h = helmet(root, p.scale ?? 2, !!p.red);
  return fx((f) => {
    const u = Math.max(0, f - (p.at ?? 0)), a = (p.from as V), b = (p.to as V), dur = p.dur ?? 30, k = clamp(u / dur);
    h.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(k * Math.PI) * (p.arc ?? 4), a[2] + (b[2] - a[2]) * k);
    h.rotation.set(k * (p.spin ?? Math.PI * 2) + (p.tilt ?? 0), k * 2, 0);
  }, root);
});
/** a tall armoured guard with nothing under the helmet (the commander) */
vfx.add("commander", (p) => {
  const s = soldier("#6b2f3a", "#c9a14a"), g = s.g;
  const neck = B(g, 0.9, 0.2, 0.9, "#05060a", 0, 4.08, 0); B(g, 3.2, 3.6, 0.2, "#8e1f2a", 0, 2.5, -0.65);
  g.position.set(...((p.at ?? [0, 0, -4]) as V)); g.scale.setScalar(p.scale ?? 1.5);
  return fx((f) => {
    const u = Math.max(0, f - (p.hitAt ?? 1e9)) / 30;
    s.head.position.set(u * 2.4, Math.max(-3.9, u * 17 - u * u * 7), u * 2); s.head.rotation.set(-u * 3, u * 2, -u * 4); neck.visible = u > 0 || !!p.noHead; s.head.visible = !p.noHead;
  }, g);
});
vfx.add("fireball", (p, seed) => {
  const root = new THREE.Group(), ball = add(root, new THREE.Group()), r = p.r ?? 2.6;
  const orb = (k: number, c: string, o = 1) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(k, 1), new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, toneMapped: false, fog: false })); ball.add(m); return m; };
  const core = [orb(r, "#e5200c"), orb(r * 0.8, "#ff6a12"), orb(r * 0.55, "#ffc23a")]; core[1].position.z = r * 0.35; core[2].position.z = r * 0.7;
  const tail = Array.from({ length: 14 }, (_, i) => orb(r * (0.85 - i * 0.05), i % 2 ? "#ff3b10" : "#ff9a1a", 0.65 - i * 0.04));
  const l = add(root, new THREE.PointLight("#ff8a30", 0, 80, 1.3));
  const bits = Array.from({ length: 80 }, (_, i) => B(root, 0.22 + hash01(i, seed) * 0.45, 0.22 + hash01(i, seed) * 0.45, 0.35, ["#c3a284", "#ff7a1f", "#ffd84a", "#d0a080", "#ff5a20"][i % 5], 0, -50, 0, i % 5 === 1 || i % 5 === 2 ? 1.4 : 0));
  const from = new THREE.Vector3(...(p.from as V)), to = new THREE.Vector3(...(p.to as V)), hit = p.hit ?? 20;
  const at = (f: number) => from.clone().lerp(to, f / hit).add(new THREE.Vector3(0, Math.sin(clamp(f / hit) * Math.PI) * 4, 0));
  return fx((f) => {
    ball.visible = f < hit; const pos = at(f); core.forEach((c) => c.rotation.set(f * 0.3, f * 0.2, 0));
    ball.position.copy(pos); tail.forEach((t, i) => t.position.copy(at(f - (i + 1) * 0.8)).sub(pos));
    const u = (f - hit) / 30; l.position.copy(u < 0 ? pos : to); l.intensity = u < 0 ? 60 : Math.max(0, 320 * (1 - u * 1.6));
    bits.forEach((b, i) => { if (u < 0) return void (b.position.y = -50); const a = hash01(i, 1) * 6.28, v = 5 + hash01(i, 2) * 13; b.position.set(to.x + Math.cos(a) * v * u, Math.max(0.2, to.y + (hash01(i, 3) * 20 - 2) * u - 14 * u * u), to.z + Math.sin(a) * v * u * 0.6); b.rotation.set(u * 8 * hash01(i, 4), i + u * 5, 0); b.scale.setScalar(Math.max(0.2, 1 - u * 0.7)); });
  }, root);
});
vfx.add("drums", (p) => {
  const root = new THREE.Group(), ds = (p.list as V[]).map((v) => { const g = add(root, new THREE.Group(), ...v); CYL(g, 1.3, 1.1, 2, "#b8322c", 0, 1, 0); CYL(g, 1.34, 1.34, 0.2, "#f1dfc0", 0, 2.1, 0); for (const y of [0.3, 1.7]) CYL(g, 1.38, 1.38, 0.18, "#e8b040", 0, y, 0); const st = B(g, 0.2, 1.8, 0.2, "#f1dfc0", 0.9, 3, 0.4); return { g, st }; });
  const rings = ds.map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.08, 6, 32), new THREE.MeshBasicMaterial({ color: "#fff2c0", transparent: true })); r.rotation.x = -Math.PI / 2; root.add(r); return r; });
  return fx((f) => ds.forEach((d, i) => { const t = ((f + i * 5) % 10) / 10; d.st.rotation.z = -0.9 + Math.abs(t - 0.5) * 2.2; d.g.scale.y = 1 - (t < 0.2 ? 0.08 : 0); rings[i].position.set(d.g.position.x, d.g.position.y + 2.3, d.g.position.z); rings[i].scale.setScalar(1 + t * 1.6); (rings[i].material as THREE.MeshBasicMaterial).opacity = 1 - t; }), root);
});
vfx.add("catapults", (p) => {
  const root = new THREE.Group(), list = (p.list as V[]).map((v) => { const g = add(root, new THREE.Group(), ...v); B(g, 3.6, 0.6, 5, "#6b4326", 0, 1, 0); for (const x of [-2, 2]) for (const z of [-1.8, 1.8]) { const w = CYL(g, 0.9, 0.9, 0.4, "#3f2a1a", x, 0.9, z, 10); w.rotation.z = Math.PI / 2; } for (const x of [-1.3, 1.3]) B(g, 0.45, 3.4, 0.45, "#7a4e2c", x, 2.8, 0.2); const arm = add(g, new THREE.Group(), 0, 3.6, 0.2); B(arm, 0.5, 0.5, 6.4, "#8a5a32", 0, 0, -1); B(arm, 1.4, 0.8, 1.4, "#4a4048", 0, 0.5, -4); return { g, arm }; });
  return fx((f) => list.forEach((c, i) => { const u = f - (p.spinAt ?? 0) - i * 6; c.g.rotation.y = (p.face ?? 0) + smooth(u / 24) * (p.turnBy ?? 0); c.arm.rotation.x = 0.35 * smooth(u / 24); if (p.roll) c.g.position.z = (p.list[i][2] as number) + Math.max(0, u) * p.roll; }), root);
});
vfx.add("ladders", (p) => {
  const root = new THREE.Group(), list = (p.list as number[]).map((x) => {
    const g = add(root, new THREE.Group(), x, -12, -11);
    for (const sx of [-1, 1]) B(g, 0.42, 19, 0.42, "#f0b660", sx, 9.5, 0, 0.18); for (let y = 1; y < 19; y += 1.3) B(g, 2.1, 0.3, 0.3, "#ffd089", 0, y, 0, 0.18);
    const s = soldier(); add(g, s.g, 0, 12, 0.7).scale.setScalar(0.8); return { g, s };
  });
  return fx((f) => list.forEach((l, i) => {
    const up = back(clamp((f - (p.rise ?? 0) - i * 5) / 24)), fall = smooth((f - (p.kicks?.[i] ?? 1e9)) / 34);
    l.g.visible = f >= (p.rise ?? 0) + i * 5;
    l.g.rotation.x = -1.1 + 1.39 * up - fall * fall * 1.75;   // 0.29 rad = resting against the wall
    l.g.rotation.z = fall * 0.75 * (i % 2 ? -1 : 1);
    l.s.g.position.y = 9 + clamp((f - (p.rise ?? 0) - 24) / 90) * 4 - fall * 3; l.s.g.rotation.z = fall * 2.5 * (i % 2 ? 1 : -1); l.s.g.position.z = 0.7 - fall * 4;
  }), root);
});
vfx.add("horse", (p, seed) => {
  const root = new THREE.Group(), h = add(root, new THREE.Group()); h.scale.setScalar(p.scale ?? 1.2);
  B(h, 1.7, 1.6, 4, "#8a5530", 0, 2.9, 0); const neck = B(h, 1, 2.2, 1.1, "#8a5530", 0, 4.2, 1.8); neck.rotation.x = 0.45;
  B(h, 1.05, 1.1, 1.9, "#96603a", 0, 5.2, 2.8); for (const x of [-0.3, 0.3]) { B(h, 0.25, 0.55, 0.25, "#5a3418", x, 5.95, 2.2); B(h, 0.08, 0.2, 0.2, "#111", x * 1.8, 5.4, 3); }
  B(h, 0.35, 2.3, 0.9, "#2e1a0e", 0, 4.6, 1.25).rotation.x = 0.45; const tail = B(h, 0.5, 2, 0.5, "#2e1a0e", 0, 2.6, -2.3); B(h, 1.8, 0.3, 1.6, "#1668ff", 0, 3.8, -0.1);
  const legs = [[-0.55, 1.5], [0.55, 1.5], [-0.55, -1.5], [0.55, -1.5]].map(([x, z]) => { const g = add(h, new THREE.Group(), x, 2.3, z); B(g, 0.5, 2.2, 0.55, "#7a4a28", 0, -1.1, 0); B(g, 0.6, 0.4, 0.65, "#1d120a", 0, -2.1, 0); return g; });
  const av = p.def ? new Avatar(p.def, p.face ?? "angryTalk") : null; if (av) { av.handAnchor("R").add(sword()); h.add(av.root); }
  const dust = Array.from({ length: 24 }, (_, i) => B(root, 0.8, 0.8, 0.8, "#d8b48a", 0, -9, 0));
  const path = p.path as [number, number, number][];          // [frame, x, z]
  const at = (f: number) => {
    let dist = 0, x = path[0][1], z = path[0][2], head = p.yaw ?? 0, moving = false;
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1], b = path[i], len = Math.hypot(b[1] - a[1], b[2] - a[2]), u = clamp((f - a[0]) / (b[0] - a[0]));
      if (len > 0.01 && u > 0) head = Math.atan2(b[1] - a[1], b[2] - a[2]);
      x = a[1] + (b[1] - a[1]) * u; z = a[2] + (b[2] - a[2]) * u; dist += len * u; moving = len > 0.01 && u > 0 && u < 1;
      if (u < 1) break;
    }
    return { x, z, dist, head, moving };
  };
  const A = (30 * Math.PI) / 180, k = p.scale ?? 1.2, S = 2 * 2.3 * Math.sin(A) * k;
  const fixed = h.children.filter((c) => !legs.includes(c as THREE.Group) && c !== av?.root).map((c) => [c, c.position.y] as const);
  return fx((f) => {
    const { x, z, dist, head, moving } = at(f), ph = dist / S + 0.5, bob = moving ? Math.abs(Math.sin(ph * Math.PI)) * 0.25 : 0, hipY = 2.3 * Math.cos(A) + bob, up = moving ? hipY : 2.3;
    h.position.set(x, 0, z); h.rotation.y = head;
    legs.forEach((l, i) => {
      const g = legAt(ph + [0, 0.25, 1, 1.25][i], 0, A);
      l.rotation.x = moving ? -g.a : 0;
      l.position.y = up + (moving ? g.up * 0.55 : 0);
      l.scale.y = !moving ? 1 : g.stance ? hipY / (2.3 * Math.cos(g.a)) : 0.92;
    });
    for (const [c, y] of fixed) c.position.y = y + up - 2.3;
    tail.rotation.x = -0.7 + (moving ? Math.sin(ph * Math.PI) * 0.3 : 0);
    if (av) {
      // beside the horse, then a vault into the saddle
      const u = p.mountAt === undefined ? 1 : clamp((f - p.mountAt) / 16), ride = u >= 1;
      av.root.position.set((1 - u) * 2.6, (up - 0.4) * smooth(u) + Math.sin(u * Math.PI) * 2.6, -0.2);
      av.setPose(ride ? { "L.hipPitch": 70, "R.hipPitch": 70, "R.shoulderPitch": moving ? 140 + Math.sin(ph * Math.PI) * 25 : 60, "L.shoulderPitch": 55, torsoPitch: 8 } : u > 0 ? { "L.shoulderPitch": 130, "R.shoulderPitch": 130, "R.hipPitch": 60 * u } : {});
      av.setExpression(p.face ?? "angryTalk", moving ? { mouth: ((f / 4) | 0) % 2 ? "bigD" : "o" } : undefined);
    }
    dust.forEach((d, i) => { const age = (f + i * 2) % 24, q = at(f - age); d.position.set(q.x + (hash01(i, 2) - 0.5) * 3, 0.4 + age * 0.09, q.z - 1.5); d.scale.setScalar(Math.max(0.05, 1 - age / 24)); d.visible = q.moving && f > age; });
  }, root);
});
/** falling rocks (tunnel roof) or a collapsing tower */
vfx.add("rubble", (p, seed) => {
  const root = new THREE.Group(), n = p.n ?? 60;
  const bits = Array.from({ length: n }, (_, i) => B(root, 0.6 + hash01(i, seed) * 1.4, 0.6 + hash01(i + 1, seed), 0.8 + hash01(i + 2, seed), p.color ?? "#8a6c58", 0, 40, 0));
  const [x0, y0, z0] = p.at as V, [w, d] = (p.spread ?? [8, 20]) as number[];
  return fx((f) => bits.forEach((b, i) => { const u = (f - (p.from ?? 0) - hash01(i, seed + 5) * (p.over ?? 40)) / 30, y = y0 - 18 * Math.max(0, u) ** 2; b.visible = u > 0; b.position.set(x0 + (hash01(i, seed + 6) - 0.5) * w, Math.max(0.3, y), z0 - hash01(i, seed + 7) * d); b.rotation.set(Math.min(u, 1) * 6 * hash01(i, 3), i, Math.min(u, 1) * 4); }), root);
});
vfx.add("falltower", (p, seed) => {
  const root = new THREE.Group(), [x, , z] = p.at as V, g = add(root, new THREE.Group(), x, 0, z); tower(g, 0, 0, 14, 0, 5);
  return fx((f) => { const u = smooth((f - p.from) / 45); g.rotation.z = (p.dir ?? 1) * u * u * 1.45; g.position.y = -u * 3; }, root);
});
/** puffs: dust on the horizon, wind streaks, sparks */
vfx.add("puffs", (p, seed) => {
  const root = new THREE.Group(), n = p.n ?? 40, [x0, y0, z0] = p.at as V, [w, h] = (p.size ?? [30, 5]) as number[];
  const m = new THREE.MeshBasicMaterial({ color: p.color ?? "#e8c49a", transparent: true, opacity: p.opacity ?? 0.6, depthWrite: false });
  const bits = Array.from({ length: n }, (_, i) => { const q = new THREE.Mesh(p.streak ? new THREE.BoxGeometry(3, 0.09, 0.09) : new THREE.IcosahedronGeometry(1, 0), m); root.add(q); return q; });
  return fx((f) => bits.forEach((b, i) => {
    const g = smooth((f - (p.from ?? -30)) / 25);
    if (p.streak) b.position.set(x0 + (((hash01(i, seed) * w + f * 1.4) % w) - w / 2), y0 + hash01(i + 9, seed) * h, z0 + hash01(i + 5, seed) * 4);
    else { b.position.set(x0 + (hash01(i, seed) - 0.5) * w, y0 + hash01(i + 9, seed) * h * g + Math.sin(f * 0.05 + i) * 0.5, z0 - hash01(i + 5, seed) * 8 + f * (p.drift ?? 0)); b.scale.setScalar(Math.max(0.001, g * (1 + hash01(i + 3, seed) * (p.r ?? 3)))); b.rotation.set(f * 0.01 + i, f * 0.013, 0); }
    b.visible = f >= (p.from ?? -30);
  }), root);
});
/** straight ropes from a hand to points (the boy's strings, the pulling ropes) */
vfx.add("ropes", (p) => {
  const root = new THREE.Group(), a = new THREE.Vector3(...(p.from as V)), list = (p.to as V[]).map((v) => ({ v, set: beam(root, p.color ?? "#e8d6a8", p.r ?? 0.05) }));
  return fx((f) => list.forEach(({ v, set }, i) => set(a.clone().add(new THREE.Vector3(Math.sin(f * 0.3 + i) * 0.1, Math.sin(f * 0.45 + i * 2) * (p.amp ?? 0.25), 0)), new THREE.Vector3(...v))), root);
});

// ---------- extra poses ----------
const K = (...k: [number, number, string?][]) => k.map(([f, v, ease]) => ({ f, v, ease }));
clips.add("blown", { tracks: { rootY: K([0, 0], [14, 0], [24, 6, "easeOutCubic"], [38, 0.4, "easeInCubic"], [40, 0]), torsoPitch: K([0, 0], [14, -4], [24, -40], [38, -20], [44, 8, "backOut"], [52, 0]), "L.shoulderPitch": K([0, 0], [22, 160, "backOut"], [44, 30]), "R.shoulderPitch": K([0, 0], [22, 140, "backOut"], [44, 30]), "L.hipPitch": K([0, 0], [24, 55], [40, 0]), "R.hipPitch": K([0, 0], [24, -30], [40, 0]) } });
clips.add("breathe", { loop: true, period: 48, tracks: { "L.shoulderRoll": K([0, 3], [24, 9, "sine"], [48, 3, "sine"]), "R.shoulderRoll": K([0, 3], [24, 9, "sine"], [48, 3, "sine"]), rootY: K([0, 0], [24, 0.06, "sine"], [48, 0, "sine"]) } });
clips.add("lookBack", { tracks: { headYaw: K([0, 0], [6, 0], [12, 70, "backOut"], [28, 70], [36, -65, "backOut"], [52, -65], [60, 0]), torsoPitch: K([0, 0], [8, -5]) } });
clips.add("work", { loop: true, period: 16, tracks: { torsoPitch: K([0, 24], [8, 12, "sine"], [16, 24, "sine"]), "L.shoulderPitch": K([0, 40], [8, 95, "sine"], [16, 40, "sine"]), "R.shoulderPitch": K([0, 95], [8, 40, "sine"], [16, 95, "sine"]) } });
clips.add("pull", { loop: true, period: 18, tracks: { torsoPitch: K([0, 14], [7, -16, "easeOutCubic"], [18, 14, "sine"]), "L.shoulderPitch": K([0, 120], [7, 55, "easeOutCubic"], [18, 120, "sine"]), "R.shoulderPitch": K([0, 120], [7, 55, "easeOutCubic"], [18, 120, "sine"]), rootY: K([0, 0], [7, -0.15], [18, 0, "sine"]) } });
clips.add("drum", { loop: true, period: 10, tracks: { "L.shoulderPitch": K([0, 125], [5, 45, "easeInCubic"], [10, 125, "easeOutCubic"]), "R.shoulderPitch": K([0, 45], [5, 125, "easeOutCubic"], [10, 45, "easeInCubic"]), headRoll: K([0, -10], [5, 10, "sine"], [10, -10, "sine"]) } });
clips.add("swing", { tracks: { "R.shoulderPitch": K([0, 0], [7, 190, "easeOutCubic"], [11, 40, "easeInCubic"], [14, 30, "backOut"]), torsoPitch: K([0, 0], [7, -14], [11, 26], [20, 8]), rootY: K([0, 0], [7, 0.9, "easeOutCubic"], [12, 0, "easeInCubic"]) } });
clips.add("kick", { loop: true, period: 24, tracks: { "R.hipPitch": K([0, 0], [6, -30], [10, 85, "easeOutCubic"], [16, 0], [24, 0]), torsoPitch: K([0, 0], [10, -14], [16, 0], [24, 0]), "L.shoulderPitch": K([0, 30], [10, -50], [24, 30]), "R.shoulderPitch": K([0, -30], [10, 60], [24, -30]) } });
clips.add("jump", { tracks: { rootY: K([0, 0], [5, -0.3], [12, 2.6, "easeOutCubic"], [20, 0, "easeInCubic"], [23, -0.2], [27, 0, "backOut"]) } });
clips.add("sneak", { loop: true, period: 26, tracks: { torsoPitch: K([0, 20]), headPitch: K([0, -15]), rootY: K([0, -0.1], [13, 0.05, "sine"], [26, -0.1, "sine"]), "L.hipPitch": K([0, 30], [13, -30, "sine"], [26, 30, "sine"]), "R.hipPitch": K([0, -30], [13, 30, "sine"], [26, -30, "sine"]), "L.shoulderPitch": K([0, 55]), "R.shoulderPitch": K([0, 55]) } });
clips.add("shake", { loop: true, period: 4, tracks: { headRoll: K([0, -3], [2, 3], [4, -3]), "L.shoulderPitch": K([0, 45]), "R.shoulderPitch": K([0, 48], [2, 44], [4, 48]) } });
clips.add("laughing", { loop: true, period: 9, tracks: { torsoPitch: K([0, -8], [4, 12, "sine"], [9, -8, "sine"]), "L.shoulderPitch": K([0, 25]), "R.shoulderPitch": K([0, 25]), rootY: K([0, 0], [4, 0.18], [9, 0]) } });
clips.add("nod", { tracks: { headPitch: K([0, 0], [6, 18, "easeOutCubic"], [12, -3], [18, 12], [24, 0]) } });
clips.add("shield", { tracks: { "L.shoulderPitch": K([0, 0], [4, 150, "snap"]), "R.shoulderPitch": K([0, 0], [4, 160, "snap"]), headPitch: K([0, 0], [5, 20]), torsoPitch: K([0, 0], [5, 14]) } });

// ---------- skies and light ----------
const sky = (top: string, horizon: string, cloud: string, cover: number) => ({ top, horizon, gradientHeight: 0.45, haze: horizon, hazeHeight: 0.03, cloudLight: cloud, cloudDark: horizon, cloudCover: cover, cloudScale: 1, cloudSeed: 3 });
const look = (name: string, s: ReturnType<typeof sky>, fog: string, density: number, hemi: [string, string, number], key: [string, number, V]) =>
  looks.add(name, { sky: s, fog: { color: fog, density }, lights: { hemi: { sky: hemi[0], ground: hemi[1], intensity: hemi[2] }, key: { color: key[0], intensity: key[1], from: key[2], shadow: true } }, post: null as never });
look("AK_BLUE", sky("#2f6fd0", "#bfe0f4", "#ffffff", 0.55), "#b8d4e8", 0.0038, ["#e4f0ff", "#70665a", 1.3], ["#ffffff", 1.9, [0.4, 0.85, 0.5]]);
look("AK_DAY", sky("#4f8fe8", "#ffd9ae", "#fff6ea", 0.35), "#f4cfae", 0.0038, ["#dfe9ff", "#8a6a58", 1.25], ["#fff0d8", 2.1, [-0.45, 0.85, 0.55]]);
look("AK_DARKDAY", sky("#3b3a72", "#e0885a", "#ffc49a", 0.5), "#b4716a", 0.005, ["#c8c4f0", "#6a4a48", 1.2], ["#ffb070", 2.2, [0.6, 0.6, 0.5]]);
look("AK_NIGHT", sky("#070c24", "#2a3a70", "#4a5a98", 0.25), "#1c2752", 0.006, ["#8ea6ff", "#2a2440", 1.25], ["#bcd0ff", 1.6, [0.4, 0.8, 0.5]]);
look("AK_IN", sky("#1a1210", "#2a1c16", "#2a1c16", 0), "#1f140e", 0.008, ["#ffd9b8", "#4a3428", 1.25], ["#ffd2a0", 1.4, [-0.3, 0.8, 0.7]]);
look("AK_DAWN", sky("#35427e", "#ffb27a", "#ffd0b0", 0.4), "#d89a86", 0.0042, ["#cfd4ff", "#70505a", 1.2], ["#ffc08a", 2.3, [0.5, 0.5, 0.7]]);
look("AK_GOLD", sky("#5c4a9a", "#ffb45e", "#ffe0b0", 0.45), "#eaa070", 0.004, ["#ffe6d0", "#805848", 1.25], ["#ffd090", 2.4, [-0.6, 0.55, 0.6]]);

// cover: a huge fireball flying at the hero, the enemy army small on the horizon
set("ak_cover", (s) => {
  const glow = (c: string, x: number, y: number, z: number, size: number) => {
    const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d")!, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, c); gr.addColorStop(0.45, c + "66"); gr.addColorStop(1, c + "00"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); sp.scale.setScalar(size); add(s, sp, x, y, z);
  };
  for (let i = 0; i < 90; i++) B(s, 0.09, 0.09, 0.09, "#ffffff", (hash01(i, 1) - 0.5) * 40, 6 + hash01(i, 2) * 24, -30, 1);
  ground(s, "#2b2250", -0.5, 4);
  glow("#1a6cff", -2.4, 4.6, 1, 9);
  const c = new THREE.Vector3(1.75, 4.5, 3.5), ball = (r: number, color: string, k: number, o = c, op = 1) => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), transparent: op < 1, opacity: op, fog: false, toneMapped: false })); add(s, m, o.x, o.y, o.z); return m;
  };
  glow("#ff2a10", c.x, c.y, c.z - 0.5, 6.4);
  // tail streaming away up and to the right, then the hot core facing the hero
  for (let i = 1; i <= 26; i++) { const t = i / 26, o = new THREE.Vector3(c.x + t * 2.6 + (hash01(i, 7) - 0.5) * 0.7, c.y + t * 0.75 + (hash01(i, 8) - 0.5) * 0.7, c.z - t * 1.5); ball(0.95 * (1 - t) + 0.12, i % 3 ? "#ff3b10" : "#ff9a1a", 1, o, 0.75 - t * 0.4).rotation.set(i, i * 2, 0); }
  ball(1.25, "#e5180c", 1); ball(1.0, "#ff5a12", 1, c.clone().add(new THREE.Vector3(-0.18, -0.06, 0.45))); ball(0.68, "#ffb41f", 1, c.clone().add(new THREE.Vector3(-0.32, -0.1, 0.8))); ball(0.34, "#fff3b0", 1, c.clone().add(new THREE.Vector3(-0.45, -0.14, 1.15)));
  for (let i = 0; i < 22; i++) B(s, 0.14, 0.14, 0.14, "#ffc23a", c.x - 0.6 + hash01(i, 3) * 4, c.y - 1.5 + hash01(i, 4) * 2.4, c.z + (hash01(i, 5) - 0.5) * 2, 1.8).rotation.set(i, i, i);
  add(s, new THREE.PointLight("#ff5a20", 24, 18, 1.5), c.x, c.y - 1.2, c.z + 0.6);
  add(s, new THREE.PointLight("#3a9bff", 40, 20, 1.5), -6, 7, 6);
  add(s, new THREE.PointLight("#ffffff", 8, 14, 1.5), -1, 1.5, 11);
  return [];
});
look("AK_COVER", sky("#070b2e", "#c4478a", "#e070a8", 0.3), "#5a2a6a", 0.004, ["#c8d4ff", "#3a2850", 1.3], ["#ffffff", 1.5, [0.2, 0.7, 0.9]]);
clips.add("cover", { tracks: { "R.shoulderPitch": [{ f: 0, v: 115 }], "R.shoulderRoll": [{ f: 0, v: 6 }], "L.shoulderRoll": [{ f: 0, v: 10 }], headYaw: [{ f: 0, v: 14 }], headRoll: [{ f: 0, v: -6 }] } });

// ---------- v2 story props ----------
export function sword() {
  const g = new THREE.Group();
  B(g, 0.2, 0.2, 0.8, "#4a2c18", 0, 0, 0); B(g, 1.1, 0.25, 0.25, "#e8b040", 0, 0, 0.45); B(g, 0.42, 0.14, 3.4, "#eef3ff", 0, 0, 2.2, 0.35); B(g, 0.22, 0.12, 0.5, "#eef3ff", 0, 0, 4.1, 0.35);
  return g;
}
/** swords that leave the hand at `at` and land on the ground */
vfx.add("dropped", (p) => {
  const root = new THREE.Group(), list = (p.list as { from: V; to: V }[]).map((q) => ({ ...q, g: add(root, sword()) }));
  return fx((f) => list.forEach(({ from, to, g }, i) => {
    const u = clamp((f - p.at - i * 3) / 18); g.visible = f >= p.at + i * 3;
    g.position.set(from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u * u + Math.sin(u * Math.PI) * 1.6, from[2] + (to[2] - from[2]) * u); g.rotation.set(u * 0.1, (i ? -1 : 1) * (0.6 + u * 5), 0);
  }), root);
});
/** shields, spears and helmets thrown down by an army that ran */
vfx.add("litter", (p, seed) => {
  const root = new THREE.Group(), [w, z0, z1] = p.area as number[];
  for (let i = 0; i < (p.n ?? 40); i++) {
    const x = (hash01(i, seed) - 0.5) * w, z = z0 + hash01(i, seed + 1) * (z1 - z0), a = hash01(i, seed + 2) * 6.28;
    if (i % 3 === 0) { CYL(root, 1, 1, 0.22, i % 2 ? "#1668ff" : "#8c97a8", x, 0.14, z, 10).rotation.z = 0.08; B(root, 0.45, 0.18, 0.45, "#e8b040", x, 0.3, z); }
    else if (i % 3 === 1) { B(root, 0.18, 0.18, 4.6, "#6a4a32", x, 0.12, z).rotation.y = a; B(root, 0.4, 0.16, 0.8, "#dfe5f0", x + Math.sin(a) * 2.6, 0.12, z + Math.cos(a) * 2.6).rotation.y = a; }
    else helmet(root, 0.8).position.set(x, 0.15, z);
  }
  return fx(() => {}, root);
});
/** headless machine soldiers: the chest flap swings open on turning gears */
vfx.add("machines", (p) => {
  const root = new THREE.Group(), list = (p.list as V[]).map((v) => {
    const s = soldier(); root.add(s.g); s.g.position.set(...v); s.head.visible = false;
    B(s.g, 1.5, 1.6, 0.06, "#05060a", 0, 3.05, 0.52);
    const gears = [[-0.36, 3.44, 0.3], [0.3, 2.92, 0.38], [-0.36, 2.5, 0.22]].map(([x, y, r]) => { const gr = add(s.g, new THREE.Group(), x, y, 0.62); CYL(gr, r, r, 0.14, "#d99a20", 0, 0, 0, 14, 0.08).rotation.x = Math.PI / 2; for (let i = 0; i < 8; i++) B(gr, 0.16, 0.2, 0.14, "#d99a20", Math.cos(i * 0.785) * r, Math.sin(i * 0.785) * r, 0, 0.08).rotation.z = i * 0.785; return gr; });
    const door = add(s.g, new THREE.Group(), -0.85, 3.05, 0.6); B(door, 1.6, 1.7, 0.14, "#5b6480", 0.8, 0, 0);
    CYL(s.g, 0.28, 0.28, 0.7, "#ffc83a", 0, 4.35, 0, 10, 0.45); for (let i = 0; i < 4; i++) B(s.g, 0.08, 0.9, 0.08, "#c96a3a", (i - 1.5) * 0.25, 4.7, 0).rotation.z = (i - 1.5) * 0.4;
    return { gears, door, g: s.g };
  });
  return fx((f) => list.forEach((m, i) => { m.door.rotation.y = -back(clamp((f - (p.openAt ?? 0) - i * 4) / 12)) * 2.1; m.gears.forEach((g, j) => (g.rotation.z = f * 0.12 * (j % 2 ? -1 : 1))); m.g.rotation.z = 0.02 * Math.sin(f * 0.4 + i); }), root);
});
/** soldiers with pickaxes at the rock face, who then run off to the left */
vfx.add("diggers", (p) => {
  const root = new THREE.Group(), list = (p.list as V[]).map((v) => {
    const s = soldier(); root.add(s.g); s.g.rotation.y = -Math.PI / 2; s.g.scale.setScalar(0.85);
    const arm = add(s.g, new THREE.Group(), 0, 3.8, 0.6); B(arm, 0.3, 0.3, 3, "#8a5a32", 0, 0, 1.4); B(arm, 0.4, 1.8, 0.4, "#cfd6e2", 0, 0, 2.9);
    const chips = Array.from({ length: 6 }, () => B(root, 0.35, 0.35, 0.35, "#b08660", 0, -9, 0));
    return { s, arm, v, chips };
  });
  return fx((f) => list.forEach(({ s, arm, v, chips }, i) => {
    const u = Math.max(0, f - (p.fleeAt ?? 1e9)), t = ((f + i * 6) % 16) / 16, d = u * (p.speed ?? 0.25);
    const A = 0.45, ph = d / (4 * Math.sin(A) * 0.85) + 0.5, l0 = legAt(ph, 0, A), l1 = legAt(ph, 1, A), st = l0.stance ? l0 : l1;
    s.g.position.set(v[0] - d, v[1] + (u ? (2 * Math.cos(st.a) - 2) * 0.85 : 0), v[2]); s.legs.forEach((l, j) => (l.rotation.x = u ? -(j ? l1 : l0).a : 0));
    arm.rotation.x = u ? -1.2 : t < 0.6 ? -1.5 * (t / 0.6) : -1.5 + 2.2 * ((t - 0.6) / 0.4);
    chips.forEach((c, k) => { const q = (f + i * 6) % 16; c.visible = !u && q < 9; c.position.set(v[0] - 2.8 + q * 0.12 * (k % 3), v[1] + 1.5 + q * 0.12 * (k - 2) - q * q * 0.02, v[2] + (k - 3) * 0.3); });
  }), root);
});
/** a hole in the ground that erupts at `at` */
vfx.add("hole", (p, seed) => {
  const root = new THREE.Group(), [x, y, z] = p.pos as V;
  const d = new THREE.Mesh(new THREE.CircleGeometry(2.3, 20), new THREE.MeshBasicMaterial({ color: "#0c0705" })); d.rotation.x = -Math.PI / 2; add(root, d, x, y + 0.06, z);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.28; B(root, 0.9, 0.5 + hash01(i, seed) * 0.6, 0.9, "#7a5a40", x + Math.cos(a) * 2.5, y + 0.3, z + Math.sin(a) * 2.5).rotation.y = a; }
  const bits = Array.from({ length: 70 }, (_, i) => B(root, 0.3 + hash01(i, seed) * 0.6, 0.3 + hash01(i, seed) * 0.6, 0.4, i % 2 ? "#8a6448" : "#5a3f2c", 0, -9, 0));
  return fx((f) => bits.forEach((b, i) => { const u = (f - p.at - hash01(i, seed + 2) * 6) / 30, a = hash01(i, 1) * 6.28, v = 2 + hash01(i, 2) * 8; b.visible = u > 0; b.position.set(x + Math.cos(a) * v * Math.min(u, 0.9), Math.max(y + 0.2, y + (6 + hash01(i, 3) * 12) * u - 15 * u * u), z + Math.sin(a) * v * Math.min(u, 0.9)); b.rotation.set(Math.min(u, 0.9) * 8, i, 0); }), root);
});
/** small stones hopping and cracks opening where someone digs below */
vfx.add("hop", (p, seed) => {
  const root = new THREE.Group(), bits = Array.from({ length: 18 }, (_, i) => B(root, 0.35, 0.25, 0.35, "#7a5a40", (hash01(i, seed) - 0.5) * 9, 0.15, (hash01(i, seed + 1) - 0.5) * 7));
  const cracks = [0.4, 1.5, -0.8, 2.6].map((a) => { const c = B(root, 0.16, 0.04, 5, "#2a1a10", 0, 0.05, 0.5); c.rotation.y = a; return c; });
  return fx((f) => { const on = f >= (p.from ?? 0); bits.forEach((b, i) => (b.position.y = 0.15 + (on ? Math.abs(Math.sin(f * 0.45 + i * 2)) * 0.9 * hash01(i, seed + 3) : 0))); cracks.forEach((c, i) => (c.scale.z = on ? clamp((f - p.from - i * 6) / 14) + 0.001 : 0.001)); }, root);
});
/** castle towers standing on the walkway */
vfx.add("towers", (p) => {
  const root = new THREE.Group(); for (const [x, z] of p.list as number[][]) tower(root, x, z, p.h ?? 9, 0, 11);
  return fx(() => {}, root);
});
/** the castle wall seen from the enemy's side, the walkway on top at y = 9 */
set("ak_rampart", (s, _p, seed) => {
  ground(s, "#c28a55", 0, seed); mountains(s, -2, "#8a5f7a", seed);
  slab(s, 60, 9, 7, stone(seed, "#c3a284", "#8a6c58", "#463630", 6, 1.2), 0, 4.5, -14);
  for (let x = -28; x <= 28; x += 3.4) B(s, 1.4, 1.1, 1, "#bd9b7d", x, 9.55, -10.9);
  B(s, 5, 6, 0.4, "#3b2517", 0, 3, -10.4);
  tower(s, -13, -13, 13, 0, seed + 1); tower(s, 13, -13, 13, 0, seed + 2);
  return [banner(s, -8, 10, -10.8), banner(s, 6.5, 10, -10.8)];
});
/** a tunnel cut open toward the camera: rock behind and above, travel is left and right */
set("ak_dig", (s, _p, seed) => {
  const soil = (y: number, h: number, c: string, z: number) => B(s, 90, h, 1, c, 0, y, z);
  soil(5, 12, "#4a2f1e", -6); soil(-8, 16, "#3a2416", 1.6); B(s, 90, 0.5, 8, "#8a6040", 0, -0.25, -2);
  soil(13.5, 5, "#6a452c", 1.6); soil(18.5, 5, "#805636", 1.6); soil(22.5, 3, "#c28a55", 1.6);
  const n = 420, rock = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), M("#8a6244", 1), n), d = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    const zone = i % 4, x = (hash01(i, seed) - 0.5) * 80, r = hash01(i + 1, seed);
    d.position.set(x, zone === 0 ? 10.7 + r * 0.6 : zone === 1 ? 1 + r * 8 : zone === 2 ? -1 - r * 12 : 12 + r * 9, zone === 1 ? -5.4 : 2.1);
    d.scale.setScalar(zone === 0 ? 1.2 : 0.35 + hash01(i + 2, seed) * 0.6); d.rotation.set(i, i * 2, i * 3); d.updateMatrix(); rock.setMatrixAt(i, d.matrix);
  }
  s.add(rock);
  for (let x = -36; x <= 36; x += 9) { B(s, 0.8, 9.6, 0.8, "#9a6c42", x, 4.8, -4.6); B(s, 4, 0.7, 0.8, "#9a6c42", x, 9.4, -4.5); }
  for (let x = -12; x <= 12; x += 12) slab(s, 7, 6, 1, stone(seed, "#c3a284", "#8a6c58", "#463630", 1, 1), x, 27, 0);
  add(s, new THREE.HemisphereLight("#ffd8b0", "#7a5438", 0.8));
  return [flame(s, -18, 6, -4, 0.8, 26), flame(s, -4.5, 6, -4, 0.8, 26), flame(s, 9, 6, -4, 0.8, 26), flame(s, 22, 6, -4, 0.8, 26)];
});
clips.add("thrown", { tracks: { torsoPitch: K([0, 0], [9, -35], [20, -88, "easeInCubic"]), rootY: K([0, 0], [9, 0], [20, 0.55]), "L.shoulderPitch": K([0, 0], [8, 165, "backOut"], [24, 150]), "R.shoulderPitch": K([0, 0], [8, 140, "backOut"], [24, 170]), "L.hipPitch": K([0, 0], [8, 45], [22, 8]), "R.hipPitch": K([0, 0], [8, -20], [22, -6]) } });
clips.add("getUp", { tracks: { torsoPitch: K([0, -88], [6, -88], [18, -20, "easeInOutQuad"], [26, 8], [32, 0]), rootY: K([0, 0.55], [6, 0.55], [22, 0, "easeInOutQuad"]), "L.shoulderPitch": K([0, 150], [10, -35], [24, 10], [32, 0]), "R.shoulderPitch": K([0, 170], [10, -35], [24, 10], [32, 0]), "L.hipPitch": K([0, 8], [16, 45], [28, 0]), "R.hipPitch": K([0, -6], [16, -10], [28, 0]) } });
clips.add("upright", { tracks: { torsoPitch: K([0, 0]), headPitch: K([0, 0]), rootY: K([0, 0]), "L.shoulderPitch": K([0, 0]), "R.shoulderPitch": K([0, 0]), headYaw: K([0, 0]) } });
clips.add("faceWave", { loop: true, period: 12, tracks: { "R.shoulderPitch": K([0, 92], [6, 142, "sine"], [12, 92, "sine"]), "R.shoulderRoll": K([0, 6]) } });
clips.add("kickOnce", { tracks: { "R.hipPitch": K([0, 0], [4, -35], [8, 100, "easeOutCubic"], [13, 100], [20, 0]), torsoPitch: K([0, 0], [4, 8], [8, -16], [20, 0]), "L.shoulderPitch": K([0, 0], [8, -55], [20, 0]), "R.shoulderPitch": K([0, 0], [8, 65], [20, 0]) } });
clips.add("hang", { loop: true, period: 24, tracks: { "L.shoulderPitch": K([0, 180]), "R.shoulderPitch": K([0, 180]), "L.shoulderRoll": K([0, 0]), "R.shoulderRoll": K([0, 0]), "L.hipPitch": K([0, 30], [12, -20, "sine"], [24, 30, "sine"]), "R.hipPitch": K([0, -15], [12, 35, "sine"], [24, -15, "sine"]) } });
clips.add("hold", { tracks: { "L.shoulderPitch": K([0, 100]), "R.shoulderPitch": K([0, 100]) } });
clips.add("tug", { loop: true, period: 16, tracks: { "L.shoulderPitch": K([0, 108], [8, 82, "sine"], [16, 108, "sine"]), "R.shoulderPitch": K([0, 82], [8, 108, "sine"], [16, 82, "sine"]) } });
clips.add("swordUp", { tracks: { "R.shoulderPitch": K([0, 45]) } });
clips.add("hop", { tracks: { rootY: K([0, 0], [4, -0.15], [9, 0.9, "easeOutCubic"], [15, 0, "easeInCubic"], [19, 0]) } });
/** tunnel dirt stuck on the hero's clothes */
vfx.add("dirt", (p, seed) => {
  const root = new THREE.Group(), [x, y, z] = p.pos as V;
  for (let i = 0; i < 26; i++) B(root, 0.18 + hash01(i, seed) * 0.3, 0.14 + hash01(i, seed + 1) * 0.25, 0.08, i % 2 ? "#8a5a36" : "#6a4024", x + (hash01(i, seed + 2) - 0.5) * 2.4, y + hash01(i, seed + 3) * 2.4, z + 0.62);
  return fx((f) => (root.visible = f >= (p.from ?? 0)), root);
});
