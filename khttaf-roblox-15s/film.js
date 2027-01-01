// The 15 s story: timing, acting, camera, titles. node render.mjs film <dir> 0-449 [scale]
import * as THREE from 'three';
import { createStage } from './stage.js';
import { buildSets, frameShot, contact } from './sets.js';
import * as cast from './cast.js';
import { createKhttaf } from '../khttaf-character/khttaf.js';

const FPS = 30, SCALE = +(new URLSearchParams(location.search).get('s') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE);
const stage = createStage(W, H, document.getElementById('gl'));
const out = document.createElement('canvas'); out.id = 'out'; out.width = W; out.height = H;
const ctx = out.getContext('2d');
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { sin, cos, abs, PI, min, max, sqrt, asin } = Math;

// ---------- curves ----------
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const back = x => { x = clamp(x) - 1; return 1 + x * x * (2.9 * x + 1.9); }; // overshoot
const inQ = x => clamp(x) ** 2, outQ = x => 1 - (1 - clamp(x)) ** 2;
const lerp = (a, b, k) => a + (b - a) * k;
const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : lerp(a, b, k);
function kf(t, keys) { // [[t, value, ease?]] ; value number or array
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const [t0, v0] = keys[i - 1], [t1, v1, e = ease] = keys[i];
    return mix(v0, v1, e((t - t0) / (t1 - t0)));
  }
  return keys.at(-1)[1];
}
const step = (t, keys) => keys.reduce((v, [k, x]) => t >= k ? x : v, keys[0][1]);
const blinkAt = (t, times) => times.reduce((v, b) => max(v, 1 - abs(t - b) / .09), 0);

const sets = await buildSets(stage);

// ---------- cast and props ----------
const khttaf = createKhttaf(THREE);
const vendor = cast.createVendor(THREE), gull = cast.createGull(THREE), nest = cast.createNest(THREE), cone = cast.createCone(THREE);
const chicks = [0, 1, 2].map(i => cast.createChick(THREE, i));
cone.parts.cone.scale.set(1.15, 1.45, 1.15); // readable when empty
gull.group.rotation.order = 'YXZ';
const scoop = cone.parts.scoop;

const std = (color, roughness = .6) => new THREE.MeshStandardMaterial({ color, roughness });
const oranges = Array.from({ length: 9 }, () => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(.36, 24, 16), std(0xf28c18, .5)); m.castShadow = true; return m;
});
// crate that carries the nest
const crate = new THREE.Group();
{
  const plank = std(0xa9713f, .75), dark = std(0x6d4426, .8);
  const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; crate.add(o); };
  box(2.3, 1.9, 1.9, dark, 0, .97, 0);
  for (let i = 0; i < 4; i++) { box(2.4, .42, .08, plank, 0, .26 + i * .48, .97); box(.08, .42, 2, plank, -1.18, .26 + i * .48, 0); box(.08, .42, 2, plank, 1.18, .26 + i * .48, 0); }
  box(2.5, .12, 2.1, plank, 0, 1.96, 0);
  for (const x of [-1.06, 1.06]) box(.22, 2, .1, plank, x, 1, 1.03);
}
const NEST = V(1.75, 2, -22);
crate.position.set(NEST.x, 0, NEST.z); nest.group.position.copy(NEST);
// laundry on the roof, waving
const laundry = new THREE.Group();
{
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 7, 8), std(0x5a4030)); rope.rotation.z = PI / 2; rope.position.y = 3.6; laundry.add(rope);
  for (const x of [-3.5, 3.5]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.12, .15, 3.8, 10), std(0xa9713f)); p.position.set(x, 1.9, 0); p.castShadow = true; laundry.add(p); }
  laundry.userData.cloths = [0xe9dfd2, 0x4f86b8, 0xd9685c, 0xe6bd62].map((c, i) => {
    const g = new THREE.PlaneGeometry(1.1, 1.6, 10, 12); g.translate(0, -.8, 0);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: .85, side: THREE.DoubleSide })); m.position.set(-2.4 + i * 1.5, 3.6, 0); m.castShadow = true; laundry.add(m); return m;
  });
}
laundry.position.set(-8.5, 0, -34);
const wave = t => laundry.userData.cloths.forEach((m, i) => {
  const p = m.geometry.attributes.position;
  for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k); p.setZ(k, sin(t * 4 + x * 3 + y * 2 + i) * .14 * -y); }
  p.needsUpdate = true; m.geometry.computeVertexNormals();
});
// bunting over the market street (scrolls with it)
const bunting = new THREE.Group();
{
  const cols = [0xd9483b, 0xf2c14e, 0x2f8f88, 0xf4f1ea].map(c => std(c, .8));
  for (let r = 0; r < 6; r++) {
    const row = new THREE.Group();
    const line = new THREE.CatmullRomCurve3([V(-5, 13.2, 0), V(0, 12.5, 0), V(5, 13.2, 0)]);
    row.add(new THREE.Mesh(new THREE.TubeGeometry(line, 24, .025, 5), std(0x4a3528)));
    for (let i = 1; i < 12; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.24, .5, 3), cols[(i + r) % 4]); f.position.copy(line.getPoint(i / 12)).y -= .27; f.rotation.x = PI; row.add(f); }
    bunting.add(row);
  }
}
// far gulls and sea glints: the picture's sea keeps living
const farGulls = Array.from({ length: 3 }, (_, i) => {
  const g = new THREE.Group();
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(.9, .14), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })); w.position.x = s * .42; g.add(w); }
  return g;
});
const glints = new THREE.Group();
{
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85 });
  for (let i = 0; i < 40; i++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(.5, .06), m); q.userData = { u: (i * .6180339) % 1, v: (i * .381966 + .13) % 1 }; glints.add(q); }
}
function seaLife(set, t) {
  const d = set.dB - .3, top = set.hy + .012, bottom = set.hy + .065;
  for (const q of glints.children) {
    const { u, v } = q.userData, row = lerp(top, bottom, v);
    q.position.set((u * .8 + .1 - .5) * d / (1.59 * 1.5), 6 - (row - set.hy) * d / 1.59, -d);
    q.scale.setScalar(max(0, sin(t * 5 + u * 40)) ** 6);
  }
  farGulls.forEach((g, i) => {
    g.position.set(-8 + ((t * (1 + i * .3) + i * 6.5) % 18), 13 + i * 1.4 + sin(t * 1.6 + i) * .4, -d + 1);
    g.children.forEach((w, k) => { w.rotation.z = (k ? 1 : -1) * (.25 + sin(t * 9 + i * 2) * .35); });
  });
}
const feet = [contact(), contact(), contact(), contact(), contact()]; // two shoes, gull, vendor, crate

