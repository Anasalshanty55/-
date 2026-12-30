// Supporting cast of «بقيت طباخ الفرعون بالغلط» + props. Same interface as khttaf.js:
// create(THREE, {expression, pose}) -> {group, parts, setExpression(name, {mouth, blink}), setPose(pose)}
import { makeKit } from './kit.js';

export const EXPRESSIONS = ['normal', 'happy', 'angry', 'shocked', 'sad', 'laugh', 'smug', 'lick']; // croc: 'happy' already sticks the tongue out
let K; const kit = THREE => (K ||= makeKit(THREE));

// ---- Egyptian cloth helpers
/** material with horizontal two-colour stripes, `period` studs per pair; the geometry gets position-based uvs */
function striped(k, c1, c2, period, o = {}) {
  const { THREE } = k, c = document.createElement('canvas'); c.width = 4; c.height = 64;
  const g = c.getContext('2d'), hex = n => '#' + n.toString(16).padStart(6, '0');
  g.fillStyle = hex(c1); g.fillRect(0, 0, 4, 32); g.fillStyle = hex(c2); g.fillRect(0, 32, 4, 32);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16;
  const m = k.soft(0xffffff, o.rim ?? .18, o.rough ?? .6, { map: t, side: THREE.DoubleSide }); m.userData.period = period; m.userData.stripes = true; return m;
}
function stripeUV(geo, period) {
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getY(i) / period);
  return geo;
}
function extrude(k, pts, depth, mat, parent, z, mirror = 1) {
  const { THREE } = k, sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x * mirror, y)));
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSize: .05, bevelThickness: .06, bevelSegments: 3 });
  if (mat.userData.period) stripeUV(g, mat.userData.period);
  return k.mesh(g, mat, parent, k.V(0, 0, z));
}
/** superellipsoid head shell, keeping only the triangles where keep(x, y, z) holds */
function shell(k, w, h, d, mat, parent, keep, n = 3.2) {
  const { THREE } = k, g = new THREE.SphereGeometry(1, 128, 96), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = 1 / Math.pow(Math.abs(x) ** n + Math.abs(y) ** n + Math.abs(z) ** n, 1 / n);
    p.setXYZ(i, x * r * w, y * r * h, z * r * d);
  }
  const ix = g.index.array, out = [];
  for (let i = 0; i < ix.length; i += 3) {
    const c = [0, 1, 2].map(a => (p.array[ix[i] * 3 + a] + p.array[ix[i + 1] * 3 + a] + p.array[ix[i + 2] * 3 + a]) / 3);
    if (keep(...c)) out.push(ix[i], ix[i + 1], ix[i + 2]);
  }
  g.setIndex(out); g.computeVertexNormals();
  if (mat.userData.period) stripeUV(g, mat.userData.period);
  return k.mesh(g, mat, parent);
}
/** broad Egyptian collar: concentric half rings lying on the chest */
function broadCollar(k, torso, tor, mats, top, r0 = .36, step = .17, rad = .085) {
  mats.forEach((m, i) => {
    const R = r0 + i * step, pts = [];
    for (let j = 0; j <= 24; j++) {
      const a = (j / 24 - .5) * Math.PI * 1.15, y = Math.min(top, top - R * Math.cos(a) * .95);
      const side = Math.abs(tor.at(y, Math.PI / 2).x), th = Math.asin(Math.max(-.96, Math.min(.96, R * 1.2 * Math.sin(a) / side)));
      pts.push(tor.at(y, th, .04));
    }
    k.tube(pts, rad, m, torso);
  });
}
/** striped headcloth: cap, flared side wings, optional chest lappets, tail at the back */
function headcloth(k, head, mat, w, h, d, { flare = 1, lappets } = {}) {
  shell(k, w * 1.08, h * 1.13, d * 1.1, mat, head, (x, y, z) => y > h * .6 || (z < d * .2 && y > -h * .55));
  for (const s of [-1, 1]) {
    extrude(k, [[w * .72, h * .92], [w * 1.2, h * .7], [w * (1.2 + .55 * flare), -h * .62], [w * (1.05 + .5 * flare), -h * .9], [w * .86, -h * .8]], .2, mat, head, -d * .34, s);
    if (lappets) {
      extrude(k, [[w * .84, -h * .42], [w * 1.36, -h * .7], [w * 1.08, -h * 1.66], [w * .72, -h * 1.66]], .14, mat, head, d * .6, s);
      extrude(k, [[w * .86, -h * .3], [w * 1.45, -h * .72], [w * 1.3, -h * .86], [w * .86, -h * .78]], d * .9, mat, head, -d * .34, s);
    }
  }
  extrude(k, [[-w * .8, h * .2], [w * .8, h * .2], [w * .26, -h * 1.45], [-w * .26, -h * 1.45]], .2, mat, head, -d * 1.2);
}
const band = (k, head, mat, w, d, y, r) => k.loop({ at: (_, th) => { const c = Math.cos(th), s = Math.sin(th), e = 1 / Math.pow(Math.abs(c) ** 3.2 + Math.abs(s) ** 3.2, 1 / 3.2); return k.V(s * e * w, y, c * e * d); } }, 0, r, mat, head, 0);
/** short straight black wig with fringe */
function wig(k, head, mat, trim, w, h, d) {
  const { THREE } = k;
  shell(k, w * 1.1, h * 1.12, d * 1.1, mat, head, (x, y) => y > h * .46);
  const g = new THREE.CylinderGeometry(1, 1.14, h * 1.5, 64, 8, true, Math.PI * .37, Math.PI * 1.26);
  g.scale(w * 1.1, 1, d * 1.1); g.translate(0, -h * .2, 0); stripeUV(g, mat.userData.period); k.mesh(g, mat, head);
  band(k, head, trim, w * 1.08, d * 1.08, h * .56, .05);
}

// ---- the licking tongue: a flat tapered tube from the mouth to the hand, rebuilt per lick frame
function tongue(k, parent, mat, from, to, r, via) {
  const { THREE, V } = k, old = parent.getObjectByName('tongue');
  if (old) { parent.remove(old); old.traverse(o => o.geometry?.dispose()); }
  if (!to) return;
  const g = new THREE.Group(); g.name = 'tongue'; parent.add(g);
  const mid = from.clone().lerp(to, .5).add(V(0, -.12, 0)), c = via ? new THREE.CatmullRomCurve3([from, ...via, to], false, 'centripetal') : new THREE.QuadraticBezierCurve3(from, mid, to);
  g.userData.keep = true;
  const tg = new THREE.TubeGeometry(c, 24, 1, 16), p = tg.attributes.position;
  for (let i = 0; i <= 24; i++) {
    const o = c.getPointAt(i / 24), w = r * (.8 + .3 * Math.sin(Math.PI * i / 24));
    for (let j = 0; j <= 16; j++) { const n = i * 17 + j; p.setXYZ(n, o.x + (p.getX(n) - o.x) * w * 1.25, o.y + (p.getY(n) - o.y) * w * .7, o.z + (p.getZ(n) - o.z) * w * 1.25); }
  }
  tg.computeVertexNormals(); k.mesh(tg, mat, g);
  k.ball(1, mat, g, to.x, to.y, to.z, r * 1.05, r * .62, r * 1.05);
  g.traverse(o => { o.userData.tinted = true; });
}
/** coordinate descent: pose numbers that bring fk(numbers) closest to target */
function solve(fk, target, x, lim) {
  const clampI = (v, i) => Math.min(lim[i][1], Math.max(lim[i][0], v));
  let best = fk(x).distanceTo(target);
  for (let step = .5; step > .005; step *= .7) for (let it = 0; it < 6; it++) for (let i = 0; i < x.length; i++) for (const s of [1, -1]) {
    const y = x.slice(); y[i] = clampI(y[i] + s * step, i); const e = fk(y).distanceTo(target);
    if (e < best) { best = e; x = y; }
  }
  return x;
}

