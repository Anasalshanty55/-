// The 15 s story: timing, acting, camera, titles. node render.mjs film <dir> 0-449 [scale]
import * as THREE from 'three';
import { createStage } from './stage.js';
import * as places from './places.js';
import * as cast from './cast.js';
import { createKhttaf } from '../khttaf-character/khttaf.js';

const FPS = 30, SCALE = +(new URLSearchParams(location.search).get('s') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE);
const stage = createStage(W, H, document.getElementById('gl'));
const out = document.createElement('canvas'); out.id = 'out'; out.width = W; out.height = H;
const ctx = out.getContext('2d');
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { sin, cos, abs, PI, min, max, floor, sqrt, asin } = Math;

// ---------- curves ----------
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const back = x => { x = clamp(x) - 1; return 1 + x * x * (2.9 * x + 1.9); }; // overshoot
const lerp = (a, b, k) => a + (b - a) * k;
const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : lerp(a, b, k);
// keys [[t, value, ease?]] ; value number or array
function kf(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const [t0, v0] = keys[i - 1], [t1, v1, e = ease] = keys[i];
    return mix(v0, v1, e((t - t0) / (t1 - t0)));
  }
  return keys.at(-1)[1];
}
const step = (t, keys) => keys.reduce((v, [k, x]) => t >= k ? x : v, keys[0][1]);
const blinkAt = (t, times) => times.reduce((v, b) => max(v, 1 - abs(t - b) / .09), 0);

// ---------- sets ----------
const sets = {};
for (const n of ['seaside', 'market', 'rooftop']) {
  const pl = places[n](THREE), s = stage.scene(pl);
  const sun = pl.children.find(c => c.isDirectionalLight && c.castShadow);
  s.add(sun.target);
  sets[n] = { pl, s, sun, base: sun.position.clone() };
}

// ---------- cast ----------
const khttaf = createKhttaf(THREE);
const vendor = cast.createVendor(THREE), gull = cast.createGull(THREE), nest = cast.createNest(THREE);
const cone = cast.createCone(THREE), cone2 = cast.createCone(THREE);
const chicks = [0, 1, 2].map(i => cast.createChick(THREE, i));
for (const c of [cone, cone2]) c.parts.cone.scale.set(1.15, 1.45, 1.15); // readable when empty
gull.parts.wingL.parent.traverse(o => { if (o.isMesh && o.material.color.getHex() === 0x858d96) o.material.emissive.set(0x27303a); }); // wing underside read near black
const scoop = cone.parts.scoop, scoop2 = cone2.parts.scoop;
vendor.group.position.set(2.5, 0, -3.2);
gull.group.scale.setScalar(.88); gull.group.rotation.order = 'YXZ';
nest.group.position.set(2.6, 2, -.6);
const oranges = Array.from({ length: 9 }, () => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(.36, 24, 16), new THREE.MeshStandardMaterial({ color: 0xf28c18, roughness: .55 }));
  m.castShadow = true; return m;
});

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
}
// planted-foot gait: distance travelled drives the legs, so the stance shoe does not slide
const LEG = 2.28;
function gait(dist, stride) {
  const legs = [], lift = []; let drop = 0;
  for (const off of [0, 1]) {
    const ph = ((dist / stride + off) % 2 + 2) % 2, i = off;
    const stance = ph < 1, u = ph % 1;
    const z = stance ? stride * (.5 - u) : stride * (ease(u) - .5);
    legs[i] = asin(z / LEG); lift[i] = stance ? 0 : sin(u * PI) * .75;
    if (stance) drop = -(LEG - sqrt(LEG * LEG - z * z));
  }
  return { legs, lift, drop };
}
const handPos = arm => { const h = khttaf.parts[arm].children.find(c => c.isGroup); h.updateWorldMatrix(true, false); return h.localToWorld(V(0, -.28, .06)); };
const grip = () => { gull.group.updateMatrixWorld(true); return gull.parts.grip.getWorldPosition(V()); };

