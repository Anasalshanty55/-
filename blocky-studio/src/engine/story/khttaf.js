// KHTTAF (خطّاف) v2: parametric blocky Three.js character. Static geometry, no randomness, no time.
// createKhttaf(THREE, {expression, pose}) -> {group, parts, setExpression(name), setPose(pose)}
// Origin = between the feet, faces +Z, height ~6.2 units.
export const EXPRESSIONS = ['normal', 'happy', 'cool', 'shocked', 'sad', 'laugh'];

export function createKhttaf(THREE, opts = {}) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const interp = (keys, y) => { // keys: [y, value] ascending
    if (y <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (y <= keys[i][0]) {
      const [y0, v0] = keys[i - 1], [y1, v1] = keys[i];
      return v0 + (v1 - v0) * smooth(y0, y1, y);
    }
    return keys[keys.length - 1][1];
  };

  // woven-fabric bump, deterministic
  const weave = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'), d = g.createImageData(256, 256);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const h = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
      const v = 128 + (((x + y) >> 1) % 3) * 34 - 34 + (h - .5) * 60, i = (y * 256 + x) * 4;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  })();

  const rimmed = (m, strength, power = 3, color = 0xcfdcf5) => {
    m.onBeforeCompile = s => {
      s.uniforms.rimC = { value: new THREE.Color(color).multiplyScalar(strength) };
      s.fragmentShader = 'uniform vec3 rimC;\n' + s.fragmentShader.replace('#include <opaque_fragment>',
        `outgoingLight += rimC * pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), ${power.toFixed(1)});\n#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'rim' + power;
    return m;
  };
  const cloth = (color, rim, o = {}) => rimmed(new THREE.MeshStandardMaterial({ color, roughness: .82, bumpMap: weave, bumpScale: 1.1, side: THREE.DoubleSide, ...o }), rim);
  const M = {
    white: cloth(0xe9ebf1, .12),
    seam: cloth(0xaeb4c4, .05),
    tee: cloth(0x1d1f27, .3),
    pants: cloth(0x2a2b31, .42, { roughness: .68, bumpScale: 1.6 }),
    pantsSeam: cloth(0x4b505f, .2),
    flap: cloth(0x3a3d47, .3),
    blue: cloth(0x1560f0, .25, { roughness: .55 }),
    sole: rimmed(new THREE.MeshStandardMaterial({ color: 0xf4f5f8, roughness: .5 }), .1),
    skin: rimmed(new THREE.MeshStandardMaterial({ color: 0x0c0d12, roughness: .38 }), .55),
    metal: new THREE.MeshStandardMaterial({ color: 0x9aa2b4, metalness: .85, roughness: .3 }),
  };

  const mesh = (geo, mat, parent, pos) => {
    const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true;
    if (pos) m.position.copy(pos);
    parent.add(m); return m;
  };
  const tube = (pts, r, mat, parent, closed = false) =>
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), Math.max(12, pts.length * 8), r, 8, closed), mat, parent);
  const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

  // point on a rounded-box cross-section; th=0 is the front (+Z)
  const ring = (a, b, th, n = 5) => {
    const s = Math.sin(th), c = Math.cos(th), r = 1 / Math.pow(Math.abs(s / a) ** n + Math.abs(c / b) ** n, 1 / n);
    return [r * s, r * c];
  };
  // lofted cloth shell: bevelled block whose half-sizes follow keys over y, with optional folds and front opening
  function loft({ y0, y1, a, b, fold, gap, cap = true, bend }, mat, parent) {
    const NY = 90, NT = 128, pos = [], uv = [], idx = [];
    const at = (y, th, off = 0) => {
      const A = interp(a, y) + off, B = interp(b, y) + off, k = 1 + (fold ? fold(y, th) : 0);
      const [x, z] = ring(A, B, th);
      const p = V(x * k, y, z * k); return bend ? bend(p) : p;
    };
    const edge = y => gap ? Math.atan2(interp(gap, y), interp(b, y)) : 0;
    for (let j = 0; j <= NY; j++) {
      const y = y0 + (y1 - y0) * j / NY, g = edge(y);
      for (let i = 0; i <= NT; i++) {
        const th = g + (Math.PI * 2 - 2 * g) * i / NT, p = at(y, th);
        pos.push(p.x, p.y, p.z); uv.push(i / NT * 14, y * 4);
      }
    }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NT; i++) {
      const p = j * (NT + 1) + i, q = p + NT + 1; idx.push(p, p + 1, q, p + 1, q + 1, q);
    }
    if (cap && !gap) for (const [j, y, flip] of [[0, y0, true], [NY, y1, false]]) {
      const c = bend ? bend(V(0, y, 0)) : V(0, y, 0), ci = pos.length / 3; pos.push(c.x, c.y, c.z); uv.push(0, 0);
      for (let i = 0; i < NT; i++) { const p = j * (NT + 1) + i; flip ? idx.push(ci, p + 1, p) : idx.push(ci, p, p + 1); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    mesh(geo, mat, parent);
    return { at, edge };
  }
  const loop = (surf, y, r, mat, parent, off = .008) =>
    tube(Array.from({ length: 48 }, (_, i) => surf.at(y, i / 48 * Math.PI * 2, off)), r, mat, parent, true);
  const vline = (surf, th, ya, yb, r, mat, parent, off = .008) =>
    tube(Array.from({ length: 14 }, (_, i) => surf.at(ya + (yb - ya) * i / 13, typeof th === 'function' ? th(ya + (yb - ya) * i / 13) : th, off)), r, mat, parent);
  // fold = a soft crease around y, tilted and uneven so it does not look like a ring
  const crease = (y, th, y0, depth, w = .07, ph = 0) => depth * Math.exp(-(((y - y0 - .07 * Math.sin(th * 2 + ph)) / w) ** 2)) * (.55 + .45 * Math.sin(th * 3 + ph));
  const ribs = n => (y, th) => .022 * Math.sin(th * n);

  // rounded slab (pocket, flap, patch)
  function slab(w, h, d, mat, parent, x, y, z, r = .08) {
    const s = new THREE.Shape(), a = w / 2, c = h / 2;
    s.moveTo(-a + r, -c); s.lineTo(a - r, -c); s.quadraticCurveTo(a, -c, a, -c + r); s.lineTo(a, c - r);
    s.quadraticCurveTo(a, c, a - r, c); s.lineTo(-a + r, c); s.quadraticCurveTo(-a, c, -a, c - r);
    s.lineTo(-a, -c + r); s.quadraticCurveTo(-a, -c, -a + r, -c);
    const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 3 });
    geo.translate(0, 0, -d / 2);
    return mesh(geo, mat, parent, V(x, y, z));
  }

  const root = new THREE.Group();
  const HIP = 2.3;
  const hips = group(root, 0, HIP, 0);
  const torso = group(hips);

  // ---- torso: tee, open jacket, zip, pockets, hem
  const tee = loft({ y0: 0, y1: 2.0, a: [[0, .9], [1, .94], [1.8, .96], [2, .7]], b: [[0, .47], [1.3, .52], [1.8, .5], [2, .34]],
    fold: (y, th) => crease(y, th, .42, .025, .08, 1) + crease(y, th, .75, .018, .06, 4) }, M.tee, torso);
  tube([V(-.3, 2.0, .3), V(0, 1.86, .47), V(.3, 2.0, .3)], .045, M.pantsSeam, torso);
  const jk = loft({ y0: .14, y1: 2.04, gap: [[.14, .34], [1.2, .36], [1.75, .47], [2.04, .56]],
    a: [[.14, 1.02], [.5, 1.07], [1.5, 1.1], [1.85, 1.06], [2.04, .82]], b: [[.14, .57], [.6, .62], [1.5, .63], [1.85, .58], [2.04, .43]],
    fold: (y, th) => crease(y, th, .42, .045, .09, 2) + crease(y, th, .68, .028, .06, 5) + crease(y, th, 1.28, .022, .07, 0) }, M.white, torso);
  const hem = loft({ y0: -.06, y1: .18, gap: [[0, .34]], a: [[-.06, 1.0], [.18, 1.03]], b: [[-.06, .56], [.18, .58]], fold: ribs(70) }, M.white, torso);
  for (const s of [1, -1]) {
    const e = y => s * jk.edge(y);
    vline(jk, e, .14, 2.03, .045, M.white, torso, .004);
    vline(jk, y => s * (jk.edge(y) + .1), .18, 1.9, .009, M.seam, torso);
    for (let i = 0; i < 40; i++) { // zip teeth
      const y = .18 + i * .042, p = jk.at(y, e(y) - s * .025, .015);
      mesh(new THREE.BoxGeometry(.04, .022, .03), M.metal, torso, p);
    }
    vline(jk, y => s * (1.05 - (y - .5) * .45), .45, 1.0, .022, M.seam, torso, .01); // slanted welt pocket
    vline(jk, s * Math.PI / 2, .2, 1.55, .009, M.seam, torso);
    // chest yoke seam
    tube(Array.from({ length: 16 }, (_, i) => jk.at(1.45, s * (jk.edge(1.45) + (1.55 - jk.edge(1.45)) * i / 15), .006)), .01, M.seam, torso);
  }
  vline(jk, Math.PI, .2, 1.3, .009, M.seam, torso);
  loop(hem, .17, .014, M.seam, torso);
  const zp = jk.at(.3, jk.edge(.3), .06); slab(.07, .16, .02, M.metal, torso, zp.x, zp.y, zp.z, .02);

  // ---- hood: thick collar roll + the bag hanging on the back
  {
    const curve = new THREE.CatmullRomCurve3([V(.46, 1.9, .53), V(.8, 2.06, .2), V(.72, 2.2, -.45), V(0, 2.22, -.78), V(-.72, 2.2, -.45), V(-.8, 2.06, .2), V(-.46, 1.9, .53)]);
    const N = 120, R = 18, geo = new THREE.TubeGeometry(curve, N, 1, R, false), p = geo.attributes.position;
    for (let i = 0; i <= N; i++) {
      const t = i / N, c = curve.getPointAt(t), rad = .07 + .2 * Math.pow(Math.sin(Math.PI * t), .8);
      for (let j = 0; j <= R; j++) {
        const k = i * (R + 1) + j, k2 = rad * (1 + .06 * Math.sin(t * 46 + j * .7));
        p.setXYZ(k, c.x + (p.getX(k) - c.x) * k2, c.y + (p.getY(k) - c.y) * k2, c.z + (p.getZ(k) - c.z) * k2);
      }
    }
    geo.computeVertexNormals(); mesh(geo, M.white, torso);
    for (const s of [1, -1]) mesh(new THREE.SphereGeometry(.072, 12, 8), M.white, torso, V(s * .46, 1.9, .53));
    const bag = new THREE.SphereGeometry(1, 64, 48), q = bag.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const x = q.getX(i), y = q.getY(i), z = q.getZ(i);
      const w = .84 * (1 - .24 * smooth(.2, -1, y)), fold = 1 + .07 * Math.sin(x * 7 + y * 3) * smooth(.3, -.6, y);
      q.setXYZ(i, Math.sign(x) * Math.abs(x) ** .72 * w * .97, (y < 0 ? -((-y) ** .8) : y) * .6, z * .25 * fold);
    }
    bag.computeVertexNormals(); mesh(bag, M.white, torso, V(0, 1.62, -.66));
    tube(Array.from({ length: 9 }, (_, i) => { const t = .9 - i * .225; return V(0, 1.62 + t * .59, -.662 - .25 * Math.sqrt(1 - t * t) * (1 + .07 * Math.sin(t * 3) * smooth(.3, -.6, t))); }), .011, M.seam, torso);
  }
  // ---- drawstrings
  for (const s of [1, -1]) {
    const x = s * .43, L = s > 0 ? .92 : 1.08;
    tube([V(x, 1.93, .6), V(x * 1.14, 1.66, .71), V(x * 1.1, 1.3, .72), V(x * 1.18, 1.95 - L, .72)], .034, M.blue, torso);
    mesh(new THREE.CylinderGeometry(.045, .045, .17, 12), M.sole, torso, V(x * 1.19, 1.89 - L, .72));
  }

  // ---- hips and belt line
  loft({ y0: -.38, y1: .12, a: [[-.38, .9], [-.1, .97]], b: [[-.38, .46], [-.1, .53]] }, M.pants, hips);
  tube([V(.02, .0, .545), V(.06, -.18, .54), V(.02, -.34, .48)], .012, M.pantsSeam, hips);

  // ---- legs: baggy cargo, bunched over high sneakers
  function makeLeg(s) {
    const leg = group(hips, s * .53, -.05, 0);
    const lg = loft({ y0: -1.82, y1: .02, a: [[-1.82, .38], [-1.6, .52], [-1.15, .53], [-.75, .49], [0, .47]], b: [[-1.82, .42], [-1.6, .57], [-1.15, .58], [-.75, .53], [0, .5]],
      fold: (y, th) => crease(y, th, -1.62, .1, .06, s) - .04 * Math.exp(-(((y + 1.5) / .05) ** 2)) + crease(y, th, -1.36, .075, .065, 2 + s) + crease(y, th, -.98, .05, .06, 4) + crease(y, th, -.22, .03, .07, 1) }, M.pants, leg);
    vline(lg, s * .12, -1.55, -.2, .009, M.pantsSeam, leg);
    vline(lg, s * Math.PI / 2, -1.55, -.1, .011, M.pantsSeam, leg);
    loop(lg, -1.76, .022, M.pantsSeam, leg);
    // cargo pocket on the outer side, wrapping slightly to the front
    const pk = group(leg, 0, -.82, 0); pk.rotation.y = s * 1.05;
    const z = Math.min(interp([[0, .53]], 0), .55);
    slab(.62, .6, .06, M.pants, pk, 0, -.05, z - .02);
    slab(.66, .19, .08, M.flap, pk, 0, .28, z, .05);
    for (const yy of [.19, -.32]) tube([V(-.3, yy, z + .045), V(0, yy - .012, z + .05), V(.3, yy, z + .045)], .01, M.pantsSeam, pk);
    for (const xx of [-.31, .31]) tube([V(xx * .93, .15, z + .025), V(xx * .93, -.3, z + .025)], .01, M.pantsSeam, pk);
    mesh(new THREE.SphereGeometry(.04, 12, 8), M.metal, pk, V(0, .25, z + .07));
    sneaker(group(leg, s * .02, -2.25, .06), s);
    return leg;
  }
  // side profile (z, y) extruded across the foot
  function side(pts, width, mat, parent, bevel = .07) {
    const sh = new THREE.Shape();
    sh.moveTo(pts[0][0], pts[0][1]); sh.splineThru(pts.slice(1).map(p => new THREE.Vector2(...p)));
    const geo = new THREE.ExtrudeGeometry(sh, { depth: width - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 16 });
    geo.translate(0, 0, -(width - 2 * bevel) / 2); geo.rotateY(-Math.PI / 2);
    return mesh(geo, mat, parent);
  }
  function sneaker(g, s) {
    g.rotation.y = s * .12;
    side([[-.46, .07], [.2, .06], [.76, .09], [.83, .17], [.78, .23], [.2, .2], [-.46, .21], [-.46, .07]], 1.0, M.sole, g, .055);
    side([[-.4, .23], [.1, .23], [.72, .24], [.73, .4], [.5, .52], [.22, .66], [.08, .86], [-.14, .86], [-.33, .78], [-.4, .5], [-.4, .23]], .92, M.blue, g, .11);
    side([[.56, .23], [.76, .25], [.76, .37], [.66, .42], [.56, .36], [.56, .23]], .9, M.sole, g, .08);
    for (let i = 0; i < 4; i++) {
      const z = .46 - i * .11, y = .575 + i * .062;
      tube([V(-.27, y - .03, z - .02), V(0, y + .035, z), V(.27, y - .03, z - .02)], .028, M.sole, g);
    }
    for (const x of [-.466, .466]) {
      tube([V(x, .34, -.36), V(x, .46, -.05), V(x, .4, .42)], .03, M.sole, g);
      tube([V(x * 1.08, .14, -.44), V(x * 1.08, .13, .2), V(x * 1.08, .16, .74)], .016, M.blue, g);
    }
    tube([V(-.3, .86, -.14), V(0, .9, .04), V(.3, .86, -.14)], .055, M.sole, g); // padded collar
  }

  // ---- arms: sleeve with elbow bend, ribbed cuff, gloved hand
  const capsule = (r, len, parent, x, y, z, rx = 0, rz = 0) => { const m = mesh(new THREE.CapsuleGeometry(r, len, 6, 16), M.skin, parent, V(x, y, z)); m.rotation.set(rx, 0, rz); return m; };
  function hand(g, kind, s) {
    const pg = new THREE.SphereGeometry(1, 32, 24), pp = pg.attributes.position, sq = v => Math.sign(v) * Math.abs(v) ** .55;
    for (let i = 0; i < pp.count; i++) pp.setXYZ(i, sq(pp.getX(i)) * .23, sq(pp.getY(i)) * .27, sq(pp.getZ(i)) * .26);
    pg.computeVertexNormals(); mesh(pg, M.skin, g, V(0, -.22, 0));
    if (kind === 'open') {
      for (let i = 0; i < 4; i++) capsule(.072, .2, g, 0, -.52, -.18 + i * .12, (1.5 - i) * -.09);
      capsule(.085, .18, g, -s * .06, -.3, .3, -.75);
    } else {
      for (let i = 0; i < 4; i++) capsule(.072, .2, g, -s * .07, -.43, -.17 + i * .115, 0, Math.PI / 2);
      if (kind === 'thumb') capsule(.095, .28, g, -s * .02, -.02, .34, Math.PI / 2 - .12);
      else capsule(.085, .2, g, -s * .08, -.3, .25, .5);
    }
  }
  function makeArm(s, o) {
    const arm = group(torso, s * 1.45, 1.66, 0);
    const [bx, bz] = o.elbow || [0, 0], E = -.78;
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-bx, 0, bz));
    const bend = p => {
      const t = smooth(E + .3, E - .3, p.y), qt = new THREE.Quaternion().slerp(q, t);
      return p.sub(V(0, E, 0)).applyQuaternion(qt).add(V(0, E, 0));
    };
    const sl = loft({ y0: -1.5, y1: .36, bend, a: [[-1.5, .34], [-1.3, .44], [-.8, .41], [0, .44], [.14, .42], [.26, .36], [.33, .27], [.36, .17]], b: [[-1.5, .36], [-1.3, .48], [-.8, .44], [0, .48], [.14, .46], [.26, .4], [.33, .3], [.36, .2]],
      fold: (y, th) => crease(y, th, -1.33, .09, .055, s) + crease(y, th, -.9, .085, .055, 2) + crease(y, th, -.66, .07, .05, 4) + crease(y, th, -.3, .03, .06, 1) }, M.white, arm);
    vline(sl, s * Math.PI / 2, -1.35, .2, .009, M.seam, arm);
    loop(sl, .04, .009, M.seam, arm);
    const cf = loft({ y0: -1.72, y1: -1.46, bend, a: [[-1.72, .29], [-1.46, .35]], b: [[-1.72, .31], [-1.46, .37]], fold: ribs(36) }, M.white, arm);
    loop(cf, -1.62, .03, M.blue, arm, .012);
    const h = group(arm); h.position.copy(bend(V(0, -1.66, 0))); h.quaternion.copy(q);
    if (o.wrist) h.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...o.wrist)));
    hand(h, o.hand || 'fist', s);
    arm.rotation.set(-(o.pitch || 0), o.twist || 0, s * (o.roll ?? .06));
    return arm;
  }

  // ---- head: glossy black ball, face painted as unlit texture so highlights and shade never dim the eyes
  const head = group(torso, 0, 2.99, .04);
  const FW = 4096, FH = 2048, face = document.createElement('canvas'); face.width = FW; face.height = FH;
  const faceTex = new THREE.CanvasTexture(face); faceTex.colorSpace = THREE.SRGBColorSpace; faceTex.anisotropy = 16;
  const headMat = rimmed(new THREE.MeshPhysicalMaterial({ color: 0x020204, roughness: .5, clearcoat: .6, clearcoatRoughness: .2, specularIntensity: .25, envMapIntensity: .45,
    emissive: 0xffffff, emissiveMap: faceTex }), .7, 3.5);
  mesh(new THREE.SphereGeometry(1.01, 128, 96), headMat, head).receiveShadow = false;
  mesh(new THREE.CylinderGeometry(.34, .38, .4, 32), M.skin, torso, V(0, 2.0, 0));

  function setExpression(name, o = {}) {
    const g = face.getContext('2d'), d = FW / 360;
    g.fillStyle = '#000'; g.fillRect(0, 0, FW, FH);
    g.save(); g.translate(FW * .25, FH / 2); g.scale(d, d); // units = degrees, (0,0) = face centre, +y down
    g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
    const X = 21, Y = -1;
    // white oval cut by a lid: depth 0..1 of the eye height, slope >0 = inner side lower (angry), <0 = outer side lower (sad)
    const eye = (s, rx, ry, depth = 0, slope = 0, y = Y) => {
      g.save(); g.translate(s * X, y);
      if (depth || slope) {
        const top = -ry + 2 * ry * depth;
        g.beginPath(); g.moveTo(-30, top + s * slope * 30); g.lineTo(30, top - s * slope * 30); g.lineTo(30, 40); g.lineTo(-30, 40); g.clip();
      }
      g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.restore();
    };
    const arc = s => { g.lineWidth = 5.6; g.beginPath(); g.moveTo(s * X - 11, Y + 5); g.quadraticCurveTo(s * X, Y - 17, s * X + 11, Y + 5); g.stroke(); };
    for (const s of [-1, 1]) {
      if (o.blink) { g.lineWidth = 5.6; g.beginPath(); g.moveTo(s * X - 11, Y + 1); g.quadraticCurveTo(s * X, Y + 7, s * X + 11, Y + 1); g.stroke(); }
      else if (name === 'normal') eye(s, 11.5, 14.5);
      else if (name === 'cool') eye(s, 13.5, 13.5, .36, .42);
      else if (name === 'shocked') eye(s, 13.5, 19, 0, 0, -3);
      else if (name === 'sad') eye(s, 12.5, 13, .34, -.4, 2);
      else arc(s);
    }
    const red = '#f0364a';
    if (o.mouth) { g.fillStyle = red; g.beginPath(); g.ellipse(0, 24, 7.5, 5.5, 0, 0, Math.PI * 2); g.fill(); g.restore(); faceTex.needsUpdate = true; return; }
    if (name === 'laugh') { g.fillStyle = red; g.beginPath(); g.moveTo(-13, 17); g.quadraticCurveTo(0, 20, 13, 17); g.quadraticCurveTo(11, 36, 0, 36); g.quadraticCurveTo(-11, 36, -13, 17); g.fill(); g.fillStyle = '#ff8a94'; g.beginPath(); g.ellipse(0, 31.5, 6, 3, 0, 0, Math.PI * 2); g.fill(); }
    if (name === 'shocked') { g.fillStyle = red; g.beginPath(); g.ellipse(0, 27, 5, 7, 0, 0, Math.PI * 2); g.fill(); }
    if (name === 'happy') { g.strokeStyle = red; g.lineWidth = 3.6; g.beginPath(); g.moveTo(-8, 21); g.quadraticCurveTo(0, 29, 8, 21); g.stroke(); }
    g.restore(); faceTex.needsUpdate = true;
  }

  const parts = { torso, head, legL: makeLeg(1), legR: makeLeg(-1) };
  // pose: {armL:{pitch,roll,twist,elbow:[forward,side],hand:'fist'|'open'|'thumb',wrist:[x,y,z]}, armR, legL:{roll,yaw,pitch}, legR, head:[x,y,z], torso:[x,y,z]}
  // armL is the character's left (+X). Arms are rebuilt per pose; head/torso/legs only rotate.
  function setPose(p = {}) {
    for (const [k, s] of [['armL', 1], ['armR', -1]]) {
      if (parts[k]) { torso.remove(parts[k]); parts[k].traverse(o => o.geometry?.dispose()); }
      parts[k] = makeArm(s, p[k] || {});
    }
    for (const [k, s] of [['legL', 1], ['legR', -1]]) { const l = p[k] || {}; parts[k].rotation.set(-(l.pitch || 0), s * (l.yaw || 0), s * (l.roll || 0)); }
    head.rotation.set(...(p.head || [0, 0, 0])); torso.rotation.set(...(p.torso || [0, 0, 0]));
  }
  setPose(opts.pose); setExpression(opts.expression || 'normal');
  return { group: root, parts, setExpression, setPose };
}