// ---- face painted on the skin of a rounded block head (sphere UV: front is u = .25)
function faceHead(k, parent, { skin, w, h, d, brow, eye = 1, mouthY = 0, stubble, kohl, n = 3.2 }) {
  const { THREE } = k, FW = 2048, FH = 1024;
  const c = document.createElement('canvas'); c.width = FW; c.height = FH;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16;
  const geo = new THREE.SphereGeometry(1, 128, 96), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = 1 / Math.pow(Math.abs(x) ** n + Math.abs(y) ** n + Math.abs(z) ** n, 1 / n);
    p.setXYZ(i, x * r * w, y * r * h, z * r * d);
  }
  geo.computeVertexNormals();
  k.mesh(geo, k.rimmed(new THREE.MeshStandardMaterial({ map: tex, roughness: .55 }), .16), parent).receiveShadow = false;
  const set = (name, o = {}) => {
    const g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = skin; g.fillRect(0, 0, FW, FH);
    if (stubble) { g.fillStyle = stubble; g.beginPath(); g.ellipse(FW / 4, FH * .76, 200, 130, 0, 0, 7); g.fill(); }
    g.translate(FW / 4, FH / 2); g.scale(FW / 360, FW / 360); g.lineCap = 'round';
    const ink = '#241712', X = 17, Y = -4;
    for (const s of [-1, 1]) {
      g.fillStyle = 'rgba(214,70,60,.18)'; g.beginPath(); g.ellipse(s * 28, 12, 8, 5, 0, 0, 7); g.fill();
      if (o.blink || name === 'laugh' || name === 'happy' || name === 'lick') {
        g.strokeStyle = ink; g.lineWidth = 3.4; g.beginPath(); g.moveTo(s * X - 8, Y + 2); g.quadraticCurveTo(s * X, Y + (o.blink ? 4 : -9), s * X + 8, Y + 2); g.stroke();
      } else {
        const big = name === 'shocked' ? 1.3 : 1, rx = 9 * eye * big, ry = 11 * eye * big;
        g.save(); g.beginPath();
        const inner = name === 'angry' ? 5 : name === 'sad' ? -5 : 0, lid = name === 'smug' ? -1 : -ry - 1;
        g.moveTo(s * X - s * 16, Y + lid + inner); g.lineTo(s * X + s * 16, Y + lid - inner); g.lineTo(s * X + s * 16, Y + 30); g.lineTo(s * X - s * 16, Y + 30); g.clip();
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(s * X, Y, rx, ry, 0, 0, 7); g.fill();
        g.lineWidth = 1.4; g.strokeStyle = ink; g.stroke();
        g.fillStyle = ink; g.beginPath(); g.ellipse(s * X - s * 1.5, Y + 1, name === 'shocked' ? 3 : 5 * eye, name === 'shocked' ? 3 : 6.2 * eye, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(s * X - s * 1.5 + 2, Y - 2, 1.7, 0, 7); g.fill();
        g.restore();
        if (inner || name === 'smug') { g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(s * X - s * 9, Y + lid + inner * .45); g.lineTo(s * X + s * 9, Y + lid - inner * .45); g.stroke(); }
      }
      if (kohl) {
        const open = !(o.blink || name === 'laugh' || name === 'happy' || name === 'lick'), ry = 11 * eye * (name === 'shocked' ? 1.3 : 1);
        g.strokeStyle = '#0c0908'; g.lineWidth = 3.2;
        g.beginPath();
        if (open) { g.moveTo(s * (X - 9), Y); g.quadraticCurveTo(s * X, Y - ry * (name === 'smug' ? .5 : 1.7), s * (X + 10), Y); g.moveTo(s * (X - 8), Y + ry * .8); g.quadraticCurveTo(s * (X + 4), Y + ry * 1.15, s * (X + 10), Y); }
        else g.moveTo(s * (X + 8), Y + 2);
        g.lineTo(s * (X + 20), Y - 3); g.stroke();
      }
      // brows
      const by = Y - 17 - (name === 'shocked' ? 5 : 0), bi = name === 'angry' ? 6 : name === 'sad' ? -5 : 0, lift = name === 'smug' && s > 0 ? -5 : 0;
      g.strokeStyle = brow; g.lineWidth = 4.6; g.beginPath(); g.moveTo(s * (X - 9), by + bi + lift); g.quadraticCurveTo(s * X, by - 3 + lift, s * (X + 10), by - bi + lift); g.stroke();
    }
    const M = 24 + mouthY, open = o.mouth ? 'talk' : name;
    g.fillStyle = '#5a1418'; g.strokeStyle = ink; g.lineWidth = 2.8;
    if (open === 'lick') {
      g.beginPath(); g.ellipse(0, M + 4, 10, 8, 0, 0, 7); g.fill(); g.stroke();
    } else if (open === 'laugh' || open === 'angry') {
      g.beginPath(); g.moveTo(-13, M - 3); g.quadraticCurveTo(0, M, 13, M - 3); g.quadraticCurveTo(10, M + 17, 0, M + 17); g.quadraticCurveTo(-10, M + 17, -13, M - 3); g.fill();
      g.fillStyle = '#fff'; g.fillRect(-8, M - 2, 16, 4); g.fillStyle = '#e8606a'; g.beginPath(); g.ellipse(0, M + 12, 6, 3.4, 0, 0, 7); g.fill();
    } else if (open === 'shocked' || open === 'talk') { g.beginPath(); g.ellipse(0, M + 3, open === 'talk' ? 7 : 6, open === 'talk' ? 5 : 9, 0, 0, 7); g.fill(); }
    else {
      const bend = open === 'happy' ? 9 : open === 'sad' ? -7 : open === 'smug' ? 6 : 2;
      g.beginPath(); g.moveTo(-9, M); g.quadraticCurveTo(open === 'smug' ? 6 : 0, M + bend, 9, M - (open === 'smug' ? 4 : 0)); g.stroke();
    }
    tex.needsUpdate = true;
  };
  return set;
}