// face: expressions are the model's own; blink and glance repaint its canvas, khttaf.js stays untouched
const head = khttaf.parts.head.children[0].material.emissiveMap, face = head.image, fg = face.getContext('2d');
const copy = document.createElement('canvas'); copy.width = face.width; copy.height = face.height;
let faceKey = '';
function setFace(expr, blink = 0, lx = 0, ly = 0) {
  blink = Math.round(clamp(blink) * 4) / 4; lx = Math.round(lx * 2) / 2; ly = Math.round(ly * 2) / 2;
  const key = [expr, blink, lx, ly].join();
  if (key === faceKey) return; faceKey = key;
  khttaf.setExpression(expr);
  const d = face.width / 360;
  if (lx || ly) {
    const c = copy.getContext('2d'); c.drawImage(face, 0, 0);
    fg.fillStyle = '#000'; fg.fillRect(0, 0, face.width, face.height); fg.drawImage(copy, lx * d, ly * d);
  }
  if (blink && !['happy', 'laugh'].includes(expr)) {
    const cx = face.width * .25 + lx * d, cy = face.height / 2 + (ly - 1) * d;
    for (const s of [-1, 1]) {
      const x = cx + s * 21 * d;
      fg.fillStyle = '#000'; fg.fillRect(x - 17 * d, cy - 24 * d, 34 * d, 48 * d * blink);
      if (blink === 1) { fg.fillStyle = '#fff'; fg.fillRect(x - 10 * d, cy + 2 * d, 20 * d, 3.5 * d); }
    }
  }
  head.needsUpdate = true;
}

// pose + ground contact. p: {x,y,z,yaw,lean,roll,head,armL,armR,legs:[pL,pR],lift:[l,r],squash}
const rest = { roll: .12, pitch: 0, elbow: [.15, 0] };
function act(p) {
  const legs = p.legs || [0, 0], lift = p.lift || [0, 0];
  khttaf.setPose({ armL: p.armL || rest, armR: p.armR || rest, head: p.head, torso: [p.lean || 0, p.twist || 0, p.roll || 0],
    legL: { pitch: legs[0], roll: .03, yaw: .08 }, legR: { pitch: legs[1], roll: .03, yaw: .08 } });
  [khttaf.parts.legL, khttaf.parts.legR].forEach((leg, i) => {
    leg.position.y = -.05 + lift[i];
    const shoe = leg.children.find(c => c.isGroup && c.position.y < -2); // sole stays flat on the ground
    if (shoe) { shoe.rotation.order = 'YXZ'; shoe.rotation.x = legs[i]; }
  });
  khttaf.group.position.set(p.x || 0, p.y || 0, p.z || 0); khttaf.group.rotation.y = p.yaw || 0;
  const q = p.squash || 0; khttaf.group.scale.set(1 + q * .5, 1 - q, 1 + q * .5);
  khttaf.group.updateMatrixWorld(true);
  [khttaf.parts.legL, khttaf.parts.legR].forEach((leg, i) => {
    const f = leg.localToWorld(V(0, -2.25, .25)), k = clamp(1 - f.y / 2.5);
    feet[i].position.set(f.x, .02, f.z); feet[i].scale.set(1.5 * k + .2, 1.9 * k + .2, 1); feet[i].material.opacity = .75 * k;
  });
}
// planted-foot gait: distance travelled drives the legs, so the stance shoe does not slide
const LEG = 2.28;
function gait(dist, stride) {
  const legs = [], lift = []; let drop = 0;
  for (const i of [0, 1]) {
    const ph = ((dist / stride + i) % 2 + 2) % 2, u = ph % 1, stance = ph < 1;
    const z = stance ? stride * (.5 - u) : stride * (ease(u) - .5);
    legs[i] = asin(z / LEG); lift[i] = stance ? 0 : sin(u * PI) * .75;
    if (stance) drop = -(LEG - sqrt(LEG * LEG - z * z));
  }
  return { legs, lift, drop };
}
const handPos = arm => { const h = khttaf.parts[arm].children.find(c => c.isGroup); h.updateWorldMatrix(true, false); return h.localToWorld(V(0, -.28, .06)); };
const grip = () => { gull.group.updateMatrixWorld(true); return gull.parts.grip.getWorldPosition(V()); };

