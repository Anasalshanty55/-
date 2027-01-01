// node sheets-src/render.mjs cast | faces | poses
import * as THREE from 'three';
import { studio } from './studio.js';
import { createKhttaf } from '../src/engine/story/khttaf.js';
import * as C from '../src/engine/story/cast3d.js';

const view = new URLSearchParams(location.search).get('view') || 'cast';
const [W, H] = { cast: [2400, 1900], faces: [2350, 2430], poses: [2400, 2250], lick: [2400, 1620] }[view];
await document.fonts.load('900 40px Cairo', 'خطاف');
const { fg, makeScene, contact } = studio(W, H, document.getElementById('fg'));
fg.setScissorTest(true);
document.body.style.background = 'linear-gradient(#aebbd2,#dbe2ee)';
const label = (text, x, y, size = 38) => { const d = document.createElement('div'); d.textContent = text; d.style.cssText = `left:${x}px;top:${y}px;font-size:${size}px;color:#1c2233`; document.getElementById('l').append(d); };

const kh = (o = {}) => { const k = createKhttaf(THREE, o); k.legLen = 2.2; return k; };
const handOf = (k, s) => k.hand ? k.hand(s) : k.parts[s > 0 ? 'armL' : 'armR'].children.at(-1);
/** put a prop in a hand with a world orientation of our choice (s = -1 is the hand on screen left) */
const hold = (k, s, prop, rot = [0, 0, 0], off = [0, -.25, .1]) => {
  k.group.updateWorldMatrix(true, true);
  const h = handOf(k, s), q = h.getWorldQuaternion(new THREE.Quaternion()).invert();
  q.multiply(k.group.getWorldQuaternion(new THREE.Quaternion())).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
  prop.quaternion.copy(q); prop.position.set(...off); h.add(prop); return prop;
};
const cell = (x, y, w, h, scene, cam) => { fg.setViewport(x, H - y - h, w, h); fg.setScissor(x, H - y - h, w, h); fg.render(scene, cam); };
const cam = (w, h, cy, height, fov = 19, x = 0) => { const c = new THREE.PerspectiveCamera(fov, w / h, .5, 300), d = height / 2 / Math.tan(fov * Math.PI / 360); c.position.set(x, cy + d * .09, d); c.lookAt(x, cy, 0); return c; };
function figure(x, y, w, h, k, { rot = -.25, cy = 4.4, height = 9.4, after, shadow = true, x0 = 0 } = {}) {
  const s = makeScene(false); k.group.rotation.y = rot; s.add(k.group); if (shadow) contact(k); after?.(k, s);
  cell(x, y, w, h, s, cam(w, h, cy, height, 19, x0));
}
const stand = { armL: { roll: .12 }, armR: { roll: .12 } };
const guardSpear = (k) => hold(k, -1, C.PROPS.spear(THREE), [0, 0, 0], [0, -.2, .15]);
const guardPose = { armR: { roll: .22, elbow: [.9, 0] }, armL: { roll: .12 } };
const shieldPose = { armR: { roll: .22, elbow: [.9, 0] }, armL: { roll: .3, elbow: [.9, 0] } };
const shieldSpear = k => { guardSpear(k); hold(k, 1, C.PROPS.shield(THREE), [0, 0, 0], [.15, -.2, .4]); };
const cookPose = { armR: { roll: .3, elbow: [.9, 0] }, armL: { roll: .15 } };
const brush = (k) => { const t = hold(k, -1, C.PROPS.toothbrush(THREE), [0, 0, .12]); t.scale.setScalar(1.15); };