// ---- generic blocky human: legs, torso, arms with a real elbow, hands, footwear, neck, head
function human(THREE, cfg, opts) {
  const k = kit(THREE), { V, loft, loop, vline, crease, ribs, slab, ball, capsule, cyl, tube, group } = k;
  const { legLen = 2.25, legW = .48, torsoH = 2.0, sh = 1.02, waist = .93, depth = .56, armW = .42, belly = 0, skin, M } = cfg;
  const sk = k.soft(skin, .16, .55);
  const root = new THREE.Group(), HIP = legLen + .05;
  const hips = group(root, 0, HIP, 0), torso = group(hips);
  const bz = y => belly * Math.exp(-(((y - .55) / .55) ** 2));
  const tor = loft({ y0: -.05, y1: torsoH + .04, a: [[0, waist + bz(.5) * .5], [.55, waist + bz(.55)], [torsoH * .75, sh + .04], [torsoH, sh * .7]],
    b: [[0, depth * .95 + bz(.2)], [.55, depth + bz(.55) * 1.5], [1.5, depth + .02], [torsoH, depth * .7]],
    fold: (y, th) => crease(y, th, .42, .03, .08, 2) + crease(y, th, .72, .022, .06, 5) + crease(y, th, 1.3, .016, .07) }, M.top, torso);
  cyl(.32, .36, .5, sk, torso, 0, torsoH + .1, 0);
  loft({ y0: -.34, y1: .12, a: [[-.34, waist * .93], [.1, waist]], b: [[-.34, depth * .85], [.1, depth * .96]] }, M.hips || M.pants, hips);

  const legs = [1, -1].map(s => {
    const leg = group(hips, s * (legW + .07), -.02, 0), L = legLen;
    const lg = loft({ y0: -L + .25, y1: 0, a: [[-L + .25, legW * .66], [-L * .55, legW * .9], [0, legW]], b: [[-L + .25, legW * .74], [-L * .55, legW], [0, legW * 1.05]],
      fold: (y, th) => crease(y, th, -L * .72, .055, .055, s) + crease(y, th, -L * .55, .045, .06, 2 + s) + crease(y, th, -.22, .03, .07, 1) }, cfg.bare ? sk : M.pants, leg);
    if (!cfg.bare) { vline(lg, s * Math.PI / 2, -L + .35, -.1, .011, M.seam, leg); loop(lg, -L + .3, .028, M.trim, leg); }
    const foot = group(leg, 0, -L, .1); foot.rotation.y = s * .1;
    slab(legW * 1.9, .14, .06, M.sole, foot, 0, .07, 0, .05);
    k.mesh(new THREE.BoxGeometry(legW * 1.8, .16, 1.1), M.sole, foot, V(0, .08, .1));
    ball(1, sk, foot, 0, .26, .12, legW * .72, .2, .48);
    for (let i = 0; i < 4; i++) ball(.085, sk, foot, -s * (i - 1.5) * .155, .2, .58);
    for (const z of [.28, -.1]) tube([V(-legW * .82, .14, z), V(0, .5, z + .03), V(legW * .82, .14, z)], .05, M.strap, foot);
    return leg;
  });

  function hand(g, kind, s) {
    const pg = new THREE.SphereGeometry(1, 32, 24), pp = pg.attributes.position, sq = v => Math.sign(v) * Math.abs(v) ** .55;
    for (let i = 0; i < pp.count; i++) pp.setXYZ(i, sq(pp.getX(i)) * .22, sq(pp.getY(i)) * .25, sq(pp.getZ(i)) * .25);
    pg.computeVertexNormals(); k.mesh(pg, sk, g, V(0, -.2, 0));
    if (kind === 'open') {
      for (let i = 0; i < 4; i++) capsule(.07, .2, sk, g, 0, -.49, -.17 + i * .115, (1.5 - i) * -.09);
      capsule(.082, .16, sk, g, -s * .06, -.28, .29, -.75);
    } else if (kind === 'point') {
      capsule(.075, .34, sk, g, 0, -.56, .14);
      for (let i = 0; i < 3; i++) capsule(.07, .18, sk, g, -s * .07, -.4, -.16 + i * .11, 0, Math.PI / 2);
      capsule(.082, .18, sk, g, -s * .08, -.28, .24, .5);
    } else {
      for (let i = 0; i < 4; i++) capsule(.07, .2, sk, g, -s * .07, -.4, -.16 + i * .11, 0, Math.PI / 2);
      capsule(.082, .18, sk, g, -s * .08, -.28, .24, .5);
    }
  }
  const handGroups = {};
  function arm(s, o) {
    const a = group(torso, s * (sh + armW * .9), torsoH - .36, 0);
    const [ex, ez] = o.elbow || [0, 0], E = -.75;
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-ex, 0, ez));
    const bend = p => { const t = k.smooth(E + .3, E - .3, p.y), qt = new THREE.Quaternion().slerp(q, t); return p.sub(V(0, E, 0)).applyQuaternion(qt).add(V(0, E, 0)); };
    const w = armW;
    const full = loft({ y0: -1.55, y1: .36, bend, a: [[-1.55, w * .66], [-1.3, w * .8], [-.8, w * .85], [0, w], [.2, w * .92], [.36, w * .4]], b: [[-1.55, w * .7], [-1.3, w * .86], [-.8, w * .9], [0, w * 1.08], [.2, w], [.36, w * .45]],
      fold: (y, th) => crease(y, th, -1.2, .04, .05, s) + crease(y, th, -.82, .06, .055, 2) + crease(y, th, -.3, .025, .06, 1) }, cfg.sleeve === 'short' ? sk : M.sleeve || M.top, a);
    if (cfg.sleeve === 'short') {
      const sl = loft({ y0: -.55, y1: .4, bend, a: [[-.55, w * 1.08], [0, w * 1.14], [.22, w * 1.02], [.4, w * .45]], b: [[-.55, w * 1.14], [0, w * 1.2], [.22, w * 1.08], [.4, w * .5]], fold: (y, th) => crease(y, th, -.25, .04, .06, s) }, M.sleeve || M.top, a);
      loop(sl, -.5, .035, M.trim, a);
    } else { loop(full, -1.48, .05, M.trim, a, .012); loop(full, -1.34, .018, M.trim, a, .012); }
    if (cfg.bracer) { const br = loft({ y0: -1.5, y1: -1.0, bend, a: [[-1.5, w * .74], [-1, w * .9]], b: [[-1.5, w * .78], [-1, w * .96]] }, M.bracer, a); loop(br, -1.46, .025, M.trim, a); loop(br, -1.04, .025, M.trim, a); }
    const h = group(a); h.position.copy(bend(V(0, -1.66, 0))); h.quaternion.copy(q);
    hand(h, o.hand || 'fist', s); handGroups[s] = h;
    a.rotation.set(-(o.pitch || 0), o.twist || 0, s * (o.roll ?? .1));
    return a;
  }
  const headG = group(torso, 0, torsoH + (cfg.headH || .86) + .22, .02);
  const face = faceHead(k, headG, { skin: cfg.skinCss, w: cfg.headW || .9, h: cfg.headH || .86, d: cfg.headD || .84, brow: cfg.brow, stubble: cfg.stubble, eye: cfg.eye, mouthY: cfg.mouthY, kohl: cfg.kohl });
  ball(1, sk, headG, 0, -.1, (cfg.headD || .84) - .01, .12 * (cfg.nose || 1), .17 * (cfg.nose || 1), .13);
  for (const s of [-1, 1]) ball(.2, sk, headG, s * (cfg.headW || .9), -.05, 0, .55, 1, .8);

  const parts = { torso, head: headG, legL: legs[0], legR: legs[1], hips };
  const ctx = { k, root, hips, torso, head: headG, tor, sk, M, torsoH, sh, depth, legLen, handGroups, parts };
  cfg.dress(ctx);
  function setPose(p = {}) {
    for (const [key, s] of [['armL', 1], ['armR', -1]]) {
      if (parts[key]) { torso.remove(parts[key]); parts[key].traverse(o => o.geometry?.dispose()); }
      parts[key] = arm(s, p[key] || {});
    }
    for (const [key, s] of [['legL', 1], ['legR', -1]]) { const l = p[key] || {}; parts[key].rotation.set(-(l.pitch || 0), s * (l.yaw || 0), s * (l.roll || 0)); }
    headG.rotation.set(...(p.head || [0, 0, 0])); torso.rotation.set(...(p.torso || [0, 0, 0]));
    // seated on the floor: hips down, legs straight out, skirt folded away
    const sit = (p.legL?.pitch || 0) > 1.3 && (p.legR?.pitch || 0) > 1.3;
    hips.position.y = sit ? legW * 1.05 : HIP;
    const skirt = hips.getObjectByName('skirt'); if (skirt) skirt.visible = !sit;
    const apron = torso.getObjectByName('apron'); if (apron) apron.rotation.set(...(p.apron || [0, 0, 0]));
    tongue(k, headG, null, null, null);
  }
  const pink = k.soft(0xf0657a, .2, .35);
  /** lick the palm, frames 0..3: raise the hand, tongue out, touch, drag up. s = -1 is the hand on screen left */
  function lick(i, s = 1, base = {}) {
    const d = cfg.headD || .84, mouth = V(0, -(cfg.headH || .86) * .52, d * .94), rot = new THREE.Euler([.16, .2, .24, .02][i], s * .55, s * -.06);
    const headPos = headG.position;
    const palm = mouth.clone().add(V(0, [-.5, -.18, -.14, -.26][i], [1.0, .86, .72, .72][i])).applyEuler(rot).add(headPos);
    const E = V(0, -.75, 0), sho = V(s * (sh + armW * .9), torsoH - .36, 0);
    const fk = ([pitch, roll, ex, ez]) => V(0, -1.9, 0).sub(E).applyEuler(new THREE.Euler(-ex, 0, ez)).add(E).applyEuler(new THREE.Euler(-pitch, 0, s * roll)).add(sho);
    const [pitch, roll, ex, ez] = solve(fk, palm, [1.2, -.2, 1.2, 0], [[-.2, 2.2], [-.9, .9], [.2, 2.5], [-.7, .7]]);
    setPose({ ...base, [s > 0 ? 'armL' : 'armR']: { pitch, roll, elbow: [ex, ez], hand: 'open' }, head: [rot.x, rot.y, rot.z] });
    face(i ? 'lick' : 'smug');
    if (i) {
      const hp = fk([pitch, roll, ex, ez]).sub(headPos).applyQuaternion(new THREE.Quaternion().setFromEuler(rot).invert());
      const dir = hp.clone().sub(mouth).normalize(), up = [0, -.12, -.14, .1][i];
      const tip = i === 1 ? mouth.clone().lerp(hp, .45).add(V(0, -.1, 0)) : hp.clone().addScaledVector(dir, -.24).add(V(0, up, 0));
      tongue(k, headG, pink, mouth.clone().add(V(0, 0, -.12)), tip, .15);
    }
  }
  setPose(opts.pose); face(opts.expression || 'normal');
  return { group: root, parts, hand: s => handGroups[s], setExpression: face, setPose, lick, legLen };
}