// at: place the feet there; beakAt: place the beak tip there instead
function putGull({ at, beakAt, yaw, flap = null, t = 0, tilt = 0, roll = 0, head: h = [0, 0, 0], expr = 'sneaky', beak = 0, size = .9, shadow = false }) {
  const P = gull.parts;
  gull.setExpression(expr); gull.group.scale.setScalar(size);
  gull.group.position.copy(at || V()); gull.group.rotation.set(tilt, yaw, roll);
  gull.fold(flap === null ? 1 : 0);
  if (flap !== null) {
    const a = sin(t * flap * PI * 2), b = sin(t * flap * PI * 2 - 1.1);
    P.wingL.rotation.set(.22, -.12 * a, a * .62 + .12); P.wingR.rotation.set(.22, .12 * a, -a * .62 - .12);
    P.wingTipL.rotation.z = b * .45 + .05; P.wingTipR.rotation.z = -b * .45 - .05;
    P.body.position.y = -a * .14;
  } else P.body.position.y = sin(t * 2.6) * .02;
  P.legL.rotation.x = P.legR.rotation.x = flap === null ? 0 : .95;
  P.head.rotation.set(...h); P.tail.rotation.x = sin(t * 7) * .08;
  P.beakBottom.rotation.x += beak;
  if (beakAt) gull.group.position.add(beakAt.clone().sub(grip()));
  gull.group.updateMatrixWorld(true);
  feet[2].position.set(gull.group.position.x, .025, gull.group.position.z); feet[2].scale.set(1.6, 2, 1); feet[2].material.opacity = shadow ? .5 : 0;
}
function putCone(hand, tiltX = 0, tiltZ = 0, on = true) {
  cone.group.position.copy(hand).add(V(0, .18, .1)); cone.group.rotation.set(tiltX, 0, tiltZ);
  scoop.visible = on; cone.group.updateMatrixWorld(true);
}
const coneTop = () => cone.group.localToWorld(V(0, .45, 0));

const cam = new THREE.PerspectiveCamera();
const props = [khttaf.group, vendor.group, gull.group, nest.group, cone.group, scoop, crate, laundry, bunting, glints, ...farGulls, ...feet, ...chicks.map(c => c.group), ...oranges];
function enter(set, ...things) {
  for (const s of Object.values(sets)) for (const o of props) s.s.remove(o);
  set.s.add(khttaf.group, feet[0], feet[1], ...things);
}
function shoot(set, frame, focus, amount = 6, shake = 0, t = 0) {
  frameShot(cam, set, { ...frame, dx: (frame.dx || 0) + sin(t * 61) * shake + sin(t * 1.9) * .05, dy: (frame.dy || 0) + cos(t * 53) * shake + sin(t * 1.4) * .04 });
  stage.render(set.s, cam, { focus: focus + (frame.dz || 0), amount });
}
const mouthOpen = (t, a, b) => t > a && t < b ? .35 : 0;

