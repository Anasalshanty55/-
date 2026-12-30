// Supporting cast of «بقيت طباخ الفرعون بالغلط» + props. Same interface as khttaf.js:
// create(THREE, {expression, pose}) -> {group, parts, setExpression(name, {mouth, blink}), setPose(pose)}
import { makeKit } from './kit.js';

export const EXPRESSIONS = ['normal', 'happy', 'angry', 'shocked', 'sad', 'laugh', 'smug', 'lick']; // croc: 'happy' already sticks the tongue out
let K; const kit = THREE => (K ||= makeKit(THREE));

// ---- face painted on the skin of a rounded block head (sphere UV: front is u = .25)
function faceHead(k, parent, { skin, w, h, d, brow, eye = 1, mouthY = 0, stubble, n = 3.2 }) {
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
      // brows
      const by = Y - 17 - (name === 'shocked' ? 5 : 0), bi = name === 'angry' ? 6 : name === 'sad' ? -5 : 0, lift = name === 'smug' && s > 0 ? -5 : 0;
      g.strokeStyle = brow; g.lineWidth = 4.6; g.beginPath(); g.moveTo(s * (X - 9), by + bi + lift); g.quadraticCurveTo(s * X, by - 3 + lift, s * (X + 10), by - bi + lift); g.stroke();
    }
    const M = 24 + mouthY, open = o.mouth ? 'talk' : name;
    g.fillStyle = '#5a1418'; g.strokeStyle = ink; g.lineWidth = 2.8;
    if (open === 'lick') {
      g.beginPath(); g.moveTo(-11, M); g.quadraticCurveTo(0, M + 8, 11, M); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#f0657a'; g.beginPath(); g.moveTo(-7, M + 3); g.quadraticCurveTo(-8, M + 20, 1, M + 20); g.quadraticCurveTo(10, M + 19, 8, M + 3); g.closePath(); g.fill(); g.stroke();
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
  const face = faceHead(k, headG, { skin: cfg.skinCss, w: cfg.headW || .9, h: cfg.headH || .86, d: cfg.headD || .84, brow: cfg.brow, stubble: cfg.stubble, eye: cfg.eye, mouthY: cfg.mouthY });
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
    cfg.held?.(ctx);
  }
  setPose(opts.pose); face(opts.expression || 'normal');
  return { group: root, parts, hand: s => handGroups[s], setExpression: face, setPose, legLen };
}

// a ring of hanging strips (kilt / guard skirt)
function strips(k, parent, n, rx, rz, len, mat, tip, y = 0) {
  for (let i = 0; i < n; i++) {
    const th = i / n * Math.PI * 2, g = k.group(parent, Math.sin(th) * rx, y, Math.cos(th) * rz); g.rotation.y = th;
    const s = k.group(g); s.rotation.x = -.09;
    k.slab(2 * Math.PI * Math.max(rx, rz) / n * .8, len, .05, mat, s, 0, -len / 2, 0, .06);
    k.ball(.055, tip, s, 0, -len + .12, .06);
  }
}