function putGull(pos, yaw, { flap = null, t = 0, tilt = 0, head: h = [0, 0, 0], expr = 'sneaky', beak = 0 } = {}) {
  gull.setExpression(expr);
  gull.group.position.copy(pos); gull.group.rotation.set(tilt, yaw, 0);
  const P = gull.parts;
  if (flap === null) gull.fold(1);
  else {
    gull.fold(0);
    const a = sin(t * flap * PI * 2);
    P.wingL.rotation.z = a * .65 + .1; P.wingR.rotation.z = -a * .65 - .1;
    const b = sin(t * flap * PI * 2 - 1);
    P.wingTipL.rotation.z = b * .4; P.wingTipR.rotation.z = -b * .4;
    gull.group.position.y -= a * .18;
    P.wingL.rotation.x = P.wingR.rotation.x = .6; P.wingL.scale.z = P.wingR.scale.z = 1.6;
  }
  P.legL.rotation.x = P.legR.rotation.x = flap === null ? 0 : .9;
  P.head.rotation.set(...h); P.tail.rotation.x = sin(t * 7) * .1;
  P.beakBottom.rotation.x += beak;
}
function putCone(c, hand, tiltX = 0, tiltZ = 0, on = true) {
  c.group.position.copy(hand).add(V(0, .18, .1)); c.group.rotation.set(tiltX, 0, tiltZ);
  c.parts.scoop.visible = on; c.group.updateMatrixWorld(true);
}
const coneTop = c => c.group.localToWorld(V(0, .45, 0));

const cam = new THREE.PerspectiveCamera(30, 9 / 16, 1, 300);
function shoot(set, pos, target, { fov = 30, focus, amount = 9, exposure, t = 0, shake = 0 } = {}) {
  cam.fov = fov; cam.updateProjectionMatrix();
  cam.position.set(pos[0] + sin(t * 2.1) * .05 + sin(t * 61) * shake, pos[1] + sin(t * 1.7) * .04 + cos(t * 53) * shake, pos[2]);
  cam.lookAt(...target);
  set.pl.userData.update.call(set.pl.userData, t);
  stage.render(set.s, cam, { focus: focus ?? cam.position.distanceTo(V(...target)), amount, exposure: exposure ?? set.pl.userData.exposure });
}
function enter(set, ...things) {
  for (const s of Object.values(sets)) for (const o of [khttaf.group, vendor.group, gull.group, nest.group, cone.group, cone2.group, scoop, scoop2, ...chicks.map(c => c.group), ...oranges]) s.s.remove(o);
  set.s.add(khttaf.group, ...things);
}