// ---------- shots 1 and 6: the corniche theft (one function, so the last frame flows into the first) ----------
const Z1 = -21, LICK = { pitch: .42, roll: .02, twist: .18, elbow: [1.72, 0], hand: 'fist' };
function theft(t) { // t<0 is the end of the film
  const set = sets.sea;
  enter(set, gull.group, cone.group, scoop, glints, ...farGulls, feet[2]);
  const grab = .55;
  const lean = kf(t, [[-2.2, 0], [-.75, .02], [-.3, -.06], [.32, .15], [grab, .17], [grab + .22, -.17, back], [1.3, -.04], [1.55, .1], [2.4, .02]]);
  const hx = kf(t, [[-2.2, 0], [-.4, -.06], [.28, .16], [grab, .18], [grab + .22, -.16, back], [1.2, -.08], [1.45, .34, back], [1.8, .34], [2.05, -.14, back]]);
  const hy = kf(t, [[-2.2, 0], [-1.85, -.45], [-1.55, -.45], [-1.2, .45], [-.9, .4], [-.6, 0], [grab, 0], [grab + .25, -.5, back], [1.2, -.6], [1.5, -.25], [1.85, -.25], [2.1, -.5, back]]);
  const joy = max(0, 1 - abs(t + 1.85) / .35); // delighted hop with the new cone
  const armR = { ...LICK, pitch: kf(t, [[-2.2, .12], [-.5, .12], [.3, .4], [grab, .4], [grab + .2, .62, back], [1.5, .3]]),
    roll: kf(t, [[grab, .02], [grab + .2, .25], [1.4, .02]]) };
  const armL = { roll: kf(t, [[-2.2, .15], [-.4, .2], [.2, .45], [grab, .35], [grab + .2, .7, back], [1.35, .35], [2, .25], [2.3, .5, back]]),
    pitch: kf(t, [[grab, 0], [grab + .2, .5], [1.4, 0]]), elbow: [kf(t, [[grab, .25], [grab + .2, 1.2], [2, .5], [2.3, 1.5, back]]), 0], hand: t > grab && t < 1.3 ? 'open' : 'fist' };
  if (joy > 0) { armL.roll += joy * .9; armL.pitch += joy * .6; armL.elbow = [lerp(armL.elbow[0], 1.9, joy), 0]; armL.hand = 'thumb'; }
  const hop = (t > grab && t < grab + .38 ? sin((t - grab) / .38 * PI) * .5 : 0) + joy * abs(sin((t + 2.2) * 9)) * .4;
  act({ x: .55, z: Z1, yaw: kf(t, [[grab, .06], [grab + .3, -.14], [2.4, -.25]]), lean, head: [hx, hy, kf(t, [[-.6, 0], [.25, -.1], [grab + .2, .06]])],
    roll: sin(t * 2.6) * .012, armR, armL, y: hop, legs: [hop * .35, -hop * .35],
    squash: kf(t, [[-2.2, 0], [grab - .08, 0], [grab, .07], [grab + .16, -.06], [grab + .4, .03], [grab + .58, 0]]) + sin(t * 4) * .004 });
  setFace(step(t, [[-9, 'happy'], [-1.95, 'normal'], [-.5, 'happy'], [grab - .08, 'shocked'], [1.4, 'sad'], [2.05, 'cool']]),
    blinkAt(t, [-1.0, 1.6, 1.85]), kf(t, [[-1.9, 0], [-1.75, -8], [-1.35, -8], [-1.15, 8], [-.8, 8], [-.65, 0]]), t > 1.4 && t < 1.95 ? 5 : 0);
  putCone(handPos('armR'), .05, -.08);
  const top = coneTop(), has = t >= grab;
  // the gull comes in from the left: its body stays left of the cone, the face stays clear
  const s = [top.x, top.y + .1, top.z];
  const beakAt = V(...kf(t, [[-2.2, [-13, 12, -21]], [-.9, [-6.5, 10, -20]], [0, [-2.2, 8.1, -20]], [grab - .22, [s[0] - 1.7, s[1] + .8, s[2] + .3], x => x], [grab, s, outQ],
    [grab + .25, [s[0] - .8, s[1] + 1.3, s[2] + .4], x => x], [1.35, [-2.9, 10.2, -20]], [2.4, [-8, 12.5, -24]]]));
  putGull({ beakAt, yaw: kf(t, [[0, .9], [grab, .95], [grab + .35, .7], [1.4, -1.0]]), flap: t > grab - .15 && t < grab + .1 ? 5 : 3, t: t + 9,
    tilt: kf(t, [[0, .22], [grab - .2, .28], [grab + .05, .05], [grab + .35, -.3]]), roll: kf(t, [[grab, 0], [.9, .25], [1.4, 0]]),
    expr: t > grab + .06 && t < 1.2 ? 'happy' : 'sneaky', beak: t > grab - .28 && t < grab ? .45 : has ? .16 : 0, size: .82 });
  scoop.position.copy(has ? grip() : top); scoop.rotation.set(has ? sin(t * 9) * .15 : 0, 0, has ? .2 : -.04);
  set.s.add(scoop);
  seaLife(set, t);
  const punch = kf(t, [[-2.2, 0], [0, 0], [grab, .6], [grab + .25, 1.1, back], [2.4, .8]]);
  shoot(set, { u: .466, v: kf(t, [[0, .53], [grab, .535]]), h: .935 - punch * .025, dx: -punch * .15 }, 21, 6, t > grab && t < grab + .22 ? .07 : 0, t);
}