export function createPharaoh(THREE, opts = {}) {
  const k = kit(THREE), { V } = k;
  const M = { top: k.cloth(0x5b21a8, .2), pants: k.cloth(0x47178a, .2), seam: k.cloth(0x8b55d0, .1), trim: k.gold(), sole: k.gold(0xc8901e), strap: k.gold(),
    gold: k.gold(), blue: k.soft(0x1d4fc4, .3, .3), nemes: striped(k, 0xf2bc30, 0x17429e, .36), beard: striped(k, 0x17213f, 0xd9a52a, .2), bracer: k.gold() };
  return human(THREE, {
    skin: 0xb9774a, skinCss: '#b9774a', brow: '#17100d', kohl: true, legLen: 1.75, legW: .5, torsoH: 2.0, sh: 1.12, waist: 1.08, depth: .66, belly: .14, armW: .46,
    headW: 1.02, headH: .92, headD: .92, nose: 1.35, mouthY: 6, sleeve: 'short', bracer: true, M,
    dress({ hips, torso, head, tor, sk }) {
      const { loft, loop, slab, ball, group } = k;
      const skirtG = group(hips); skirtG.name = 'skirt';
      const skirt = loft({ y0: -1.3, y1: .1, a: [[-1.3, 1.34], [-.5, 1.2], [.1, 1.12]], b: [[-1.3, .86], [-.5, .76], [.1, .72]], fold: (y, th) => .06 * Math.abs(Math.sin(th * 17)) * k.smooth(.1, -.3, y), cap: false }, M.top, skirtG);
      loop(skirt, -1.24, .055, M.gold, skirtG, .05); loop(skirt, .06, .12, M.gold, skirtG, .03);
      extrude(k, [[-.22, .05], [.22, .05], [.56, -1.22], [-.56, -1.22]], .08, M.nemes, skirtG, .9);
      ball(.2, M.gold, skirtG, 0, .06, 1.0, 1, 1, .5);
      broadCollar(k, torso, tor, [M.gold, M.blue, M.gold, M.blue, M.gold], 2.0, .34, .16, .085);
      headcloth(k, head, M.nemes, 1.02, .92, .92, { lappets: true });
      band(k, head, M.gold, 1.11, 1.03, .6, .08);
      // straight chin beard, squared at the end
      const g = group(head, 0, -.8, .8); g.rotation.x = -.12;
      extrude(k, [[-.13, .06], [.13, .06], [.21, -.88], [-.21, -.88]], .18, M.beard, g, -.06);
      for (const s of [-1, 1]) k.tube([V(s * .12, -.82, .78), V(s * .7, -.5, .66), V(s * .95, -.05, .3)], .022, M.gold, head);
    },
  }, opts);
}

/** cover a character in seasoning: every material turns orange, plus clumps on the head, shoulders and feet */
export function seasonOrange(THREE, rig) {
  const k = kit(THREE), done = new Map(), orange = new THREE.Color(0xff8a00), powder = k.soft(0xffa318, .25, .95);
  const tint = () => rig.group.traverse(o => {
    if (!o.isMesh || o.userData.tinted) return;
    if (!done.has(o.material)) {
      const m = o.material.clone(); m.onBeforeCompile = o.material.onBeforeCompile; m.customProgramCacheKey = o.material.customProgramCacheKey;
      m.metalness *= .2; m.roughness = .9;
      // face texture stays readable (multiply), flat colours are pulled to orange
      if (m.userData.stripes) m.map = striped(k, 0xffa318, 0xd96a00, 1).map; else if (m.map) m.color.set(0xffb45a); else { const l = m.color.getHSL({}).l; m.color.lerp(orange.clone().multiplyScalar(.82 + l * .5), .94); }
      done.set(o.material, m);
    }
    o.material = done.get(o.material); o.userData.tinted = true;
  });
  const put = (parent, n, seed, fn) => { for (let i = 0; i < n; i++) { const h = j => k.hash(seed + i * 7 + j); const [x, y, z] = fn(h); k.ball(.05 + h(3) * .08, powder, parent, x, y, z, 1, .55, 1).userData.tinted = true; } };
  put(rig.parts.head, 90, 1, h => { const a = h(1) * 6.28, r = Math.sqrt(h(2)) * .95; return [Math.sin(a) * r, 1.07 - r * r * .3, Math.cos(a) * r * .9]; });
  put(rig.parts.torso, 70, 500, h => { const a = (h(1) - .5) * 4, y = .2 + h(2) * 1.7; return [Math.sin(a) * 1.14, y, Math.cos(a) * (.7 + .12 * Math.exp(-((y - .55) ** 2)))]; });
  put(rig.parts.hips, 50, 900, h => { const a = (h(1) - .5) * 4.5, y = -h(2) * 1.1; return [Math.sin(a) * (1.14 - y * .17), y, Math.cos(a) * (.76 - y * .1)]; });
  tint();
  const set = rig.setPose; rig.setPose = p => { set(p); tint(); };
  const lick = rig.lick; rig.lick = (...a) => { lick(...a); tint(); };
  return rig;
}
export const createPharaohOrange = (THREE, opts) => seasonOrange(THREE, createPharaoh(THREE, opts));