// ---------- shot 1 and 6: the corniche theft (one function, so the last frame flows into the first) ----------
const LICK = { pitch: .42, roll: -.22, twist: .25, elbow: [1.75, 0], hand: 'fist' };
function coastA(t) { // t<0 is the end of the film
  const set = sets.seaside;
  enter(set, vendor.group, gull.group, cone.group, scoop);
  const grab = .5;
  const lean = kf(t, [[-2.2, 0], [-.75, .02], [-.3, -.06], [.3, .17], [grab, .2], [grab + .2, -.16, back], [1.25, -.05], [1.5, .1], [2.4, .02]]);
  const hx = kf(t, [[-2.2, 0], [-.4, -.08], [.25, .2], [grab, .22], [grab + .2, -.2, back], [1.15, -.12], [1.4, .38, back], [1.75, .38], [2.0, -.22, back]]);
  const hy = kf(t, [[-2.2, 0], [-1.85, -.55], [-1.55, -.55], [-1.2, .55], [-.9, .5], [-.6, 0], [grab, 0], [grab + .25, -.6, back], [1.15, -.75], [1.4, -.2], [1.8, -.2], [2.05, -.7, back]]);
  const armR = { ...LICK, pitch: kf(t, [[-2.2, .12], [-.5, .12], [.3, .42], [grab, .42], [grab + .2, .6, back], [1.5, .3]]),
    roll: kf(t, [[grab, -.22], [grab + .2, -.05], [1.4, -.22]]) };
  const joy = max(0, 1 - abs(t + 1.85) / .35); // delighted hop with the new cone
  const armL = { roll: kf(t, [[-2.2, .15], [-.4, .2], [.2, .45], [grab, .35], [grab + .2, 1.05, back], [1.3, .35], [2, .25], [2.3, .55, back]]),
    pitch: kf(t, [[grab, 0], [grab + .2, .5], [1.4, 0]]), elbow: [kf(t, [[grab, .25], [grab + .2, 1.2], [2, .5], [2.3, 1.6, back]]), 0], hand: t > grab && t < 1.3 ? 'open' : 'fist' };
  if (joy > 0) { armL.roll += joy * .9; armL.pitch += joy * .6; armL.elbow = [lerp(armL.elbow[0], 1.9, joy), 0]; armL.hand = 'thumb'; }
  const hop = (t > grab && t < grab + .35 ? sin((t - grab) / .35 * PI) * .45 : 0) + joy * abs(sin((t + 2.2) * 9)) * .4;
  act({ x: -.2, z: 2, yaw: kf(t, [[grab, .08], [grab + .3, -.12], [2.4, -.3]]), lean, head: [hx, hy, kf(t, [[-.6, .0], [.25, -.12], [grab + .2, .06]])],
    roll: sin(t * 2.6) * .012, armR, armL, y: hop, legs: [hop * .35, -hop * .35],
    squash: kf(t, [[-2.2, 0], [grab - .08, 0], [grab, .06], [grab + .15, -.05], [grab + .4, .02], [grab + .55, 0]]) + sin(t * 4) * .004 });
  const expr = step(t, [[-9, 'happy'], [-1.95, 'normal'], [-.55, 'happy'], [grab, 'shocked'], [1.35, 'sad'], [2.0, 'cool']]);
  setFace(expr, blinkAt(t, [-1.0, 1.55, 1.78]), kf(t, [[-1.9, 0], [-1.75, -8], [-1.35, -8], [-1.15, 8], [-.8, 8], [-.65, 0]]), t > 1.35 && t < 1.9 ? 5 : 0);
  const hand = handPos('armR');
  putCone(cone, hand, .05, -.06);
  const top = coneTop(cone);
  const has = t >= grab - .02;
  // gull: swoops from upper right, takes the scoop, leaves upper left
  const path = kf(t, [[-2.2, [13, 11, 2]], [-.9, [8, 9.4, 2.6]], [0, [2.1, 7.0, 1.6]], [grab, [.4, 4.9, 2.4], x => x * x * (1.6 - .6 * x)],
    [grab + .45, [-2.4, 7.2, 2.6], x => 1 - (1 - x) ** 2], [1.5, [-4.6, 9.4, 0]], [2.4, [-9, 12, -6]]]);
  const yaw = kf(t, [[.2, -1.35], [grab, -1.05], [grab + .5, -1.9]]);
  putGull(V(...path), yaw, { flap: 3.1, t: t + 9, tilt: kf(t, [[0, .3], [grab - .22, 1.1], [grab + .05, 1.05], [grab + .35, -.3]]), expr: 'sneaky', beak: t > grab - .25 && t < grab ? .35 : has ? .22 : 0 });
  // pull the bird so that its beak meets the scoop exactly at the grab
  const k = ease(1 - abs(t - grab) / .3);
  if (k > 0) gull.group.position.add(top.clone().add(V(0, .1, 0)).sub(grip()).multiplyScalar(k));
  scoop.position.copy(has ? grip() : top); scoop.rotation.set(has ? sin(t * 9) * .15 : 0, 0, has ? .2 : -.04);
  scoop.scale.setScalar(1);
  sets.seaside.s.add(scoop);
  vendorIdle(t, 'happy', t > grab + .1);
  const z = kf(t, [[-2.2, 24.5], [0, 22], [grab, 20.5], [grab + .25, 19.3, back], [2.4, 20.5]]);
  shoot(set, [1.1, 6.1, z], [-.25, 4.65, 1.5], { amount: 16, t, shake: t > grab && t < grab + .25 ? .07 : 0 });
}
function vendorIdle(t, expr, react) {
  const P = vendor.parts; vendor.setExpression(react ? 'surprised' : expr);
  P.torso.rotation.set(0, sin(t * 1.6) * .06, sin(t * 2.2) * .03);
  P.head.rotation.set(sin(t * 2.4) * .05, sin(t * 1.3) * .2 - (react ? .4 : 0), 0);
  P.armL.rotation.set(-.15 - sin(t * 3) * .08, 0, .12); P.armR.rotation.set(-.15, 0, -.12 - (react ? .5 : 0));
  P.forearmL.rotation.x = -.5 - sin(t * 3) * .2; P.forearmR.rotation.x = -.3;
  P.eyeL.scale.y *= P.eyeR.scale.y = 1 - .9 * blinkAt((t + 9) % 1.9, [1.2]);
  P.eyeL.scale.y = P.eyeR.scale.y;
}

