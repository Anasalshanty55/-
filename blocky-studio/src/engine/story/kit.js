// Modelling helpers for the supporting cast. loft/slab/rim/cloth are the same code as the approved khttaf.js,
// so everyone gets the same bevels, folds, weave and rim light. Static geometry: no randomness, no time.
export function makeKit(THREE) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const interp = (keys, y) => {
    if (y <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (y <= keys[i][0]) {
      const [y0, v0] = keys[i - 1], [y1, v1] = keys[i];
      return v0 + (v1 - v0) * smooth(y0, y1, y);
    }
    return keys[keys.length - 1][1];
  };
  const hash = (i) => Math.abs(Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1;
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
    m.customProgramCacheKey = () => 'rim' + power + '_' + strength;
    return m;
  };
  const cloth = (color, rim = .14, o = {}) => rimmed(new THREE.MeshStandardMaterial({ color, roughness: .82, bumpMap: weave, bumpScale: 1.1, side: THREE.DoubleSide, ...o }), rim);
  const soft = (color, rim = .14, roughness = .55, o = {}) => rimmed(new THREE.MeshStandardMaterial({ color, roughness, ...o }), rim);
  const gold = (color = 0xf2b92c) => rimmed(new THREE.MeshStandardMaterial({ color, metalness: .75, roughness: .28 }), .12);

  const mesh = (geo, mat, parent, pos) => {
    const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true;
    if (pos) m.position.copy(pos);
    parent.add(m); return m;
  };
  const tube = (pts, r, mat, parent, closed = false) =>
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), Math.max(12, pts.length * 8), r, 8, closed), mat, parent);
  const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const ring = (a, b, th, n = 5) => {
    const s = Math.sin(th), c = Math.cos(th), r = 1 / Math.pow(Math.abs(s / a) ** n + Math.abs(c / b) ** n, 1 / n);
    return [r * s, r * c];
  };
  function loft({ y0, y1, a, b, fold, gap, cap = true, bend, n = 5 }, mat, parent) {
    const NY = 64, NT = 96, pos = [], uv = [], idx = [];
    const at = (y, th, off = 0) => {
      const A = interp(a, y) + off, B = interp(b, y) + off, k = 1 + (fold ? fold(y, th) : 0);
      const [x, z] = ring(A, B, th, n);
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
  const crease = (y, th, y0, depth, w = .07, ph = 0) => depth * Math.exp(-(((y - y0 - .07 * Math.sin(th * 2 + ph)) / w) ** 2)) * (.55 + .45 * Math.sin(th * 3 + ph));
  const ribs = n => (y, th) => .022 * Math.sin(th * n);
  function slab(w, h, d, mat, parent, x, y, z, r = .08) {
    const s = new THREE.Shape(), a = w / 2, c = h / 2;
    r = Math.min(r, a, c);
    s.moveTo(-a + r, -c); s.lineTo(a - r, -c); s.quadraticCurveTo(a, -c, a, -c + r); s.lineTo(a, c - r);
    s.quadraticCurveTo(a, c, a - r, c); s.lineTo(-a + r, c); s.quadraticCurveTo(-a, c, -a, c - r);
    s.lineTo(-a, -c + r); s.quadraticCurveTo(-a, -c, -a + r, -c);
    const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 3 });
    geo.translate(0, 0, -d / 2);
    return mesh(geo, mat, parent, V(x, y, z));
  }
  const ball = (r, mat, parent, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = mesh(new THREE.SphereGeometry(r, 32, 24), mat, parent, V(x, y, z)); m.scale.set(sx, sy, sz); return m; };
  const capsule = (r, len, mat, parent, x, y, z, rx = 0, rz = 0) => { const m = mesh(new THREE.CapsuleGeometry(r, len, 6, 16), mat, parent, V(x, y, z)); m.rotation.set(rx, 0, rz); return m; };
  const cone = (r, h, mat, parent, x, y, z, rx = 0, rz = 0, seg = 16) => { const m = mesh(new THREE.ConeGeometry(r, h, seg), mat, parent, V(x, y, z)); m.rotation.set(rx, 0, rz); return m; };
  const cyl = (r0, r1, h, mat, parent, x, y, z, seg = 32) => mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat, parent, V(x, y, z));
  return { THREE, V, smooth, interp, hash, rimmed, cloth, soft, gold, mesh, tube, group, loft, loop, vline, crease, ribs, slab, ball, capsule, cone, cyl };
}