export function createVizier(THREE, opts = {}) {
  const k = kit(THREE);
  const M = { top: k.cloth(0xf2ead8, .12), pants: k.cloth(0xe4dac2, .12), seam: k.cloth(0xcfc3a6, .1), trim: k.cloth(0x0f8f8c, .2), sole: k.soft(0xc9a06a), strap: k.soft(0x8a5a32),
    teal: k.cloth(0x0b8f8a, .25), teal2: k.cloth(0x37c4b4, .2), gold: k.gold(), wig: striped(k, 0x1c1917, 0x0b0908, .13, { rim: .28, rough: .45 }) };
  return human(THREE, {
    skin: 0x9a6038, skinCss: '#9a6038', brow: '#140e0b', kohl: true, legLen: 2.7, legW: .34, torsoH: 2.3, sh: .7, waist: .62, depth: .42, armW: .29,
    headW: .66, headH: .9, headD: .66, nose: 1.15, eye: .9, mouthY: 4, sleeve: 'short', bracer: true, M: { ...M, bracer: M.teal },
    dress({ hips, torso, head, tor }) {
      const { loft, loop, slab, group } = k;
      const skirtG = group(hips); skirtG.name = 'skirt';
      const robe = loft({ y0: -2.35, y1: .1, a: [[-2.35, .98], [-1, .76], [.1, .66]], b: [[-2.35, .72], [-1, .56], [.1, .45]], fold: (y, th) => .065 * Math.abs(Math.sin(th * 13)) * k.smooth(.1, -.5, y), cap: false }, M.top, skirtG);
      loop(robe, -2.3, .06, M.teal, skirtG, .05);
      loop(tor, .16, .17, M.teal, torso, .02);
      for (const s of [-1, 1]) extrude(k, [[s * .02, .1], [s * .22, .1], [s * .36, -1.5], [s * .08, -1.55]], .07, M.teal, skirtG, .66);
      broadCollar(k, torso, tor, [M.teal, M.gold, M.teal, M.teal2, M.teal], 2.3, .3, .15, .08);
      wig(k, head, M.wig, M.teal2, .66, .9, .66);
    },
  }, opts);
}

const GUARDS = [
  { skin: '#a96b40', head: 'cloth', chest: 'scales' }, { skin: '#c08455', head: 'wig', chest: 'straps' },
  { skin: '#85522f', head: 'cloth', chest: 'straps' }, { skin: '#b4764a', head: 'wig', chest: 'scales' },
];
/** variant 0 is the guard with the lines; 1-3 fill the army. Variants 1 and 3 carry a hide shield on their sheets */
export function createGuard(THREE, opts = {}) {
  const k = kit(THREE), v = GUARDS[(opts.variant || 0) % GUARDS.length];
  const skin = parseInt(v.skin.slice(1), 16), sk = k.soft(skin, .16, .55);
  const M = { red: k.cloth(0xc0261c, .2), linen: k.cloth(0xddcfae, .15), leather: k.cloth(0x6e421f, .2), sole: k.soft(0x8a5a32), strap: k.soft(0x5a3820),
    head: striped(k, 0xc0261c, 0xe6d3ac, .24), wig: striped(k, 0x1c1917, 0x0b0908, .13, { rim: .28 }) };
  return human(THREE, {
    skin, skinCss: v.skin, brow: '#1b120d', kohl: true, legLen: 2.3, legW: .47, torsoH: 2.05, sh: 1.14, waist: .86, depth: .58, armW: .45,
    headW: .84, headH: .82, headD: .8, sleeve: 'short', bracer: true, bare: true,
    M: { ...M, top: sk, sleeve: sk, pants: M.red, seam: M.leather, trim: M.leather, bracer: M.leather },
    dress({ hips, torso, head, tor }) {
      const { loft, loop, tube, V } = k;
      const skirtG = k.group(hips); skirtG.name = 'skirt';
      const kilt = loft({ y0: -1.05, y1: .08, a: [[-1.05, 1.08], [.08, .9]], b: [[-1.05, .72], [.08, .58]], fold: (y, th) => .055 * Math.abs(Math.sin(th * 15)) * k.smooth(.1, -.4, y), cap: false }, M.red, skirtG);
      loop(kilt, -1.0, .045, M.linen, skirtG, .05);
      extrude(k, [[-.3, .05], [.3, .05], [.5, -.9], [0, -1.18], [-.5, -.9]], .09, M.leather, skirtG, .72);
      loop(tor, .1, .13, M.leather, torso, .03);
      if (v.chest === 'scales') {
        const { THREE } = k, c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
        g.fillStyle = '#6d1c12'; g.fillRect(0, 0, 128, 128);
        for (let r = -1; r < 5; r++) for (let i = -1; i < 5; i++) { g.fillStyle = '#b8462a'; g.strokeStyle = '#e8a25a'; g.lineWidth = 3; g.beginPath(); g.arc(i * 32 + (r & 1) * 16 + 16, r * 32 + 14, 16, 0, Math.PI); g.fill(); g.stroke(); }
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
        const vest = loft({ y0: .25, y1: 1.72, a: [[.25, .93], [1.5, 1.18], [1.72, 1.08]], b: [[.25, .63], [1.5, .66], [1.72, .58]], cap: false }, k.soft(0xffffff, .2, .45, { map: t, side: THREE.DoubleSide }), torso);
        const uv = torso.children.at(-1).geometry.attributes.uv, p = torso.children.at(-1).geometry.attributes.position;
        for (let i = 0; i < p.count; i++) uv.setXY(i, Math.atan2(p.getX(i), p.getZ(i)) * 2.6, p.getY(i) * 1.7);
        loop(vest, .28, .05, M.leather, torso, .02); loop(vest, 1.7, .05, M.linen, torso, .02);
        for (const s of [-1, 1]) tube([V(s * .75, 1.68, .55), V(s * .8, 2.08, .1), V(s * .7, 1.7, -.5)], .09, M.leather, torso);
      } else {
        for (const s of [-1, 1]) tube([V(s * .78, 2.0, .3), tor.at(1.5, s * .45, .07), tor.at(1.0, 0, .08), tor.at(.5, -s * .5, .07), tor.at(.15, -s * .9, .05)], .1, M.red, torso);
        k.ball(.19, M.linen, torso, 0, 1.0, tor.at(1.0, 0).z + .14, 1, 1, .5);
      }
      if (v.head === 'cloth') { headcloth(k, head, M.head, .84, .82, .8, { flare: .45 }); band(k, head, M.leather, .92, .9, .53, .06); }
      else { wig(k, head, M.wig, M.red, .84, .82, .8); }
    },
  }, opts);
}

