// Stills: ?view=hero | sheet | before
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createKhttaf } from './khttaf.js';

const view = new URLSearchParams(location.search).get('view') || 'hero';
const [W, H] = view === 'hero' ? [1080, 1920] : view === 'sheet' ? [2400, 1600] : [1920, 1500];
const renderer = canvas => {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(devicePixelRatio); r.setSize(W, H);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.NeutralToneMapping; return r;
};
const fg = renderer(document.getElementById('fg'));
const label = (text, x, y, size, color = '#1c2233', extra = '') => {
  const d = document.createElement('div'); d.textContent = text;
  d.style.cssText = `left:${x}px;top:${y}px;font-size:${size}px;color:${color};${extra}`;
  document.getElementById('l').append(d);
};

// soft studio panels for reflections; the big one sits high so its highlight stays above the eyes
const env = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x3b4256);
  const panel = (w, h, pos, color, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m);
  };
  panel(6, 3, [-4, 9, .8], 0xffffff, 2.2);
  panel(1.2, 7, [8, 1, -4], 0xbcd4ff, 2.6);
  panel(1.2, 7, [-8, 0, -4], 0xbcd4ff, 1.6);
  return new THREE.PMREMGenerator(fg).fromScene(s, .03).texture;
})();

function makeScene(shadowGround = true) {
  const s = new THREE.Scene(); s.environment = env; s.environmentIntensity = .55;
  s.add(new THREE.HemisphereLight(0xe4eeff, 0xa88a6c, 1.05));
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.1); sun.position.set(-6, 11, 9);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 11, bottom: -5, far: 40 }); s.add(sun);
  const fill = new THREE.DirectionalLight(0xdbe6ff, .45); fill.position.set(7, 3, 6); s.add(fill);
  for (const [x, k] of [[7, 2.6], [-8, 1.6]]) { const rim = new THREE.DirectionalLight(0xa9c8ff, k); rim.position.set(x, 6, -8); s.add(rim); }
  if (shadowGround) {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .3 }));
    g.rotation.x = -Math.PI / 2; g.receiveShadow = true; s.add(g);
  }
  return s;
}
// tight dark contact patch under each shoe
const blob = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 10, 64, 64, 64);
  r.addColorStop(0, 'rgba(20,14,8,.6)'); r.addColorStop(1, 'rgba(20,14,8,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
})();
function contact(k) {
  k.group.updateWorldMatrix(true, true);
  for (const leg of [k.parts.legL, k.parts.legR]) {
    const p = leg.localToWorld(new THREE.Vector3(0, -2.2, .2));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.1), new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(p.x, .005, p.z); k.group.parent.add(m);
  }
}
const camera = (aspect, fov, pos, target) => {
  const c = new THREE.PerspectiveCamera(fov, aspect, .5, 200); c.position.set(...pos); c.lookAt(...target); return c;
};

// ---- set: a sunny street, drawn on the back canvas and softened so the character owns the frame
function street(cam) {
  const bg = renderer(document.getElementById('bg')), s = makeScene(false);
  const sky = document.createElement('canvas'); sky.width = 4; sky.height = 512;
  const g = sky.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#2f86e8'); gr.addColorStop(.45, '#8fcaf6'); gr.addColorStop(.62, '#f4ead6'); g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
  s.background = new THREE.CanvasTexture(sky); s.background.colorSpace = THREE.SRGBColorSpace;
  const mats = {};
  const box = (w, h, d, color, x, y, z, r = .12) => {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mats[color] ||= new THREE.MeshStandardMaterial({ color, roughness: .9 }));
    m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; s.add(m); return m;
  };
  box(80, .4, 90, 0xc9a77f, 0, -.22, -20);
  for (let i = -8; i <= 8; i++) for (let j = -14; j <= 5; j++)
    box(1.9, .05, 1.9, [0xd6b48b, 0xceab82, 0xddbd95][(i * i + j * 3 + 300) % 3], i * 2 + (j & 1), -.03, j * 2, .02);
  const house = (x, z, w, h, wall, trim) => {
    box(w, h, 3, wall, x, h / 2, z);
    box(w + .4, .45, 3.4, trim, x, h + .1, z);
    for (let cx = -w / 2 + 1.1; cx < w / 2 - .5; cx += 1.9) for (let cy = 3.6; cy < h - .8; cy += 2.4) {
      box(1.15, 1.5, .25, 0xfbf3e2, x + cx, cy, z + 1.5); box(.85, 1.2, .25, 0x33506e, x + cx, cy, z + 1.58);
      box(1.35, .18, .5, trim, x + cx, cy - .85, z + 1.65);
    }
    box(1.7, 2.7, .3, trim, x, 1.35, z + 1.55);
    box(w * .8, .25, 1.3, trim, x, 3.0, z + 1.9);
  };
  house(-8.2, -15, 7, 11, 0xf2d9b0, 0x2e8f86);
  house(0, -22, 9, 9, 0xe7a88a, 0x8a4b45);
  house(8.4, -16, 7, 13, 0xf4ead8, 0x3f6fb5);
  house(-16, -12, 7, 8, 0xd9b8a0, 0x7a5a48);
  house(17, -13, 7, 9, 0xecc98e, 0x8c5a3c);
  for (const x of [-4.6, 4.8]) { // trees in planters
    box(1.3, .9, 1.3, 0x9a6247, x, .45, -9); box(.3, 2, .3, 0x6e4a36, x, 1.8, -9);
    box(2.1, 1.7, 1.9, 0x4f9a52, x, 3.3, -9, .7); box(1.4, 1.2, 1.4, 0x68b35e, x + .25, 4.3, -8.9, .55);
  }
  for (let i = 0; i < 17; i++) { // bunting
    const x = -8 + i, y = 8.4 - .9 * Math.sin(Math.PI * i / 16);
    const f = new THREE.Mesh(new THREE.ConeGeometry(.34, .7, 3), new THREE.MeshStandardMaterial({ color: [0xe4574c, 0xf2c14e, 0x3f7fd6, 0xf4f1ea][i % 4] }));
    f.rotation.x = Math.PI; f.position.set(x, y - .4, -10); s.add(f);
  }
  bg.render(s, cam);
  bg.domElement.style.filter = 'blur(4px) saturate(1.05)';
  bg.domElement.style.transform = 'scale(1.012)';
}