if (view === 'cast') {
  const w = 600, h = 870;
  const rows = [
    [['خطّاف', () => kh({ pose: stand })], ['الفرعون', () => C.createPharaoh(THREE, { pose: stand, expression: 'smug' })], ['الفرعون بالبهارات', () => C.createPharaohOrange(THREE, { pose: stand, expression: 'shocked' })], ['الوزير', () => C.createVizier(THREE, { pose: { armL: { roll: .1, elbow: [1.1, -.5] }, armR: { roll: .1, elbow: [1.1, .5] } }, expression: 'smug' })]],
    [['الحارس', () => C.createGuard(THREE, { pose: guardPose }), { after: guardSpear }], ['الطباخ القديم', () => C.createOldCook(THREE, { pose: cookPose, expression: 'happy' }), { after: brush }], ['التمساح', () => C.createCroc(THREE, { pose: { armL: { pitch: .5 }, armR: { pitch: .5 } }, expression: 'happy' }), { rot: -.75, cy: 3.2, height: 9.4, shadow: false, x0: .7 }]],
  ];
  rows.forEach((r, j) => r.forEach(([name, make, o], i) => {
    const x = i * w, y = 70 + j * 900;
    // KHTTAF keeps the same scale as everyone so heights compare
    figure(x, y, w, h, make(), o); label(name, x + w / 2, y + h - 22, 42);
  }));
  // props cell
  const s = makeScene(false);
  const put = (p, x, y, sc = 1, rz = 0) => { p.position.set(x, y, 0); p.scale.setScalar(sc); p.rotation.set(.12, -.45, rz); s.add(p); };
  put(C.PROPS.packet(THREE), -1.5, 6.3, 1.7); put(C.PROPS.sachet(THREE), .5, 6.3, 1.7, -.2);
  put(C.createChefHat(THREE), -1.4, 2.9, 1.15); put(C.PROPS.pot(THREE), .5, 3.1, 1.5);
  put(C.PROPS.toothbrush(THREE), 1.9, 2.3, 1.1); put(C.PROPS.spear(THREE), 2.95, 3.6, .9);
  cell(1800, 970, w, h, s, cam(w, h, 4.4, 9.4)); label('الأدوات', 2100, 970 + h - 22, 42);
  label('بقيت طباخ الفرعون بالغلط | الشخصيات', W / 2, 0, 54);
}

if (view === 'faces') {
  const names = [['normal', 'عادي'], ['happy', 'فرحان'], ['angry', 'معصّب'], ['shocked', 'مصدوم'], ['sad', 'زعلان'], ['laugh', 'يضحك']];
  const chars = [
    ['خطّاف', n => kh({ expression: n === 'angry' ? 'cool' : n }), { cy: 5.15, height: 3.5 }],
    ['الفرعون', n => C.createPharaoh(THREE, { expression: n }), { cy: 5.2, height: 4.9 }],
    ['الوزير', n => C.createVizier(THREE, { expression: n }), { cy: 5.95, height: 4.6 }],
    ['الحارس', n => C.createGuard(THREE, { expression: n }), { cy: 5.25, height: 3.4 }],
    ['الطباخ', n => C.createOldCook(THREE, { expression: n }), { cy: 4.65, height: 3.4 }],
    ['التمساح', n => C.createCroc(THREE, { expression: n }), { cy: 4.0, height: 3.9, rot: -.5, x0: -.95 }],
  ];
  chars.forEach(([who, make, view_], j) => {
    names.forEach(([n, ar], i) => { figure(30 + i * 345, 100 + j * 328, 335, 320, make(n), { rot: -.15, shadow: false, ...view_ }); if (j === 0) label(ar, 30 + i * 345 + 167, 45, 40); });
    label(who, 30 + 6 * 345 + 120, 100 + j * 328 + 130, 40);
  });
  [['normal', { blink: true }, 'يرمش'], ['normal', { mouth: true }, 'يتكلم'], ['happy', { mouth: true }, 'يتكلم فرحان'], ['cool', { mouth: true }, 'يتكلم معصّب'], ['shocked', { blink: true }, 'يرمش مصدوم'], ['sad', { mouth: true }, 'يتكلم زعلان']].forEach(([n, o, ar], i) => {
    const k = kh(); k.setExpression(n, o); figure(30 + i * 345, 2070, 335, 320, k, { rot: -.15, shadow: false, cy: 5.15, height: 3.5 }); label(ar, 30 + i * 345 + 167, 2370, 34);
  });
}