// ---------- shot 2: the vendor points, KHTTAF takes off ----------
function coastB(t) { // 0..1.8
  const set = sets.seaside;
  enter(set, vendor.group, gull.group, cone.group);
  const run = max(0, t - 1.02), dist = run * run * 11 / (run + .35), yawRun = -1.75;
  const g = gait(dist, 1.9), on = ease(run / .18);
  const x = -.2 + sin(yawRun) * dist, z = 1.6 + cos(yawRun) * dist;
  act({ x, z, y: g.drop * on + (run > 0 ? abs(sin(dist / 1.9 * PI)) * .1 : 0),
    yaw: kf(t, [[0, -.2], [.25, .85, back], [.55, .85], [.9, yawRun, back]]),
    lean: kf(t, [[0, 0], [.6, -.04], [.88, -.18], [1.05, .34, back], [1.8, .24]]),
    head: [kf(t, [[0, 0], [.25, -.1], [.7, .05], [.9, -.1]]), kf(t, [[0, -.5], [.3, .15, back], [.55, .1], [.75, -.55, back], [1.1, 0]]), kf(t, [[.25, 0], [.4, .1], [.7, 0]])],
    squash: kf(t, [[0, 0], [.65, 0], [.9, .12], [1.08, -.07], [1.25, 0]]),
    legs: run > 0 ? g.legs.map(v => v * on) : [0, 0], lift: run > 0 ? g.lift.map(v => v * on) : [0, 0],
    armR: run > 0 ? { pitch: .2 - sin(dist / 1.9 * PI) * .75, roll: .2, elbow: [1.5, 0] } : { pitch: kf(t, [[0, .3], [.75, .3], [.95, -.8, back]]), roll: .15, elbow: [1.2, 0] },
    armL: run > 0 ? { pitch: .2 + sin(dist / 1.9 * PI) * .9, roll: .18, elbow: [1.5, 0] } : { pitch: kf(t, [[0, 0], [.75, .1], [.95, .9, back]]), roll: .25, elbow: [1.4, 0] } });
  setFace(step(t, [[0, 'sad'], [.28, 'shocked'], [.62, 'cool']]), blinkAt(t, [.22, .6]));
  putCone(cone, handPos('armR'), run > 0 ? .5 : .05, -.1, false);
  putGull(V(...kf(t, [[0, [-3.5, 8.6, -2]], [1.8, [-9.5, 9.3, -5], x => x]])), -1.75, { flap: 3, t, expr: 'sneaky', beak: .22 });
  scoop.visible = true; scoop.position.copy(grip()); scoop.scale.setScalar(1); set.s.add(scoop);
  // vendor: double take, then a big point
  vendorIdle(t, 'happy', t > .1);
  const P = vendor.parts, up = kf(t, [[0, 0], [.12, -.15], [.42, 1, back], [1.8, 1]]);
  P.armR.rotation.set(-.15 - .25 * up, 0, -.15 - 1.85 * up + sin(t * 14) * .07 * up); P.forearmR.rotation.set(-.15, 0, 0);
  P.head.rotation.set(-.08, -.5 * up, 0); P.torso.rotation.set(0, -.15 * up, .08 * up);
  shoot(set, [-7.5 - t * .5, 7.6, 31 - t * .8], [.7 - ease((t - 1.05) / .75) * 1.6, 4.1, -.6], { amount: 7, t: t + 2.4 });
}