// ---------- shot 2: the vendor points, KHTTAF winds up and takes off ----------
const Z2 = -39;
function point(t) { // 0..2.0
  const set = sets.quay;
  enter(set, vendor.group, gull.group, cone.group, scoop, glints, ...farGulls, feet[3]);
  const GO = 1.32, run = max(0, t - GO), dist = run * run * 12 / (run + .55), dir = -.86;
  const g = gait(dist, 1.9), on = ease(run / .16);
  const x = -.45 + sin(dir) * dist, z = Z2 + cos(dir) * dist;
  const pump = sin(dist / 1.9 * PI);
  act({ x, z, y: g.drop * on + abs(pump) * .14 * on,
    yaw: kf(t, [[0, -.25], [.3, .48, back], [.68, .45], [.95, dir]]),
    lean: kf(t, [[0, 0], [.7, -.03], [.95, .1], [1.22, -.2], [GO + .14, .42, back], [2, .28]]),
    head: [kf(t, [[0, 0], [.3, -.08], [.75, .02], [1.2, .12], [1.4, -.12]]), kf(t, [[0, -.4], [.32, .08, back], [.68, .08], [.92, .12], [1.5, .22]]), kf(t, [[.3, 0], [.45, .1], [.75, 0]])],
    squash: kf(t, [[0, 0], [.95, 0], [1.22, .17], [1.3, .17], [GO + .14, -.1, back], [GO + .34, 0]]),
    legs: run > 0 ? g.legs.map(v => v * on) : [kf(t, [[.95, 0], [1.22, .3]]), kf(t, [[.95, 0], [1.22, -.35]])], lift: run > 0 ? g.lift.map(v => v * on) : [0, 0],
    armR: run > 0 ? { pitch: .2 - pump * .8, roll: .2, elbow: [1.5, 0] } : { pitch: kf(t, [[0, .3], [.95, .3], [1.24, -1.0]]), roll: .15, elbow: [1.15, 0] },
    armL: run > 0 ? { pitch: .2 + pump * .95, roll: .18, elbow: [1.5, 0] } : { pitch: kf(t, [[0, 0], [.95, .1], [1.24, 1.1]]), roll: .25, elbow: [1.35, 0] } });
  setFace(step(t, [[0, 'sad'], [.3, 'shocked'], [.72, 'cool']]), blinkAt(t, [.24, .68]));
  putCone(handPos('armR'), run > 0 ? .45 : .05, -.1, false);
  putGull({ beakAt: V(...kf(t, [[0, [-2.5, 11, -38]], [2, [-9, 13.5, -44], x => x]])), yaw: -1.25, flap: 3, t, beak: .16, size: .85 });
  scoop.visible = true; scoop.position.copy(grip()); set.s.add(scoop);
  // vendor: double take, then a big point
  const P = vendor.parts, up = kf(t, [[0, 0], [.14, -.15], [.46, 1, back], [2, 1]]);
  vendor.setExpression(t > .1 ? 'surprised' : 'happy');
  vendor.group.position.set(3.45, sin(t * 3) * .03 + abs(sin(clamp((t - .14) / .3) * PI)) * .35, -40.5); vendor.group.rotation.y = -.25 - up * .1;
  P.armL.rotation.set(-.15 - sin(t * 3) * .08, 0, .14); P.forearmL.rotation.x = -.5;
  P.armR.rotation.set(-.15 - .25 * up, 0, -.15 - 1.85 * up + sin(t * 14) * .08 * up); P.forearmR.rotation.set(-.15, 0, 0);
  P.head.rotation.set(-.08 + sin(t * 2.4) * .04, -.45 * up, sin(t * 2) * .03); P.torso.rotation.set(0, -.15 * up, .07 * up);
  P.eyeL.scale.y = P.eyeR.scale.y = P.eyeL.scale.y * (1 - .9 * blinkAt(t, [1.1, 1.75]));
  feet[3].position.set(3.45, .02, -40.4); feet[3].scale.set(2.8, 1.8, 1); feet[3].material.opacity = .6;
  seaLife(set, t + 2.4);
  const pan = ease((t - 1.1) / .9);
  shoot(set, { u: lerp(.6, .4, pan), v: .525, h: lerp(.62, .66, pan), dz: 0, dx: -pan * .6 }, 39, 5, 0, t + 2.4);
}