if (view === 'poses') {
  const w = 480, h = 700;
  const hat = k => { const g = C.createChefHat(THREE); g.position.set(0, .68, -.05); g.rotation.z = -.1; k.parts.head.add(g); };
  const list = [
    ['خطّاف بقبعة الطباخ', () => kh({ pose: stand, expression: 'sad' }), { after: hat, cy: 4.6, height: 10 }],
    ['ماسك الكيس', () => kh({ expression: 'happy', pose: { armR: { pitch: .5, roll: .3, elbow: [1.3, 0] }, armL: { roll: .15 } } }), { after: k => hold(k, -1, C.PROPS.packet(THREE), [0, 0, .1], [0, -.45, .35]) }],
    ['يعطس / مفزوع', () => kh({ expression: 'shocked', pose: { armL: { roll: 2.3, elbow: [0, .5], hand: 'open' }, armR: { roll: 2.3, elbow: [0, -.5], hand: 'open' }, legL: { roll: .14 }, legR: { roll: .14 }, head: [-.2, 0, .1] } })],
    ['يجري', () => kh({ expression: 'shocked', pose: { armL: { pitch: -.8, elbow: [1.2, 0] }, armR: { pitch: 1.1, elbow: [1.2, 0] }, legL: { pitch: .8 }, legR: { pitch: -.7 }, torso: [.22, 0, 0] } }), { rot: -1.2, shadow: false }],
    ['شايل القدر', () => kh({ pose: { armL: { pitch: .7, elbow: [.9, -.2], hand: 'open' }, armR: { pitch: .7, elbow: [.9, .2], hand: 'open' } } }), { rot: -.35, after: (k, s) => { const p = C.PROPS.pot(THREE); p.position.set(0, 2.45, 1.75); p.scale.setScalar(1.25); k.group.add(p); } }],
    ['الفرعون قاعد', () => C.createPharaoh(THREE, { expression: 'normal', pose: { legL: { pitch: 1.57, yaw: .35 }, legR: { pitch: 1.57, yaw: .35 }, armL: { pitch: .45, roll: .25 }, armR: { pitch: .45, roll: .25 } } }), { cy: 3.0, height: 8.6, rot: -.55 }],
    ['يلحس يده', () => { const k = C.createPharaohOrange(THREE); k.lick(3); return k; }, { rot: -1.5 }],
    ['يشاور ويصرخ', () => C.createPharaoh(THREE, { expression: 'angry', pose: { armR: { pitch: 1.5, roll: .15, hand: 'point' }, armL: { roll: .7, elbow: [.1, -1.3] } } })],
    ['الوزير يوشوش', () => C.createVizier(THREE, { expression: 'shocked', pose: { armR: { pitch: .7, roll: .35, elbow: [2.1, 0], hand: 'open' }, armL: { roll: .12 }, torso: [.18, 0, -.06], head: [0, -.3, .12] } }), { rot: -.45 }],
    ['الجيش', () => C.createGuard(THREE, { variant: 1, expression: 'angry', pose: shieldPose }), { after: shieldSpear }],
    ['الجيش', () => C.createGuard(THREE, { variant: 2, expression: 'shocked', pose: guardPose }), { after: guardSpear }],
    ['الجيش', () => C.createGuard(THREE, { variant: 3, expression: 'laugh', pose: shieldPose }), { after: shieldSpear }],
    ['الطباخ يهرب فرحان', () => C.createOldCook(THREE, { expression: 'laugh', pose: { armL: { pitch: -.7, roll: .7, hand: 'open' }, armR: { pitch: 1.2, roll: .7, hand: 'open' }, legL: { pitch: .85 }, legR: { pitch: -.8 }, torso: [.1, 0, 0], apron: [-.5, 0, .3] } }), { rot: -1.15, shadow: false }],
    ['التمساح يلحس يده', () => { const k = C.createCroc(THREE); k.lick(3); return k; }, { rot: -1.0, cy: 2.8, height: 8.4, shadow: false, x0: .5 }],
    ['يدف القدر الفاضي', () => C.createCroc(THREE, { expression: 'smug', pose: { armL: { pitch: 1.1 }, armR: { pitch: 1.1 }, torso: [.2, 0, 0] } }), { rot: -.55, cy: 2.8, height: 9.6, shadow: false, x0: .3, after: (k) => { const p = C.PROPS.pot(THREE); p.position.set(0, .05, 3.1); p.scale.setScalar(1.3); k.group.add(p); } }],
  ];
  list.forEach(([name, make, o], i) => { const x = (i % 5) * w, y = 20 + Math.floor(i / 5) * 740; figure(x, y, w, h, make(), o); label(name, x + w / 2, y + h - 6, 36); });
}
if (view === 'lick') {
  const w = 600, h = 740, steps = ['١ يطلّع يده', '٢ يمدّ لسانه', '٣ يلحس', '٤ يسحب لفوق'];
  [['الفرعون', () => C.createPharaohOrange(THREE), { rot: -1.6 }], ['التمساح', () => C.createCroc(THREE), { rot: -1.05, cy: 2.8, height: 8.4, shadow: false, x0: .5 }]].forEach(([who, make, o], j) => {
    steps.forEach((t, i) => { const k = make(); k.lick(i); const x = i * w, y = 30 + j * 765; figure(x, y, w, h, k, o); label(`${who}: ${t}`, x + w / 2, y + h - 14, 34); });
  });
}
await document.fonts.ready;
document.title = 'ready';