export function createPharaoh(THREE, opts = {}) {
  const k = kit(THREE), { V } = k;
  const M = { top: k.cloth(0x5b21a8, .2), pants: k.cloth(0x47178a, .2), seam: k.cloth(0x8b55d0, .1), trim: k.gold(), sole: k.gold(0xc8901e), strap: k.gold(),
    gold: k.gold(), gem: k.soft(0x12c7c0, .3, .15), stripe: k.cloth(0xf3c64a, .12), hair: k.soft(0x17100d, .2, .5), bracer: k.gold() };
  const rig = human(THREE, {
    skin: 0xb9774a, skinCss: '#b9774a', brow: '#17100d', legLen: 1.75, legW: .5, torsoH: 2.0, sh: 1.12, waist: 1.08, depth: .66, belly: .14, armW: .46,
    headW: 1.02, headH: .92, headD: .92, nose: 1.35, mouthY: 6, sleeve: 'short', bracer: true, M,
    dress({ hips, torso, head, tor }) {
      const { loft, loop, vline, slab, ball, tube, group, cone, cyl, capsule, crease } = k;
      const skirtG = group(hips); skirtG.name = 'skirt';
      const skirt = loft({ y0: -1.3, y1: .1, a: [[-1.3, 1.34], [-.5, 1.2], [.1, 1.12]], b: [[-1.3, .86], [-.5, .76], [.1, .72]], fold: (y, th) => .035 * Math.sin(th * 14) * k.smooth(.1, -.8, y), cap: false }, M.top, skirtG);
      loop(skirt, -1.24, .055, M.gold, skirtG, .02); loop(skirt, -1.08, .022, M.gold, skirtG, .02);
      loop(skirt, .06, .11, M.gold, skirtG, .03);
      slab(.56, 1.2, .08, M.stripe, skirtG, 0, -.62, .92, .2); for (const y of [-.3, -.62, -.94]) slab(.44, .1, .1, M.top, skirtG, 0, y, .95, .04);
      ball(.2, M.gem, skirtG, 0, .06, .9, 1, 1, .5);
      // broad collar: three bands + pendants
      for (const [y, m, r] of [[1.95, M.gold, .09], [1.8, M.gem, .08], [1.64, M.gold, .09]]) loop(tor, y, r, m, torso, .04);
      for (let i = -3; i <= 3; i++) cone(.09, .26, M.gold, torso, i * .24, 1.45 + Math.abs(i) * .025, .76, Math.PI);
      vline(tor, 0, .15, 1.4, .05, M.gold, torso, .01);
      // cape
      const cape = new THREE.CylinderGeometry(1.2, 1.85, 3.1, 48, 24, true, Math.PI * .66, Math.PI * .68), cp = cape.attributes.position;
      for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i), f = 1 + .06 * Math.sin(x * 9) * k.smooth(1.4, -1, y); cp.setXYZ(i, x * f, y, z * .75 * f); }
      cape.computeVertexNormals(); k.mesh(cape, M.stripe, torso, V(0, .36, -.02));
      // head cloth: striped side lappets and back, no emblems
      for (const s of [-1, 1]) {
        for (let i = 0; i < 6; i++) slab(.4 + i * .025, .22, .34, i % 2 ? M.top : M.stripe, head, s * (1.04 + i * .015), .45 - i * .22, -.12, .09);
      }
      for (let i = 0; i < 6; i++) slab(1.7 - i * .06, .24, .3, i % 2 ? M.top : M.stripe, head, 0, .45 - i * .23, -.88, .11);
      // big crown
      cyl(1.03, 1.0, .34, M.gold, head, 0, .8, 0);
      loft({ y0: .95, y1: 2.45, a: [[.95, .9], [1.8, 1.02], [2.2, .9], [2.45, .45]], b: [[.95, .82], [1.8, .92], [2.2, .8], [2.45, .4]], n: 2.6 }, M.top, head);
      for (const y of [1.02, 1.9]) { const t = new THREE.TorusGeometry(y > 1.5 ? 1.0 : .92, .07, 12, 64); const m = k.mesh(t, M.gold, head, V(0, y, 0)); m.rotation.x = Math.PI / 2; m.scale.set(1, .9, 1); }
      for (let i = 0; i < 8; i++) { const th = i / 8 * Math.PI * 2; ball(.14, M.gem, head, Math.sin(th) * 1.02, .8, Math.cos(th) * 1.0, 1, 1, .6); }
      ball(.3, M.gem, head, 0, 1.45, .9, 1, 1.2, .45); const tr = new THREE.TorusGeometry(.33, .06, 12, 32); k.mesh(tr, M.gold, head, V(0, 1.45, .96)).scale.set(1, 1.2, 1);
      ball(.24, M.gold, head, 0, 2.55, 0);
      // moustache and chin tuft
      for (const s of [-1, 1]) {
        const c = new THREE.CatmullRomCurve3([V(s * .04, -.27, .99), V(s * .34, -.36, .96), V(s * .66, -.33, .84), V(s * .82, -.14, .72), V(s * .72, -.06, .77)]);
        const g = new THREE.TubeGeometry(c, 40, 1, 12), p = g.attributes.position;
        for (let i = 0; i <= 40; i++) { const o = c.getPointAt(i / 40), r = .115 * (1 - i / 46); for (let j = 0; j <= 12; j++) { const n = i * 13 + j; p.setXYZ(n, o.x + (p.getX(n) - o.x) * r, o.y + (p.getY(n) - o.y) * r, o.z + (p.getZ(n) - o.z) * r); } }
        g.computeVertexNormals(); k.mesh(g, M.hair, head);
      }
    },
  }, opts);
  return rig;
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
      if (m.map) m.color.set(0xffb45a); else { const l = m.color.getHSL({}).l; m.color.lerp(orange.clone().multiplyScalar(.82 + l * .5), .94); }
      done.set(o.material, m);
    }
    o.material = done.get(o.material); o.userData.tinted = true;
  });
  const put = (parent, n, seed, fn) => { for (let i = 0; i < n; i++) { const h = j => k.hash(seed + i * 7 + j); const [x, y, z] = fn(h); k.ball(.05 + h(3) * .08, powder, parent, x, y, z, 1, .55, 1).userData.tinted = true; } };
  put(rig.parts.head, 90, 1, h => { const a = h(1) * 6.28, r = Math.sqrt(h(2)) * .95; return [Math.sin(a) * r, 2.46 - r * r * .35, Math.cos(a) * r * .9]; });
  put(rig.parts.torso, 70, 500, h => { const a = (h(1) - .5) * 4, y = .2 + h(2) * 1.7; return [Math.sin(a) * 1.14, y, Math.cos(a) * (.7 + .12 * Math.exp(-((y - .55) ** 2)))]; });
  put(rig.parts.hips, 50, 900, h => { const a = (h(1) - .5) * 4.5, y = -h(2) * 1.1; return [Math.sin(a) * (1.14 - y * .17), y, Math.cos(a) * (.76 - y * .1)]; });
  tint();
  const set = rig.setPose; rig.setPose = p => { set(p); tint(); };
  return rig;
}
export const createPharaohOrange = (THREE, opts) => seasonOrange(THREE, createPharaoh(THREE, opts));