export function createOldCook(THREE, opts = {}) {
  const k = kit(THREE), { V } = k;
  const M = { top: k.cloth(0xd9b98c, .12), pants: k.cloth(0x6b4a30, .15), seam: k.cloth(0x4d3320, .1), trim: k.cloth(0x6b3f22, .1), sole: k.soft(0x4a3020), strap: k.soft(0x6e4526),
    apron: k.cloth(0x8a4f26, .22), pocket: k.cloth(0x6e3c1b, .2), stain: k.cloth(0xc9a23c, .1), red: k.cloth(0x8c2f1c, .1), hair: k.soft(0xb9bcc4, .2, .8), wood: k.soft(0xb98a52) };
  return human(THREE, {
    skin: 0xb27a52, skinCss: '#b27a52', brow: '#e4e4e8', legLen: 1.85, legW: .47, torsoH: 1.95, sh: .98, waist: 1.1, depth: .68, belly: .2, armW: .42,
    headW: .92, headH: .86, headD: .84, nose: 1.4, eye: .85, mouthY: 3, sleeve: 'short', M,
    dress({ hips, torso, head, tor }) {
      const { loft, loop, slab, ball, tube, capsule, cyl } = k;
      // apron: a front shell that follows the belly, straps, pocket, stains, spoon
      // bright blue neckerchief so he never reads as one of the brown guards
      const scarf = k.cloth(0x1f8fe0, .25); loop(tor, 1.82, .17, scarf, torso, .03); k.cone(.34, .7, scarf, torso, 0, 1.52, .72, Math.PI);
      const front = (y) => .72 + .3 * Math.exp(-(((y - .5) / .6) ** 2));
      const PIV = .32, lower = k.group(torso, 0, PIV, 0); lower.name = 'apron';
      const sheet = (y0, y1, parent, dy) => {
        const g = new k.THREE.PlaneGeometry(1, 1, 32, 32), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const u = p.getX(i) * 2, y = y0 + (p.getY(i) + .5) * (y1 - y0), w = y > .75 ? .62 : y < PIV ? .82 : 1.0;
          p.setXYZ(i, u * w, y - dy, front(Math.max(y, .1)) + .1 - .24 * u * u * w + .02 * Math.sin(u * 9) * (y < PIV ? 1 : .3));
        }
        g.computeVertexNormals(); k.mesh(g, M.apron, parent);
      };
      M.apron.side = k.THREE.DoubleSide;
      sheet(PIV, 1.5, torso, 0); sheet(-.55, PIV, lower, PIV);
      for (const s of [-1, 1]) { tube([V(s * .6, 1.48, .8), V(s * .62, 2.0, .45), V(s * .45, 2.05, -.3)], .055, M.pocket, torso); tube([V(s * .98, .35, .72), V(s * 1.22, .34, 0), V(0, .3, -.9)], .055, M.pocket, torso); }
      slab(.86, .52, .07, M.pocket, torso, 0, .12, front(.12) + .14, .14);
      capsule(.05, .55, M.wood, torso, .2, .5, front(.4) + .18, 0, -.25); ball(.13, M.wood, torso, .3, .86, front(.6) + .18, 1, 1.3, .45);
      for (const [x, y, r, m] of [[-.45, .85, .13, M.stain], [-.3, .72, .07, M.stain], [.4, -.2, .15, M.red], [-.3, -.35, .08, M.stain]]) ball(r, m, y < .32 ? lower : torso, x, y < .32 ? y - .32 : y, front(Math.max(y, .1)) + .08 - .2 * x * x, 1, .8, .25);
      // bald crown, grey side tufts, thick moustache and round beard
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) ball(.24 - i * .02, M.hair, head, s * .86, .34 - i * .1, .18 - i * .24);
      for (let i = -3; i <= 3; i++) ball(.22, M.hair, head, i * .22, .1, -.78);
      for (const s of [-1, 1]) capsule(.13, .34, M.hair, head, s * .24, -.27, .86, 0, s * 1.2);
      for (const [x, y] of [[-.55, -.55], [-.32, -.76], [0, -.86], [.32, -.76], [.55, -.55]]) ball(.24, M.hair, head, x, y, .62 - Math.abs(x) * .25);
    },
  }, opts);
}

/** the old cook's tall hat; add to a head group (KHTTAF's head radius is 1.01, so s = 1) */
export function createChefHat(THREE, s = 1) {
  const k = kit(THREE), { V } = k, g = new THREE.Group();
  const white = k.cloth(0xf3efe6, .14), band = k.cloth(0xb03a22, .12);
  k.cyl(.74, .72, .55, white, g, 0, .28, 0, 48);
  const b = new THREE.TorusGeometry(.75, .07, 12, 64); k.mesh(b, band, g, V(0, .14, 0)).rotation.x = Math.PI / 2;
  k.loft({ y0: .5, y1: 1.75, a: [[.5, .7], [1.2, 1.0], [1.55, .92], [1.75, .4]], b: [[.5, .7], [1.2, 1.0], [1.55, .92], [1.75, .4]], n: 2.2, fold: (y, th) => .07 * Math.sin(th * 9) * k.smooth(.5, 1.1, y) }, white, g);
  g.scale.setScalar(s);
  return g;
}