export const HERO_POSE = {
  armR: { pitch: .12, roll: .2, twist: -.3, elbow: [1.75, 0], hand: 'thumb' },   // thumbs up, screen left
  armL: { roll: .68, elbow: [.1, -1.3], hand: 'fist' },                                     // hand on hip
  legL: { roll: .07, yaw: .14 }, legR: { roll: .07, yaw: .1 },
  head: [.03, -.05, -.07], torso: [0, -.02, .012],
};

if (view === 'hero') {
  const cam = camera(W / H, 24, [-3.4, 4.0, 20.6], [-.12, 3.45, 0]);
  street(cam);
  const s = makeScene(), k = createKhttaf(THREE, { expression: 'cool', pose: HERO_POSE });
  k.group.rotation.y = -.06; s.add(k.group); contact(k);
  fg.render(s, cam);
}

if (view === 'sheet') {
  document.body.style.background = 'linear-gradient(#aebbd2,#dbe2ee)';
  fg.setScissorTest(true);
  const cell = (x, y, w, h, s, cam) => { fg.setViewport(x, H - y - h, w, h); fg.setScissor(x, H - y - h, w, h); fg.render(s, cam); };
  [['من الأمام', 0], ['ثلاثة أرباع', -.7], ['من الجانب', -Math.PI / 2], ['من الخلف', Math.PI]].forEach(([name, rot], i) => {
    const s = makeScene(false), k = createKhttaf(THREE, { expression: 'normal', pose: { legL: { roll: .03 }, legR: { roll: .03 }, armL: { roll: .1 }, armR: { roll: .1 } } });
    k.group.rotation.y = rot; s.add(k.group); contact(k);
    cell(i * 600, 90, 600, 960, s, camera(600 / 960, 21, [0, 4.2, 19.2], [0, 3.25, 0]));
    label(name, i * 600 + 300, 1030, 40);
  });
  [['عادي', 'normal'], ['فرحان', 'happy'], ['واثق / معصّب', 'cool'], ['مصدوم', 'shocked'], ['زعلان', 'sad'], ['يضحك', 'laugh']].forEach(([name, ex], i) => {
    const s = makeScene(false), k = createKhttaf(THREE, { expression: ex });
    k.group.rotation.y = -.12; s.add(k.group);
    cell(i * 400 + 8, 1110, 384, 400, s, camera(384 / 400, 17, [0, 5.4, 12.6], [0, 5.02, 0]));
    label(name, i * 400 + 200, 1515, 36);
  });
  label('خطّاف | الشكل الجديد', W / 2, 2, 64);
}

if (view === 'before') {
  document.body.style.background = 'linear-gradient(#aebbd2,#dbe2ee)';
  fg.setScissorTest(true);
  // the current video look, rebuilt from the frame: hard flat boxes, ball head, two blue strings
  function classic() {
    const g = new THREE.Group();
    const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: .75 });
    const box = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); };
    for (const s of [-1, 1]) {
      box(.98, 2.0, 1, 0x16171c, s * .5, 1.3, 0);
      box(1.0, .2, 1.3, 0xf2f2f2, s * .5, .1, .12); box(1.0, .2, 1.3, 0x1b55e0, s * .5, .3, .12);
      box(.98, 2.0, 1, 0xf1f1f4, s * 1.53, 3.3, 0); box(.9, .35, .9, 0x0c0c10, s * 1.53, 2.14, 0);
      box(.07, 1.15, .05, 0x1b55e0, s * .3, 3.6, .53);
    }
    box(2.04, 2.04, 1.04, 0xf1f1f4, 0, 3.31, 0); box(.3, 2.0, .05, 0x1b1c22, 0, 3.31, .52);
    const k = createKhttaf(THREE, { expression: 'cool' }); // same ball head and eyes
    const head = k.parts.head; head.position.set(0, 5.38, 0); g.add(head);
    return g;
  }
  const cam = () => camera(960 / 1340, 23, [-3.6, 4.2, 20], [0, 3.4, 0]);
  const cell = (i, s) => { fg.setViewport(i * 960, H - 1500, 960, 1340); fg.setScissor(i * 960, H - 1500, 960, 1340); fg.render(s, cam()); };
  // right = before (read right to left)
  const a = makeScene(), old = classic(); old.rotation.y = -.06; a.add(old); cell(1, a);
  const b = makeScene(), k = createKhttaf(THREE, { expression: 'cool', pose: HERO_POSE }); k.group.rotation.y = -.06; b.add(k.group); contact(k); cell(0, b);
  label('قبل', 1440, 20, 90); label('بعد', 480, 20, 90, '#0f4fd0');
  const im = new Image(); im.src = '/frame.jpg';
  im.style.cssText = 'position:absolute;left:1640px;top:190px;width:250px;height:250px;object-fit:cover;object-position:62% 70%;border:6px solid #fff;border-radius:16px';
  await im.decode(); document.body.append(im);
  label('من الفيديو الحالي', 1765, 455, 30);
}
await document.fonts.ready;
document.title = 'ready';