export function createVizier(THREE, opts = {}) {
  const k = kit(THREE), { V } = k;
  const M = { top: k.cloth(0x0d6f74, .25), pants: k.cloth(0x0a565c, .2), seam: k.cloth(0x3fa3a6, .1), trim: k.cloth(0xc9d2da, .1), sole: k.soft(0x3a2c24), strap: k.soft(0x6a4a32),
    sash: k.cloth(0x123238, .2), silver: k.gold(0xc5ccd6), hair: k.soft(0x2a2624, .25, .6) };
  return human(THREE, {
    skin: 0x9a6038, skinCss: '#9a6038', brow: '#1d1512', legLen: 2.7, legW: .34, torsoH: 2.3, sh: .7, waist: .62, depth: .42, armW: .29,
    headW: .66, headH: .9, headD: .66, nose: 1.15, eye: .9, mouthY: 4, M,
    dress({ hips, torso, head, tor }) {
      const { loft, loop, vline, slab, ball, group, cone, cyl, capsule, crease } = k;
      const robe = loft({ y0: -2.0, y1: .1, a: [[-2, .98], [-1, .78], [.1, .66]], b: [[-2, .68], [-1, .54], [.1, .45]], fold: (y, th) => .05 * Math.sin(th * 9) * k.smooth(0, -1.6, y), cap: false }, M.top, hips);
      loop(robe, -1.94, .05, M.trim, hips, .02); vline(robe, .16, -1.9, 0, .04, M.trim, hips, .02); vline(robe, -.16, -1.9, 0, .04, M.trim, hips, .02);
      loop(tor, .2, .14, M.sash, torso, .02); slab(.24, 1.3, .08, M.sash, hips, .3, -.55, .6, .08);
      loop(tor, 2.08, .09, M.silver, torso, .03); for (const y of [1.65, 1.3, .95, .6]) ball(.065, M.silver, torso, 0, y, .47);
      // tall narrow cap
      cyl(.7, .7, .3, M.sash, head, 0, .72, 0);
      loft({ y0: .85, y1: 2.2, a: [[.85, .6], [2.0, .46], [2.2, .25]], b: [[.85, .6], [2.0, .46], [2.2, .25]], n: 2.4 }, M.top, head);
      loop({ at: (y, th) => V(Math.sin(th) * .57, 1.15, Math.cos(th) * .57) }, 0, .05, M.silver, head, 0);
      cone(.13, .4, M.silver, head, 0, 2.38, 0);
      // thin drooping moustache and long pointed beard
      for (const s of [-1, 1]) k.tube([V(s * .02, -.25, .76), V(s * .3, -.33, .72), V(s * .42, -.66, .66), V(s * .46, -.98, .62)], .035, M.hair, head);
      loft({ y0: -1.75, y1: -.86, a: [[-1.75, .02], [-1.35, .15], [-.86, .2]], b: [[-1.75, .02], [-1.35, .1], [-.86, .13]], n: 2, fold: (y, th) => .06 * Math.sin(th * 14) }, M.hair, group(head, 0, 0, .56));
    },
  }, opts);
}