export function createCroc(THREE, opts = {}) {
  const k = kit(THREE), { V } = k, { loft, loop, ball, capsule, cone, group, tube, slab } = k;
  const M = { skin: k.soft(0x4c9a2a, .3, .55), dark: k.soft(0x2f6e1c, .2, .6), belly: k.soft(0xe6d98c, .14, .7), mouth: k.soft(0x8c2232, .1, .7), tongue: k.soft(0xf0657a, .2, .35),
    tooth: k.soft(0xfffdf0, .1, .3), white: k.soft(0xffffff, .1, .25), black: k.soft(0x10140c, .2, .2) };
  const root = new THREE.Group(), hips = group(root, 0, 1.25, 0), torso = group(hips);
  const body = loft({ y0: -.35, y1: 2.15, a: [[-.35, .7], [.4, 1.12], [1.5, .9], [2.15, .55]], b: [[-.35, .6], [.4, .95], [1.5, .72], [2.15, .46]], n: 2.8 }, M.skin, torso);
  for (let i = 0; i < 6; i++) { const y = -.05 + i * .3; slab(1.15 - Math.abs(i - 1.5) * .12, .24, .12, M.belly, torso, 0, y, body.at(y, 0).z - .02, .11); }
  for (let i = 0; i < 6; i++) { const y = .1 + i * .36; cone(.2, .42, M.dark, torso, 0, y, body.at(y, Math.PI).z - .12, -1.7, 0, 4); }
  // tail lying on the ground, curling to one side
  const tc = new THREE.CatmullRomCurve3([V(0, -.3, -.5), V(.1, -.9, -1.5), V(.8, -1.06, -2.5), V(1.9, -1.1, -2.9), V(2.9, -1.13, -2.4)]);
  const tg = new THREE.TubeGeometry(tc, 80, 1, 24), tp = tg.attributes.position;
  for (let i = 0; i <= 80; i++) { const o = tc.getPointAt(i / 80), r = .68 * (1 - i / 80) + .04; for (let j = 0; j <= 24; j++) { const n = i * 25 + j; tp.setXYZ(n, o.x + (tp.getX(n) - o.x) * r, o.y + (tp.getY(n) - o.y) * r, o.z + (tp.getZ(n) - o.z) * r); } }
  tg.computeVertexNormals(); k.mesh(tg, M.skin, hips);
  for (let i = 1; i < 10; i++) { const t = i / 11, o = tc.getPointAt(t), r = .68 * (1 - t) + .04; cone(r * .28, r * .6, M.dark, hips, o.x, o.y + r * .95, o.z, 0, 0, 4); }
  ball(1, M.skin, torso, 0, 2.2, -.05, .6, .55, .55);   // neck: closes the gap behind the jaw hinge
  const legs = [1, -1].map(s => {
    const leg = group(hips, s * .82, 0, .1);
    ball(1, M.skin, leg, s * .1, -.2, 0, .55, .65, .6);
    capsule(.3, .5, M.skin, leg, s * .14, -.72, .12);
    ball(1, M.skin, leg, s * .16, -1.07, .4, .42, .2, .62);
    for (let i = -1; i <= 1; i++) { ball(.14, M.skin, leg, s * .16 + i * .24, -1.11, .95, 1, .8, 1.2); cone(.06, .2, M.tooth, leg, s * .16 + i * .24, -1.13, 1.14, Math.PI / 2); }
    return leg;
  });
  // head: long flat snout, hinged lower jaw, eyes on top
  const head = group(torso, 0, 2.45, .1), upper = group(head, 0, 0, 0), jaw = group(head, 0, -.12, -.1);
  const shell = (keys, ky, mat, parent, y) => { const g = group(parent, 0, y, 0); g.rotation.x = Math.PI / 2; return loft({ y0: keys[0][0], y1: keys[keys.length - 1][0], a: keys.map(q => [q[0], q[1]]), b: ky, n: 3 }, mat, g); };
  shell([[-.75, .55], [-.45, .95], [.35, .9], [.9, .6], [1.9, .55], [2.25, .4], [2.38, .15]], [[-.75, .3], [-.45, .55], [.35, .5], [.9, .28], [1.9, .26], [2.25, .24], [2.38, .1]], M.skin, upper, .26);
  shell([[-.55, .4], [-.2, .8], [.9, .55], [1.9, .48], [2.2, .32], [2.28, .12]], [[-.55, .15], [-.2, .24], [.9, .18], [1.9, .15], [2.2, .13], [2.28, .06]], M.skin, jaw, -.2);
  slab(.86, 2.2, .04, M.mouth, jaw, 0, .0, .95, .3).rotation.x = Math.PI / 2;
  slab(.86, 2.2, .04, M.mouth, upper, 0, .0, 1.05, .3).rotation.x = Math.PI / 2;
  const ownTongue = group(jaw, 0, .06, .3);
  ball(1, M.tongue, ownTongue, 0, 0, .75, .34, .09, .9); tube([V(0, .085, .2), V(0, .1, 1.45)], .018, M.mouth, ownTongue);
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
    const z = .55 + i * .25, x = s * (z < 1 ? .68 - (z - .5) * .3 : .5 - (z > 2 ? .1 : 0)), big = i % 2 ? 1 : 1.45;
    cone(.085, .24 * big, M.tooth, upper, x, -.02 - .06 * big, z, Math.PI, 0, 10);
    cone(.07, .18 * big, M.tooth, jaw, x * .9, .06 + .05 * big, z - .03, 0, 0, 10);
  }
  for (const x of [-.24, 0, .24]) cone(.085, .26, M.tooth, upper, x, -.06, 2.3, Math.PI, 0, 10);
  const eyes = [], lids = [];
  for (const s of [-1, 1]) {
    ball(.14, M.skin, upper, s * .22, .5, 2.0, 1, .8, 1); ball(.05, M.black, upper, s * .23, .58, 2.06);
    const e = group(upper, s * .46, .86, .3); ball(.42, M.skin, e, 0, -.12, -.1); ball(.33, M.white, e, 0, .04, .12);
    eyes.push(ball(.17, M.black, e, -s * .03, .05, .42, 1, 1.15, .55)); ball(.055, M.white, e, -s * .03 + .06, .13, .52);
    const lid = group(e, 0, .04, .12); k.mesh(new THREE.SphereGeometry(.36, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.skin, lid); lids.push({ lid, s });
  }
  function face(name, o = {}) {
    const open = o.mouth ? .3 : { happy: .42, laugh: .62, shocked: .55, angry: .4, sad: .05, smug: .14, normal: .22 }[name] ?? .22;
    jaw.rotation.x = open; upper.rotation.x = -open * .18;
    lids.forEach(({ lid, s }) => {
      const x = o.blink || name === 'laugh' ? 1.55 : name === 'happy' ? -.05 : name === 'shocked' ? -.9 : name === 'smug' ? .75 : name === 'normal' ? -.35 : .35;
      lid.rotation.set(x, 0, name === 'angry' ? s * .45 : name === 'sad' ? -s * .45 : 0);
    });
    ownTongue.position.z = o.tongue ?? (name === 'happy' ? .7 : .3); ownTongue.rotation.x = name === 'happy' ? .15 : 0;
  }
  const handGroups = {};
  const parts = { torso, head, legL: legs[0], legR: legs[1], hips };
  function arm(s, o) {
    const a = group(torso, s * .92, 1.4, .25);
    const [ex, ez] = o.elbow || [0, 0];
    capsule(.25, .65, M.skin, a, 0, -.42, 0);
    const fore = group(a, 0, -.85, 0); fore.rotation.set(-ex, 0, ez);
    capsule(.21, .66, M.skin, fore, 0, -.4, 0);
    const h = group(fore, 0, -.96, 0); handGroups[s] = h;
    ball(.27, M.skin, h, 0, 0, 0, 1, .85, .9);
    for (let i = -1; i <= 1; i++) { capsule(.085, .16, M.skin, h, i * .17, -.22, .04); cone(.055, .16, M.tooth, h, i * .17, -.43, .04, Math.PI); }
    capsule(.08, .12, M.skin, h, -s * .25, -.02, .14, .6);
    a.rotation.set(-(o.pitch || 0), o.twist || 0, s * (o.roll ?? .35));
    return a;
  }
  function setPose(p = {}) {
    for (const [key, s] of [['armL', 1], ['armR', -1]]) { if (parts[key]) { torso.remove(parts[key]); parts[key].traverse(o => o.geometry?.dispose()); } parts[key] = arm(s, p[key] || {}); }
    for (const [key, s] of [['legL', 1], ['legR', -1]]) { const l = p[key] || {}; parts[key].rotation.set(-(l.pitch || 0), s * (l.yaw || 0), s * (l.roll || 0)); }
    head.rotation.set(...(p.head || [0, 0, 0])); torso.rotation.set(...(p.torso || [0, 0, 0]));
    tongue(k, head, null, null, null); ownTongue.visible = true;
  }
  /** frames 0..3: raise the hand, tongue out, touch, drag up */
  function lick(i, s = 1, base = {}) {
    const rot = new THREE.Euler([.3, .42, .52, .26][i], 0, 0);
    const palm = V(s * .3, [-1.05, -.95, -.9, -.98][i], [2.5, 2.55, 2.5, 2.5][i]).applyEuler(rot).add(head.position);
    const sho = V(s * .92, 1.4, .25), Q = e => new THREE.Euler(...e);
    const fk = ([pitch, roll, ex]) => V(0, -.96, 0).applyEuler(Q([-ex, 0, 0])).add(V(0, -.85, 0)).applyEuler(Q([-pitch, 0, s * roll])).add(sho);
    const [pitch, roll, ex] = solve(fk, palm, [1.2, 0, .8], [[-.2, 2.4], [-.9, .9], [0, 2.2]]);
    setPose({ ...base, [s > 0 ? 'armL' : 'armR']: { pitch, roll, elbow: [ex, 0] }, head: [rot.x, 0, 0] });
    face(i ? 'normal' : 'smug', { mouth: false }); jaw.rotation.x = [.1, .24, .28, .22][i]; upper.rotation.x = -.06;
    lids.forEach(({ lid }) => lid.rotation.set(i ? 1.55 : .75, 0, 0));
    if (i) {
      ownTongue.visible = false;
      const hp = fk([pitch, roll, ex]).sub(head.position).applyQuaternion(new THREE.Quaternion().setFromEuler(rot).invert());
      const onJaw = z => V(0, .08, z).applyEuler(jaw.rotation).add(jaw.position);
      const mouth = onJaw(.5), dir = hp.clone().sub(onJaw(2.2)).normalize();
      const tip = i === 1 ? onJaw(2.2).lerp(hp, .5) : hp.clone().addScaledVector(dir, -.18).add(V(0, [0, 0, -.08, .18][i], 0));
      tongue(k, head, M.tongue, mouth, tip, .2, [onJaw(1.4), onJaw(2.25)]);
    }
  }
  setPose(opts.pose); face(opts.expression || 'normal');
  return { group: root, parts, hand: s => handGroups[s], setExpression: face, setPose, lick, legLen: 1.2 };
}