// ---------- shot 3: the market chase. He runs on the spot in view; the whole street travels under him ----------
const Z3 = -21;
function chase(t) { // 0..3.2
  const set = sets.market;
  enter(set, gull.group, cone.group, scoop, bunting, ...oranges);
  const speed = 9, dist = speed * t, stride = 2.1, g = gait(dist, stride);
  const hopT = (t - 1.75) / .62, air = hopT > 0 && hopT < 1, up = air ? sin(hopT * PI) : 0;
  const swing = sin(dist / stride * PI), x = sin(t * 1.9) * .45;
  set.scroll(dist);
  bunting.children.forEach((row, i) => { row.position.z = -27 - ((i * 9 + dist) % 54); });
  act({ x, z: Z3, y: air ? up * 1.35 : g.drop + abs(swing) * .1, yaw: cos(t * 1.9) * .1,
    lean: air ? .08 : .24 + abs(swing) * .03, roll: -cos(t * 1.9) * .07, twist: swing * .14,
    head: [kf(t, [[0, -.1], [2.45, -.1], [2.8, -.34, back]]), kf(t, [[0, 0], [1.2, 0], [1.42, .45, back], [1.72, 0]]), 0],
    legs: air ? [lerp(g.legs[0], .85, ease(up * 2)), lerp(g.legs[1], -.65, ease(up * 2))] : g.legs, lift: air ? [up * .35, up * .2] : g.lift,
    squash: kf(t, [[1.6, 0], [1.74, .12], [1.9, -.07], [2.15, 0], [2.36, 0], [2.43, .15], [2.62, -.04], [2.8, 0]]),
    armR: { pitch: air ? 1.3 : .15 - swing * .95, roll: air ? .85 : .2, elbow: [air ? .5 : 1.55, 0] },
    armL: { pitch: air ? 1.4 : .15 + swing * .95, roll: air ? .85 : .2, elbow: [air ? .45 : 1.55, 0], hand: air ? 'open' : 'fist' } });
  setFace(step(t, [[0, 'cool'], [1.25, 'shocked'], [2.45, 'cool']]), blinkAt(t, [.7, 2.7]), t > 1.25 && t < 1.7 ? 6 : 0, t > 2.75 ? -6 : 0);
  putCone(handPos('armR'), .35, -.1 + swing * .12, false);
  // oranges tumble off a stall and come at him with the street; he hurdles them
  oranges.forEach((o, i) => {
    const t0 = .8 + i * .05, u = max(0, t - t0), px = 4.6 - min(u * (6.6 - i * .35), 7.3 - i * .52);
    const fall = u < .42 ? 2.9 - 2.54 * (u / .42) ** 2 : .36 + abs(sin((u - .42) * 7)) * max(0, 1 - (u - .42) * 1.1) * .8;
    o.visible = t > t0; o.position.set(px, fall, Z3 - speed * (2.06 - t) + sin(i * 2.4) * 2.3); o.rotation.z = u * 7;
  });
  // the gull flies ahead, high above his head
  const peek = kf(t, [[.35, 0], [.65, 1, back], [1.45, 1], [1.75, 0]]);
  const at = V(sin(t * 2.7 + 1) * 1.0 + .6, kf(t, [[0, 8.2], [1.4, 8.4], [2.4, 8.2], [3.2, 12.5, inQ]]), -19);
  putGull({ at, yaw: sin(t * 2.7) * .22 - .85, flap: 3.2, t, tilt: kf(t, [[2.3, .08], [2.9, -.45]]), head: [.2 * peek, .45 * peek * sin(t * 5), .25 * peek],
    expr: t > .5 && t < 1.6 ? 'happy' : 'sneaky', beak: .16, size: .66 });
  scoop.visible = true; scoop.position.copy(grip()); set.s.add(scoop);
  const into = ease((t - 2.4) / .8);
  shoot(set, { u: .5 + x * .004, v: .54 - into * .05, h: .93 - ease(t / 2) * .04, dz: -into * 2.5, roll: sin(t * 1.9) * .012 }, 21, 7, .02 + (t > 2.38 && t < 2.55 ? .07 : 0), t + 4);
}