const GUARDS = [
  { skin: '#a96b40', helm: 'crest', tache: true }, { skin: '#c08455', helm: 'dome', tache: false },
  { skin: '#85522f', helm: 'band', tache: true }, { skin: '#b4764a', helm: 'dome', tache: true },
];
/** variant 0 is the guard with the lines; 1-3 fill the army */
export function createGuard(THREE, opts = {}) {
  const k = kit(THREE), { V } = k, v = GUARDS[(opts.variant || 0) % GUARDS.length];
  const M = { top: k.cloth(0xb3201f, .2), pants: k.cloth(0x7a1616, .2), seam: k.cloth(0x5c1010, .1), trim: k.gold(0xc98a3a), sole: k.soft(0x3b2618), strap: k.soft(0x5a3820),
    leather: k.cloth(0x6e421f, .2), bronze: k.gold(0xb8782e), crest: k.cloth(0xd22f22, .2), hair: k.soft(0x1b120d) };
  const rig = human(THREE, {
    skin: parseInt(v.skin.slice(1), 16), skinCss: v.skin, brow: '#1b120d', legLen: 2.3, legW: .47, torsoH: 2.05, sh: 1.14, waist: .86, depth: .58, armW: .45,
    headW: .84, headH: .82, headD: .8, sleeve: 'short', bracer: true, bare: true, stubble: v.tache ? 'rgba(40,22,14,.3)' : null, M: { ...M, sleeve: M.top, bracer: M.leather },
    dress({ hips, torso, head, tor }) {
      const { loft, loop, vline, slab, ball, cone, cyl, tube, capsule } = k;
      loft({ y0: -.95, y1: 0, a: [[-.95, 1.06], [0, .9]], b: [[-.95, .64], [0, .57]], cap: false }, M.top, hips);
      strips(k, hips, 14, .98, .66, 1.05, M.leather, M.bronze, .04);
      loop(tor, .08, .13, M.leather, torso, .03); slab(.44, .34, .09, M.bronze, torso, 0, .08, .68, .1);
      // breastplate and crossed belts
      const plate = loft({ y0: .85, y1: 1.85, a: [[.85, 1.02], [1.5, 1.14], [1.85, .9]], b: [[.85, .64], [1.5, .66], [1.85, .52]] }, M.bronze, torso);
      loop(plate, .9, .035, M.trim, torso); loop(plate, 1.8, .035, M.trim, torso); vline(plate, 0, .9, 1.78, .03, M.leather, torso);
      for (const s of [-1, 1]) {
        ball(.52, M.bronze, torso, s * 1.5, 1.95, 0, 1.05, .6, 1.1); ball(.07, M.leather, torso, s * 1.5, 2.26, .2);
        tube([V(s * .95, 1.9, .52), V(0, 1.35, .72), V(-s * .85, .25, .66)], .055, M.leather, torso);
      }
      // helmet with neck flap
      const dome = new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2);
      k.mesh(dome, M.bronze, head, V(0, .38, 0)).scale.set(.98, .78, .94);
      loop({ at: (y, th) => V(Math.sin(th) * .97, .4, Math.cos(th) * .93) }, 0, .07, M.trim, head, 0);
      for (let i = 0; i < 5; i++) slab(1.45 - i * .04, .2, .14, i % 2 ? M.top : M.leather, head, 0, .2 - i * .19, -.84 - i * .012, .08);
      for (const s of [-1, 1]) slab(.14, .72, .42, M.leather, head, s * .9, -.02, -.12, .06);
      if (v.helm === 'crest') for (let i = 0; i < 9; i++) { const a = -1 + i * .25; capsule(.11, .4, M.crest, head, 0, .38 + Math.cos(a) * .95, Math.sin(a) * .85, a); }
      else if (v.helm === 'dome') { cone(.16, .55, M.bronze, head, 0, 1.38, 0); ball(.12, M.crest, head, 0, 1.68, 0); }
      else loop({ at: (y, th) => V(Math.sin(th) * .86, .72, Math.cos(th) * .83) }, 0, .1, M.crest, head, 0);
      if (v.tache) for (const s of [-1, 1]) capsule(.075, .3, M.hair, head, s * .18, -.3, .83, 0, s * 1.25);
    },
  }, opts);
  return rig;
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
      const front = (y) => .72 + .3 * Math.exp(-(((y - .5) / .6) ** 2));
      const g = new THREE.PlaneGeometry(1, 1, 32, 48), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) * 2, t = p.getY(i) + .5, y = -.9 + t * 2.4, w = y > .75 ? .62 : 1.0;
        p.setXYZ(i, u * w, y, front(Math.max(y, -.1)) + .1 - .24 * u * u * (w / 1.0) + .02 * Math.sin(u * 9) * (1 - t));
      }
      g.computeVertexNormals(); k.mesh(g, M.apron, torso);
      for (const s of [-1, 1]) { tube([V(s * .6, 1.48, .8), V(s * .62, 2.0, .45), V(s * .45, 2.05, -.3)], .055, M.pocket, torso); tube([V(s * .98, .35, .72), V(s * 1.22, .34, 0), V(0, .3, -.9)], .055, M.pocket, torso); }
      slab(.86, .52, .07, M.pocket, torso, 0, .12, front(.12) + .14, .14);
      capsule(.05, .55, M.wood, torso, .2, .5, front(.4) + .18, 0, -.25); ball(.13, M.wood, torso, .3, .86, front(.6) + .18, 1, 1.3, .45);
      for (const [x, y, r, m] of [[-.45, .85, .13, M.stain], [-.3, .72, .07, M.stain], [.45, -.5, .15, M.red], [-.35, -.65, .08, M.stain]]) ball(r, m, torso, x, y, front(Math.max(y, -.1)) + .08 - .2 * x * x, 1, .8, .25);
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
  const tongue = group(jaw, 0, .06, .3);
  ball(1, M.tongue, tongue, 0, 0, .75, .34, .09, .9); tube([V(0, .085, .2), V(0, .1, 1.45)], .018, M.mouth, tongue);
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
    tongue.position.z = o.tongue ?? (name === 'happy' ? .7 : .3); tongue.rotation.x = name === 'happy' ? .15 : 0;
  }
  const handGroups = {};
  const parts = { torso, head, legL: legs[0], legR: legs[1], hips };
  function arm(s, o) {
    const a = group(torso, s * .92, 1.4, .25);
    const [ex, ez] = o.elbow || [0, 0];
    capsule(.24, .45, M.skin, a, 0, -.32, 0);
    const fore = group(a, 0, -.65, 0); fore.rotation.set(-ex, 0, ez);
    capsule(.2, .42, M.skin, fore, 0, -.28, 0);
    const h = group(fore, 0, -.72, 0); handGroups[s] = h;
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
  }
  setPose(opts.pose); face(opts.expression || 'normal');
  return { group: root, parts, hand: s => handGroups[s], setExpression: face, setPose, legLen: 1.2 };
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