// ---- props (origin at the grip or the base)
export const PROPS = {
  packet(THREE) { // generic noodle packet, no brand mark
    const k = kit(THREE), g = new THREE.Group(), c = document.createElement('canvas'); c.width = 512; c.height = 400;
    const x = c.getContext('2d'); x.fillStyle = '#e02b1d'; x.fillRect(0, 0, 512, 400); x.fillStyle = '#ffd23a'; x.beginPath(); x.ellipse(256, 240, 205, 120, 0, 0, 7); x.fill();
    x.strokeStyle = '#c98912'; x.lineWidth = 12; for (let i = 0; i < 7; i++) { x.beginPath(); for (let px = 90; px <= 420; px += 10) x.lineTo(px, 180 + i * 22 + 13 * Math.sin(px / 18 + i)); x.stroke(); }
    x.fillStyle = '#fff'; x.font = '900 100px Cairo, sans-serif'; x.textAlign = 'center'; x.fillText('نودلز', 256, 104);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const bag = new THREE.BoxGeometry(1.25, 1.0, .34, 24, 24, 4), p = bag.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * (.12 + .88 * Math.cos(p.getY(i) * Math.PI * .96) ** .5));
    bag.computeVertexNormals(); k.mesh(bag, k.soft(0xffffff, .2, .25, { map: t }), g);
    for (const s of [-1, 1]) k.slab(1.27, .09, .05, k.soft(0xd8dce4, .2, .2, { metalness: .6 }), g, 0, s * .52, 0, .02);
    return g;
  },
  sachet(THREE) {
    const k = kit(THREE), g = new THREE.Group();
    k.slab(.55, .72, .07, k.soft(0xd9dde6, .2, .22, { metalness: .7 }), g, 0, 0, 0, .06); k.slab(.42, .42, .09, k.soft(0xff7a0d, .2, .4), g, 0, -.04, 0, .1);
    return g;
  },
  pot(THREE) { // empty clay-copper cooking pot
    const k = kit(THREE), g = new THREE.Group(), m = k.soft(0xb05c2c, .2, .35, { metalness: .55, side: THREE.DoubleSide }), dark = k.soft(0x3a1d10, .05, .8);
    const pts = [[0, 0], [.55, 0], [.82, .18], [.9, .55], [.74, .95], [.82, 1.08], [.72, 1.1], [.64, .96], [.78, .55], [.7, .22], [0, .14]].map(p => new THREE.Vector2(...p));
    k.mesh(new THREE.LatheGeometry(pts, 48), m, g);
    const d = k.mesh(new THREE.CircleGeometry(.62, 40), dark, g, new THREE.Vector3(0, .5, 0)); d.rotation.x = -Math.PI / 2;
    for (const s of [-1, 1]) { const t = k.mesh(new THREE.TorusGeometry(.22, .065, 10, 24), m, g, new THREE.Vector3(s * .94, .74, 0)); t.rotation.z = 0; }
    return g;
  },
  toothbrush(THREE) { // giant: grip at the origin, bristles at the top
    const k = kit(THREE), g = new THREE.Group(), h = k.soft(0xe63b7a, .25, .3), w = k.soft(0xffffff, .2, .5), tip = k.soft(0x36c6e8, .2, .5);
    k.capsule(.17, 3.0, h, g, 0, .9, 0); k.capsule(.21, .7, k.soft(0xffd23a, .2, .35), g, 0, 0, 0);
    k.slab(.56, 1.3, .24, h, g, 0, 2.95, 0, .26);
    for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) k.capsule(.065, .42, i < 2 ? tip : w, g, (j - 1) * .16, 2.45 + i * .165, .4, Math.PI / 2);
    return g;
  },
  shield(THREE) { // Egyptian hide shield: arched top, flat foot; grip at the origin
    const k = kit(THREE), g = new THREE.Group(), c = document.createElement('canvas'); c.width = 256; c.height = 384;
    const x = c.getContext('2d'); x.fillStyle = '#e8d9b8'; x.fillRect(0, 0, 256, 384); x.fillStyle = '#7a4a26';
    for (const [a, b, r, s] of [[60, 90, 44, 30], [190, 140, 36, 52], [80, 250, 52, 34], [200, 310, 34, 40], [150, 40, 30, 18]]) { x.beginPath(); x.ellipse(a, b, r, s, a, 0, 7); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const sh = new THREE.Shape(); sh.moveTo(-.72, -.95); sh.lineTo(.72, -.95); sh.lineTo(.72, .45); sh.absarc(0, .45, .72, 0, Math.PI, false); sh.lineTo(-.72, -.95);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: .12, bevelEnabled: true, bevelSize: .06, bevelThickness: .05, bevelSegments: 3, curveSegments: 24 });
    const uv = geo.attributes.uv, p = geo.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 1.56 + .5, (p.getY(i) + 1) / 2.2);
    k.mesh(geo, [k.soft(0xffffff, .15, .8, { map: t }), k.soft(0x5a3820, .15, .8)], g);
    k.ball(.17, k.gold(0xc9892f), g, 0, .1, .16, 1, 1, .5);
    return g;
  },
  spear(THREE) { // grip at the origin
    const k = kit(THREE), g = new THREE.Group(), wood = k.soft(0x7a5030, .15, .7), bronze = k.gold(0xc9892f);
    k.cyl(.09, .09, 6.4, wood, g, 0, .9, 0, 12);
    const b = k.cone(.3, 1.0, bronze, g, 0, 4.6, 0, 0, 0, 4); b.scale.set(1, 1, .35);
    k.cyl(.15, .15, .22, bronze, g, 0, 4.0, 0, 16);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; k.capsule(.05, .38, k.cloth(0xd22f22), g, Math.sin(a) * .15, 3.7, Math.cos(a) * .15); }
    return g;
  },
};

export const CREATE = { pharaoh: createPharaoh, pharaohOrange: createPharaohOrange, vizier: createVizier, guard: createGuard, oldcook: createOldCook, croc: createCroc };