// ---------- shots 4 and 5: the roof and the nest ----------
const slots = [[-.45, .45], [.4, .55], [1.05, -.15]];
function brood(t, fed) {
  chicks.forEach((c, i) => {
    const P = c.parts, [x, z] = slots[i], w = t * (fed ? 11 : 8) + i * 2.1, peep = max(0, sin(w));
    c.setExpression(fed ? 'happy' : 'hungry');
    c.group.position.set(NEST.x + x, 2.22 + (fed ? abs(sin(w * .75)) * .35 : peep * .14), NEST.z + z); c.group.scale.setScalar(1.08);
    c.group.rotation.set(0, -.3 - i * .14, sin(w * .5) * .1);
    P.head.rotation.set(fed ? -.1 : -.25 - peep * .15, sin(t * 2 + i) * .18, sin(w * .37) * .12);
    P.beakBottom.rotation.x = fed ? .15 : .15 + peep * .55; P.beakTop.rotation.x = fed ? 0 : -peep * .22;
    P.wingL.rotation.z = fed ? abs(sin(w)) * .8 : peep * .35; P.wingR.rotation.z = -P.wingL.rotation.z;
    P.eyeL.scale.y *= 1 - .9 * blinkAt((t + i * .5) % 1.7, [1.1]); P.eyeR.scale.y = P.eyeL.scale.y;
  });
  feet[4].position.set(NEST.x, .02, NEST.z + .2); feet[4].scale.set(3.8, 3.2, 1); feet[4].material.opacity = .7;
}
const roofThings = () => [gull.group, cone.group, scoop, nest.group, crate, laundry, feet[4], ...chicks.map(c => c.group)];
const SCOOP_IN_NEST = V(NEST.x - .25, 2.75, NEST.z + 1.0);
function land(t) { // 0..2.4
  const set = sets.roof;
  enter(set, ...roofThings());
  // he leaps in from the left, lands heavily, holds, breathes, then stomps to the nest
  const LAND = .62, fall = clamp(t / LAND), walk = max(0, t - 1.3), total = 2.4, dist = total * ease(walk / .85), g = gait(dist, 1.2), moving = walk > 0 && walk < .85;
  const from = V(-2.6, 0, -22.6), to = V(-1.35, 0, -21);
  const pos = t < LAND ? V(lerp(-6.4, from.x, fall), 0, from.z) : from.clone().lerp(to, dist / total);
  const y = t < LAND ? kf(t, [[0, 2.6], [.24, 3.7, outQ], [LAND, 0, inQ]]) : moving ? g.drop + abs(sin(dist / 1.2 * PI)) * .1 : 0;
  const pant = t > .95 && t < 1.35 ? sin((t - .95) * 16) * .04 : 0, sw = sin(dist / 1.2 * PI), reach = ease((t - 2.02) / .34);
  const airArms = { pitch: .9, roll: .9, elbow: [.6, 0], hand: 'open' };
  act({ x: pos.x, z: pos.z, y, yaw: kf(t, [[0, .55], [LAND, .25], [1.3, .35, back], [2.4, .5]]),
    lean: kf(t, [[0, .22], [LAND - .1, .05], [LAND + .1, .38], [1.0, .12, back], [1.4, .06]]) + pant + reach * .08,
    head: [kf(t, [[0, .1], [LAND, .28], [1.05, -.05, back]]) - pant * 3, kf(t, [[.9, 0], [1.15, .35, back], [1.5, .15]]), 0],
    legs: t < LAND ? [.75, -.25] : moving ? g.legs : [0, 0], lift: t < LAND ? [.35 * sin(fall * PI), .1] : moving ? g.lift.map(a => a * .55) : [0, 0],
    squash: kf(t, [[0, -.05], [LAND - .08, -.08], [LAND + .08, .24], [LAND + .22, .2], [1.05, -.04], [1.25, 0]]),
    armR: t < LAND ? airArms : { pitch: kf(t, [[LAND + .08, .9], [1.05, .1]]) - (moving ? sw * .45 : 0), roll: kf(t, [[LAND + .08, .9], [1.05, .14]]), elbow: [1.1, 0] },
    armL: t < LAND ? airArms : { pitch: kf(t, [[LAND + .08, .9], [1.05, .15]]) + (moving ? sw * .55 : 0) + reach * 1.3, roll: kf(t, [[LAND + .08, .9], [1.05, .2]]), elbow: [lerp(1.0, .25, reach), 0], hand: reach > .4 ? 'open' : 'fist' } });
  setFace(step(t, [[0, 'shocked'], [LAND + .06, 'sad'], [1.2, 'cool']]), blinkAt(t, [1.05]), t > 1.0 && t < 1.4 ? 8 : 0);
  putCone(handPos('armR'), .1 + pant, -.1, false);
  // the gull lands behind the nest and drops the scoop to the chicks
  const gp = V(...kf(t, [[0, [5, 10, -24]], [.95, [2.95, 2.05, -23.3]]]));
  putGull({ at: gp, yaw: -.6, flap: t < .95 ? 3.4 : null, t, tilt: t < .95 ? -.35 * ease(t / .95) : kf(t, [[.95, 0], [1.2, .3], [1.6, 0]]),
    head: [kf(t, [[.95, 0], [1.3, .5, back], [1.8, 0]]), t > 1.8 ? .3 : 0, 0], expr: 'soft', beak: t < 1.4 ? .16 : 0 });
  brood(t, false);
  scoop.visible = true; scoop.position.copy(grip().lerp(SCOOP_IN_NEST, ease((t - 1.25) / .3))); set.s.add(scoop);
  wave(t + 7.6);
  shoot(set, { u: lerp(.47, .5, ease(t / 2.4)), v: .525, h: lerp(.99, .96, ease(t / 2.4)), dx: -.5 + t * .2 }, 22, 6, t > LAND && t < LAND + .18 ? .08 : 0, t + 7.6);
}
function gift(t) { // 0..2.8
  const set = sets.roof;
  enter(set, ...roofThings());
  const give = t > 1.85, fed = t > 1.9;
  const look = kf(t, [[.75, 0], [.95, 1, back], [1.22, 1], [1.45, 0]]); // glance down at his cone
  const joy = t > 2.05 ? abs(sin((t - 2.05) * 7.5)) * .28 * max(0, 1 - (t - 2.05) * .9) : 0;
  const armR = { pitch: kf(t, [[0, .15], [.8, .35], [1.24, .3], [1.4, .05], [1.86, 1.2, back], [2.05, 1.18], [2.5, .2]]),
    roll: kf(t, [[1.25, .1], [1.8, -.14], [2.5, .18]]), twist: .1, elbow: [kf(t, [[0, 1.1], [.85, 1.55], [1.4, 1.6], [1.86, .35, back], [2.1, .4], [2.5, 1.2]]), 0], hand: give ? 'open' : 'fist' };
  act({ x: -1.35, z: -21, y: joy, yaw: kf(t, [[0, .5], [1.25, .42], [1.8, .6], [2.3, .2, back]]), // never past three-quarter
    lean: kf(t, [[0, .14], [.35, -.05], [.85, .04], [1.3, -.02], [1.86, .2, back], [2.4, 0]]), roll: sin(t * 2.4) * .015,
    head: [lerp(kf(t, [[0, .02], [.5, .18], [1.86, .16], [2.3, -.04]]), .34, look), kf(t, [[0, .1], [.4, -.04], [1.4, 0], [2.2, -.18, back]]), kf(t, [[.35, 0], [.72, .2, back], [1.35, .09], [2.3, -.1]])],
    squash: joy ? -joy * .12 : sin(t * 3.4) * .005, armR,
    armL: { pitch: kf(t, [[0, 1.45], [.45, .2, back], [2.05, .1], [2.4, .9, back]]), roll: kf(t, [[0, .1], [.5, .16], [2.4, .5]]), elbow: [kf(t, [[0, .25], [.5, .3], [2.05, .4], [2.4, 2.0, back]]), 0], hand: t < .4 || t > 2.2 ? 'thumb' : 'fist' } });
  setFace(step(t, [[0, 'cool'], [.38, 'shocked'], [.7, 'sad'], [1.52, 'normal'], [1.95, 'happy'], [2.5, 'laugh']]), blinkAt(t, [.6, 1.15, 1.68]), 0, look > .5 ? 6 : 0);
  putCone(handPos('armR'), .1, -.12, false);
  if (give) cone.group.position.lerp(V(NEST.x - .95, 2.95, NEST.z + 1.05), ease((t - 1.86) / .28));
  putGull({ at: V(2.95, 2.05, -23.3), yaw: -.65, t, head: [kf(t, [[0, 0], [1.8, 0], [2.1, .3], [2.4, .05]]), kf(t, [[0, .2], [.4, .45, back], [1.9, .3]]), kf(t, [[1.9, 0], [2.25, .28, back]])],
    expr: step(t, [[0, 'scared'], [.85, 'soft'], [2.0, 'happy']]) });
  brood(t + 2.4, fed);
  scoop.visible = true; scoop.position.copy(SCOOP_IN_NEST); scoop.scale.setScalar(1 - .22 * ease((t - 2.0) / .7)); set.s.add(scoop);
  wave(t + 10);
  const push = kf(t, [[0, 0], [.6, 1], [2.0, 1.3], [2.8, .7]]);
  shoot(set, { u: .49, v: .525, h: .965 - push * .025, dx: .25 - t * .15, dz: -push }, 21, 8, 0, t + 10);
}