// ---------- shot 3: the market chase ----------
function chase(t) { // 0..3.4
  const set = sets.market;
  enter(set, gull.group, cone.group, ...oranges);
  const speed = 8.2, dist = speed * t, kz = -31 + dist, stride = 2.1;
  const g = gait(dist, stride);
  const hopT = (t - 1.82) / .62, air = hopT > 0 && hopT < 1, up = air ? sin(hopT * PI) : 0;
  const swing = sin(dist / stride * PI);
  set.sun.position.copy(set.base).add(V(0, 0, kz)); set.sun.target.position.set(0, 0, kz); set.sun.target.updateMatrixWorld();
  const x = sin(t * 1.9) * .55;
  act({ x, z: kz, y: air ? up * 2.3 : g.drop + abs(swing) * .1, yaw: cos(t * 1.9) * .1,
    lean: air ? .1 : .24 + abs(swing) * .03, roll: -cos(t * 1.9) * .07, twist: swing * .14,
    head: [kf(t, [[0, -.12], [2.55, -.12], [2.9, -.42, back]]), kf(t, [[0, 0], [1.25, 0], [1.45, .55, back], [1.75, 0]]), 0],
    legs: air ? [lerp(g.legs[0], .85, ease(up * 2)), lerp(g.legs[1], -.65, ease(up * 2))] : g.legs, lift: air ? [up * .35, up * .2] : g.lift,
    squash: kf(t, [[1.7, 0], [1.81, .11], [1.95, -.07], [2.2, 0], [2.42, 0], [2.48, .14], [2.65, -.03], [2.8, 0]]),
    armR: { pitch: air ? 2.1 : .15 - swing * .95, roll: air ? .55 : .2, elbow: [air ? .4 : 1.55, 0] },
    armL: { pitch: air ? 2.3 : .15 + swing * .95, roll: air ? .55 : .2, elbow: [air ? .35 : 1.55, 0], hand: air ? 'open' : 'fist' } });
  setFace(step(t, [[0, 'cool'], [1.3, 'shocked'], [2.5, 'cool']]), blinkAt(t, [.7, 2.75]), t > 1.3 && t < 1.75 ? 6 : 0, t > 2.8 ? -6 : 0);
  putCone(cone, handPos('armR'), .35, -.1 + swing * .12, false);
  // oranges tumble off a stall into the lane; he hurdles them
  const oz = -31 + speed * 2.12;
  oranges.forEach((o, i) => {
    const u = max(0, t - .85 - i * .055), px = 4.6 - min(u * (6.4 - i * .35), 7.3 - i * .52);
    const fall = u < .42 ? 2.9 - 2.54 * (u / .42) ** 2 : .36 + abs(sin((u - .42) * 7)) * max(0, 1 - (u - .42) * 1.1) * .8;
    o.visible = t > .85 + i * .055; o.position.set(px, fall, oz + sin(i * 2.4) * .8); o.rotation.z = u * 7;
  });
  const lead = kf(t, [[0, 6.5], [1.2, 5.2], [2.3, 4.5], [3.4, 1.5]]);
  const gp = V(sin(t * 2.7 + 1) * 1.05, kf(t, [[0, 6.3], [1.5, 6.6], [2.4, 6.4], [3.4, 11.8, x => x * x]]) + max(0, 1 - abs(t - 2.1) / .5) * 1.3, kz + lead);
  const peek = kf(t, [[.4, 0], [.7, 1, back], [1.5, 1], [1.8, 0]]);
  putGull(gp, sin(t * 2.7) * .35, { flap: 3.2, t, tilt: kf(t, [[2.3, .05], [2.9, -.5]]), head: [.15 * peek, .5 * peek * sin(t * 5), .25 * peek], expr: t > .5 && t < 1.7 ? 'happy' : 'sneaky', beak: .22 });
  scoop.visible = true; scoop.position.copy(grip()); scoop.scale.setScalar(1); set.s.add(scoop);
  const cz = kz + kf(t, [[0, 27], [1.6, 25], [2.6, 23], [3.4, 20]]);
  shoot(set, [-1.2 + t * .45, kf(t, [[0, 5.2], [2.4, 6.2], [3.4, 4.2]]), cz], [x * .4, kf(t, [[0, 4.5], [2.5, 4.6], [3.4, 6.4]]), kz + 1], { amount: 13, t: t + 4, shake: .018 + (t > 2.42 && t < 2.6 ? .06 : 0) });
}

// ---------- shots 4 and 5: the roof and the nest ----------
const slots = [[1.9, -.15], [2.75, -.05], [3.4, -.75]];
function brood(t, fed) {
  chicks.forEach((c, i) => {
    const P = c.parts, [x, z] = slots[i], w = t * (fed ? 11 : 8) + i * 2.1, peep = max(0, sin(w));
    c.setExpression(fed ? 'happy' : 'hungry');
    c.group.position.set(x, 2.22 + (fed ? abs(sin(w * .75)) * .35 : peep * .14), z);
    c.group.rotation.set(0, -.35 - i * .12, sin(w * .5) * .1);
    P.head.rotation.set(fed ? -.1 : -.25 - peep * .15, sin(t * 2 + i) * .18, sin(w * .37) * .12);
    P.beakBottom.rotation.x = fed ? .15 : .15 + peep * .55; P.beakTop.rotation.x = fed ? 0 : -peep * .22;
    P.wingL.rotation.z = fed ? abs(sin(w)) * .8 : peep * .35; P.wingR.rotation.z = -P.wingL.rotation.z;
    P.eyeL.scale.y *= 1 - .9 * blinkAt((t + i * .5) % 1.7, [1.1]); P.eyeR.scale.y = P.eyeL.scale.y;
  });
}
function roofA(t) { // 0..2.2
  const set = sets.rooftop;
  enter(set, gull.group, cone.group, nest.group, ...chicks.map(c => c.group));
  // vault over the parapet, then stomp towards the nest
  const v = ease(t / .6), walk = max(0, t - .82), total = 3.4;
  const dist = total * ease(walk / 1.05), g = gait(dist, 1.35), moving = walk > 0 && walk < 1.05;
  const from = V(.1, 0, -3.4), to = V(-.9, 0, 1), pos = t < .82 ? V(from.x, 0, lerp(-6.6, from.z, v)) : from.clone().lerp(to, dist / total);
  const y = t < .6 ? kf(t, [[0, -2.6], [.34, 2.3, x => 1 - (1 - x) ** 2], [.6, 0, x => x * x]]) : moving ? g.drop + abs(sin(dist / 1.35 * PI)) * .12 : 0;
  const pant = t > .6 && t < 1.0 ? sin((t - .6) * 16) * .05 : 0, sw = sin(dist / 1.35 * PI), reach = ease((t - 1.72) / .35);
  act({ x: pos.x, z: pos.z, y, yaw: kf(t, [[0, 0], [.8, 0], [1.1, .55], [1.85, .7], [2.2, .85]]),
    lean: (t < .6 ? .2 : .06) + pant + reach * .1, head: [t < 1.0 ? .25 - pant * 3 : -.02, kf(t, [[.6, 0], [.8, .5, back], [1.4, .2]]), 0],
    legs: t < .6 ? [sin(v * PI) * .9, sin(v * PI) * .3] : moving ? g.legs : [0, 0], lift: t < .6 ? [sin(v * PI) * .3, 0] : moving ? g.lift.map(a => a * .6) : [0, 0],
    squash: kf(t, [[.5, 0], [.62, .16], [.8, -.04], [.92, 0]]),
    armR: t < .6 ? { pitch: 1.5, roll: .35, elbow: [.7, 0], hand: 'open' } : { pitch: -sw * .4 + .1, roll: .14, elbow: [1.15, 0] },
    armL: t < .6 ? { pitch: 1.5, roll: .35, elbow: [.7, 0], hand: 'open' } : { pitch: sw * .6 + reach * 1.45, roll: .18 - reach * .1, elbow: [lerp(1.0, .25, reach), 0], hand: reach > .4 ? 'open' : 'fist' } });
  setFace(step(t, [[0, 'shocked'], [.55, 'sad'], [1.0, 'cool']]), blinkAt(t, [.85]), t > .8 && t < 1.2 ? 8 : 0);
  putCone(cone, handPos('armR'), .1 + pant, -.1, false);
  // gull lands behind the nest and drops the scoop to the chicks
  const land = ease(t / .85), gp = V(...kf(t, [[0, [6.5, 7.5, -3]], [.85, [3.5, 2.55, -2]]]));
  putGull(gp, -.55, { flap: t < .85 ? 3.4 : null, t, tilt: t < .85 ? -.35 * land : kf(t, [[.85, 0], [1.15, .35], [1.5, 0]]),
    head: [kf(t, [[.85, 0], [1.2, .5, back], [1.7, 0]]), t > 1.7 ? .3 : 0, 0], expr: 'soft', beak: t < 1.3 ? .22 : 0 });
  brood(t, false);
  const drop = ease((t - 1.15) / .3);
  scoop.visible = true; scoop.position.copy(grip().lerp(V(2.35, 2.75, .35), drop)); scoop.scale.setScalar(1); set.s.add(scoop);
  shoot(set, [6.2 - t * .7, 9.4 - t * .2, 26 - t * 1.4], [.1, 3.7, -1.2], { amount: 10, t: t + 7.6, exposure: 1.32, shake: t > .6 && t < .75 ? .06 : 0 });
}
function roofB(t) { // 0..3.0
  const set = sets.rooftop;
  enter(set, gull.group, cone.group, nest.group, ...chicks.map(c => c.group));
  const give = ease((t - 1.35) / .6), letGo = t > 1.95, fed = t > 2.0;
  const look = kf(t, [[.8, 0], [1.0, 1, back], [1.28, 1], [1.5, 0]]); // glance down at his cone
  const joy = t > 2.15 ? abs(sin((t - 2.15) * 7.5)) * .28 * max(0, 1 - (t - 2.15) * .9) : 0;
  const armR = { pitch: kf(t, [[0, .15], [.85, .35], [1.3, .3], [1.45, .05], [1.95, 1.22, back], [2.15, 1.2], [2.6, .2]]),
    roll: kf(t, [[1.3, .1], [1.9, -.12], [2.6, .18]]), twist: .1, elbow: [kf(t, [[0, 1.0], [.9, 1.55], [1.45, 1.6], [1.95, .35, back], [2.2, .4], [2.6, 1.2]]), 0], hand: letGo ? 'open' : 'fist' };
  act({ x: -.9, z: 1, y: joy, yaw: kf(t, [[0, .85], [1.3, .75], [1.9, 1.05], [2.4, .35, back]]),
    lean: kf(t, [[0, .16], [.35, -.05], [.9, .04], [1.35, -.02], [1.95, .2, back], [2.5, 0]]), roll: sin(t * 2.4) * .015,
    head: [lerp(kf(t, [[0, .02], [.5, .2], [1.95, .18], [2.4, -.04]]), .4, look), kf(t, [[0, .15], [.4, -.05], [1.45, 0], [2.3, -.35, back]]), kf(t, [[.35, 0], [.75, .22, back], [1.4, .1], [2.4, -.1]])],
    squash: joy ? -joy * .12 : sin(t * 3.4) * .005, armR,
    armL: { pitch: kf(t, [[0, 1.5], [.45, .2, back], [2.15, .1], [2.5, .9, back]]), roll: kf(t, [[0, .08], [.5, .16], [2.5, .5]]), elbow: [kf(t, [[0, .25], [.5, .3], [2.15, .4], [2.5, 2.0, back]]), 0], hand: t < .4 || t > 2.3 ? 'thumb' : 'fist' } });
  setFace(step(t, [[0, 'cool'], [.38, 'shocked'], [.72, 'sad'], [1.62, 'normal'], [2.05, 'happy'], [2.65, 'laugh']]), blinkAt(t, [.62, 1.2, 1.75]), 0, look > .5 ? 6 : 0);
  putCone(cone, handPos('armR'), .1, -.12, false);
  if (letGo) cone.group.position.lerp(V(1.5, 2.95, .7), ease((t - 1.95) / .3));
  putGull(V(3.5, 2.55, -2), -.65, { t, head: [kf(t, [[0, 0], [1.9, 0], [2.2, .3], [2.5, .05]]), kf(t, [[0, .2], [.4, .45, back], [2, .3]]), kf(t, [[2.0, 0], [2.35, .28, back]])], expr: step(t, [[0, 'scared'], [.9, 'soft'], [2.1, 'happy']]) });
  brood(t + 2.2, fed);
  scoop.visible = true; scoop.position.set(2.35, 2.75, .35); scoop.scale.setScalar(1 - .22 * ease((t - 2.1) / .8)); set.s.add(scoop);
  shoot(set, [kf(t, [[0, -2.6], [3, -.4]]), 6.8, kf(t, [[0, 24], [.5, 21.5], [2, 20.5], [3, 22.5]])], [kf(t, [[0, 1.0], [1.9, 1.15]]), 3.75, 0], { amount: 22, t: t + 9.8, exposure: 1.34 });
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
  if (t < 0 || t > 1.1) return;
  ctx.save(); ctx.scale(W / 1080, H / 1920);
  for (let i = 0; i < 7; i++) {
    const u = t - i * .09; if (u < 0) continue;
    const x = 800 + sin(i * 2.3) * 170 + sin(u * 5 + i) * 25, y = 900 - u * 380 - (i % 3) * 40, r = 30 * back(u / .25) * (1 + (i % 2) * .4);
    ctx.globalAlpha = 1 - ease((u - .6) / .4); ctx.fillStyle = '#ff4f7b'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(x, y + r);
    ctx.bezierCurveTo(x - r * 1.6, y - r * .1, x - r * .8, y - r * 1.25, x, y - r * .45);
    ctx.bezierCurveTo(x + r * .8, y - r * 1.25, x + r * 1.6, y - r * .1, x, y + r);
    ctx.stroke(); ctx.fill();
  }
  ctx.restore();
}

const CUTS = [[0, 'theft'], [2.4, 'point'], [4.2, 'chase'], [7.6, 'roof'], [9.8, 'gift'], [12.8, 'again']];
window.frame = n => {
  const T = n / FPS;
  if (T < 2.4) coastA(T); else if (T < 4.2) coastB(T - 2.4); else if (T < 7.6) chase(T - 4.2);
  else if (T < 9.8) roofA(T - 7.6); else if (T < 12.8) roofB(T - 9.8); else coastA(T - 15);
  ctx.clearRect(0, 0, W, H); ctx.drawImage(stage.renderer.domElement, 0, 0);
  title('ارجع!', T - 4.55, 1.35, .79, 230, '#ffffff', '#1546c8', -.06);
  if (T < 12.8) hearts(T - 11.85);
  title('بالصحّة', T - 11.95, .85, .17, 190, '#ffd447', '#6b2a6e', .04);
};
window.names = Array.from({ length: 450 }, (_, n) => CUTS.reduce((v, [t, name]) => n / FPS >= t ? name : v, ''));
window.canvas = 'out'; window.outCanvas = out;
await document.fonts.load('900 200px C', 'ارجع بالصحة');
document.title = 'ready';