// ---------- titles, drawn on the 2D canvas ----------
function title(text, t, dur, y, size, fill, edge, tilt) {
  if (t < 0 || t > dur) return;
  const s = back(t / .28) * (1 + sin(t * 9) * .018), a = 1 - ease((t - dur + .18) / .18);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, y * H); ctx.rotate(tilt + sin(t * 7) * .012); ctx.scale(s * W / 1080, s * W / 1080);
  ctx.font = `900 ${size}px C`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl'; ctx.lineJoin = 'round';
  ctx.fillStyle = edge; ctx.fillText(text, 9, 16);
  ctx.strokeStyle = edge; ctx.lineWidth = size * .2; ctx.strokeText(text, 0, 0);
  ctx.fillStyle = fill; ctx.fillText(text, 0, 0);
  ctx.restore();
}
function hearts(t) {
  if (t < 0 || t > 1) return;
  ctx.save(); ctx.scale(W / 1080, H / 1920);
  for (let i = 0; i < 7; i++) {
    const u = t - i * .08; if (u < 0) continue;
    const x = 800 + sin(i * 2.3) * 170 + sin(u * 5 + i) * 25, y = 930 - u * 380 - (i % 3) * 40, r = 30 * back(u / .25) * (1 + (i % 2) * .4);
    ctx.globalAlpha = 1 - ease((u - .55) / .4); ctx.fillStyle = '#ff4f7b'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(x, y + r);
    ctx.bezierCurveTo(x - r * 1.6, y - r * .1, x - r * .8, y - r * 1.25, x, y - r * .45);
    ctx.bezierCurveTo(x + r * .8, y - r * 1.25, x + r * 1.6, y - r * .1, x, y + r);
    ctx.stroke(); ctx.fill();
  }
  ctx.restore();
}

const CUTS = [[0, theft, 'theft'], [2.4, point, 'point'], [4.4, chase, 'chase'], [7.6, land, 'land'], [10, gift, 'gift'], [12.8, theft, 'again']];
const cutAt = T => CUTS.filter(c => T >= c[0] - 1e-6).at(-1);
window.frame = n => {
  const T = n / FPS, [start, shot, name] = cutAt(T);
  shot(name === 'again' ? T - 15 : T - start);
  ctx.clearRect(0, 0, W, H); ctx.drawImage(stage.renderer.domElement, 0, 0);
  title('ارجع!', T - 4.75, 1.3, .265, 220, '#ffffff', '#1546c8', -.06);
  if (T < 12.8) hearts(T - 11.95);
  title('بالصحّة', T - 12.0, .8, .17, 190, '#ffd447', '#6b2a6e', .04);
};
// self-check: where a thing lands on screen, as fractions of the frame (used by check.mjs)
window.probe = n => {
  window.frame(n);
  const at = o => { const p = o.clone().project(cam); return [(p.x + 1) / 2, (1 - p.y) / 2]; };
  const K = khttaf.group, headPos = khttaf.parts.head.getWorldPosition(V());
  return { shot: cutAt(n / FPS)[2], head: at(headPos), headTop: at(headPos.clone().add(V(0, 1.02, 0))), headR: at(headPos.clone().add(V(1.02, 0, 0)))[0] - at(headPos)[0],
    gull: (() => { const b = new THREE.Box3().setFromObject(gull.group, true); const a = at(V(b.min.x, b.min.y, b.max.z)), c = at(V(b.max.x, b.max.y, b.max.z)); return [a[0], c[1], c[0], a[1]]; })(),
    faceTurn: K.rotation.y + khttaf.parts.head.rotation.y };
};
window.names = Array.from({ length: 450 }, (_, n) => cutAt(n / FPS)[2]);
window.outCanvas = out; window.canvas = 'out';
await document.fonts.load('900 200px C', 'ارجع بالصحة');
document.title = 'ready';
