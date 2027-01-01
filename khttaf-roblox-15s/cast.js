import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// Procedural fabric and feather materials are deliberately small and repeatable.
function paintTexture(T, mode, colors) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d");
  x.fillStyle = colors[0];
  x.fillRect(0, 0, 256, 256);
  if (mode === "weave")
    for (let i = 0; i < 256; i += 8) {
      x.globalAlpha = 0.28;
      x.strokeStyle = i % 16 ? colors[1] : colors[2];
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(i, 0);
      x.lineTo(i, 256);
      x.moveTo(0, i);
      x.lineTo(256, i);
      x.stroke();
    }
  if (mode === "stripe") {
    for (let i = 0; i < 8; i++) {
      x.fillStyle = colors[i % colors.length];
      x.fillRect(i * 32, 0, 16, 256);
    }
    for (let y = 4; y < 256; y += 32) {
      x.globalAlpha = 0.18;
      x.strokeStyle = "#fff";
      x.beginPath();
      x.moveTo(0, y);
      x.lineTo(256, y);
      x.stroke();
    }
  }
  if (mode === "waffle") {
    x.strokeStyle = "#75451f";
    x.lineWidth = 3;
    for (let i = -256; i < 512; i += 24) {
      x.beginPath();
      x.moveTo(i, 0);
      x.lineTo(i + 256, 256);
      x.moveTo(i, 256);
      x.lineTo(i + 256, 0);
      x.stroke();
    }
    x.globalAlpha = 0.22;
    x.fillStyle = "#ffe1a2";
    for (let y = 0; y < 256; y += 24)
      for (let xx = 0; xx < 256; xx += 24) x.fillRect(xx + 5, y + 5, 5, 5);
  }
  x.globalAlpha = 1;
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(2, 2);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
function material(T, color, rough = 0.72, options = {}) {
  return new T.MeshStandardMaterial({ color, roughness: rough, ...options });
}
function fabric(T, color) {
  return material(T, color, 0.82, {
    map: paintTexture(T, "weave", ["#fff", "#9a9a9a", "#ddd"]),
    bumpMap: paintTexture(T, "weave", ["#777", "#bbb", "#555"]),
    bumpScale: 0.045,
    side: T.DoubleSide,
  });
}
function rounded(T, parent, m, pos, size, r = 0.1) {
  const q = new T.Mesh(
    new RoundedBoxGeometry(
      ...size,
      4,
      Math.min(r, size[0] / 3, size[1] / 3, size[2] / 3),
    ),
    m,
  );
  q.position.set(...pos);
  q.castShadow = q.receiveShadow = true;
  parent.add(q);
  return q;
}
function ball(T, parent, m, pos, size, seg = 28) {
  const q = new T.Mesh(new T.SphereGeometry(1, seg, Math.floor(seg * 0.65)), m);
  q.position.set(...pos);
  q.scale.set(...size);
  q.castShadow = q.receiveShadow = true;
  parent.add(q);
  return q;
}
function tube(T, parent, m, pts, r, closed = false) {
  const q = new T.Mesh(
    new T.TubeGeometry(
      new T.CatmullRomCurve3(
        pts.map((p) => new T.Vector3(...p)),
        closed,
      ),
      Math.max(10, pts.length * 6),
      r,
      8,
      closed,
    ),
    m,
  );
  q.castShadow = true;
  parent.add(q);
  return q;
}
function group(parent, x = 0, y = 0, z = 0) {
  const q = new parent.constructor();
  q.position.set(x, y, z);
  parent.add(q);
  return q;
}
function rimmed(m, strength = 0.3, power = 2.5, color = 0xc5d9ff, T) {
  m.onBeforeCompile = (s) => {
    s.uniforms.rimColor = {
      value: new T.Color(color).multiplyScalar(strength),
    };
    s.fragmentShader =
      "uniform vec3 rimColor;\n" +
      s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `outgoingLight += rimColor * pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), ${power.toFixed(1)});\n#include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => `cast-rim-${power}-${strength}`;
  return m;
}
function lathe(
  T,
  parent,
  m,
  profile,
  pos,
  rotation = [0, 0, 0],
  segments = 32,
) {
  const q = new T.Mesh(
    new T.LatheGeometry(
      profile.map((p) => new T.Vector2(...p)),
      segments,
    ),
    m,
  );
  q.position.set(...pos);
  q.rotation.set(...rotation);
  q.castShadow = q.receiveShadow = true;
  parent.add(q);
  return q;
}
function eyeParts(T, parent, x, y, z, r, white, iris, pupil, glint) {
  const socket = new T.Group();
  socket.position.set(x, y, z);
  parent.add(socket);
  ball(T, socket, white, [0, 0, 0], [r * 1.22, r * 1.35, r * 0.42]);
  ball(T, socket, iris, [0, -0.005, r * 0.33], [r * 0.67, r * 0.79, r * 0.23]);
  ball(T, socket, pupil, [0, -0.005, r * 0.5], [r * 0.36, r * 0.49, r * 0.14]);
  ball(
    T,
    socket,
    glint,
    [-r * 0.2, r * 0.3, r * 0.63],
    [r * 0.18, r * 0.2, r * 0.08],
    16,
  );
  ball(
    T,
    socket,
    glint,
    [r * 0.18, -r * 0.18, r * 0.61],
    [r * 0.08, r * 0.09, r * 0.04],
    12,
  );
  return socket;
}

export function createVendor(T) {
  const groupRoot = new T.Group();
  const skin = rimmed(material(T, 0xb9764d, 0.44), 0.22, 2.5, 0xffbf88, T),
    skinLight = material(T, 0xd18e63, 0.5),
    hair = material(T, 0x38251f, 0.62),
    shirt = fabric(T, 0xe5ded0),
    teal = fabric(T, 0x287d79),
    apron = rimmed(fabric(T, 0xd85f50), 0.08, 3, 0xffa18c, T),
    pants = fabric(T, 0x39414a),
    shoe = material(T, 0x46372f, 0.45),
    sole = material(T, 0xeee5d7, 0.48),
    white = material(T, 0xfff8e9, 0.26),
    iris = material(T, 0x593b25, 0.27),
    pupil = material(T, 0x111723, 0.16),
    highlight = material(T, 0xffffff, 0.12),
    seam = material(T, 0x9d473e, 0.75),
    metal = material(T, 0x8c969b, 0.32, { metalness: 0.65 });
  const hips = group(groupRoot, 0, 2.18, 0),
    torso = group(hips),
    head = group(torso, 0, 2.88, 0.015);
  rounded(T, hips, pants, [0, 0, 0], [1.65, 0.56, 0.92], 0.22);
  rounded(T, torso, shirt, [0, 0.98, 0], [1.95, 2.02, 1.04], 0.3);
  rounded(T, torso, teal, [0, 1.04, 0.535], [0.18, 1.8, 0.035], 0.04);
  // Sewn striped shirt panels show at both sides of the open apron.
  for (let i = 0; i < 9; i++) {
    const x = -0.78 + i * 0.195;
    rounded(
      T,
      torso,
      i % 2 ? shirt : teal,
      [x, 1.05, 0.47],
      [0.13, 1.65, 0.045],
      0.035,
    );
  }
  for (const y of [0.22, 1.92])
    tube(
      T,
      torso,
      seam,
      [
        [-0.84, y, 0.53],
        [-0.4, y - 0.025, 0.57],
        [0, y, 0.575],
        [0.4, y - 0.025, 0.57],
        [0.84, y, 0.53],
      ],
      0.012,
    );
  // soft apron bib, lower panel, pocket and cross straps
  rounded(T, torso, apron, [0, 0.45, 0.59], [1.47, 1.14, 0.16], 0.12);
  rounded(T, torso, apron, [0, 1.48, 0.59], [1.27, 0.92, 0.18], 0.12);
  tube(
    T,
    torso,
    apron,
    [
      [-0.57, 1.9, 0.62],
      [-0.46, 2.15, 0.48],
      [-0.22, 2.28, 0.18],
    ],
    0.09,
  );
  tube(
    T,
    torso,
    apron,
    [
      [0.57, 1.9, 0.62],
      [0.46, 2.15, 0.48],
      [0.22, 2.28, 0.18],
    ],
    0.09,
  );
  rounded(
    T,
    torso,
    material(T, 0xb8423e),
    [0, 0.48, 0.7],
    [0.64, 0.48, 0.07],
    0.07,
  );
  for (const yy of [0.25, 0.7])
    tube(
      T,
      torso,
      seam,
      [
        [-0.28, yy, 0.74],
        [0, yy - 0.02, 0.745],
        [0.28, yy, 0.74],
      ],
      0.012,
    );
  for (let i = 0; i < 7; i++)
    ball(
      T,
      torso,
      metal,
      [-0.61 + i * 0.2, 0.95, 0.69],
      [0.025, 0.025, 0.025],
      12,
    );
  // Head and cheeks use a broad softened block silhouette rather than a featureless sphere.
  rounded(T, head, skin, [0, 0.05, 0], [1.92, 1.9, 1.65], 0.5);
  ball(T, head, skinLight, [-0.63, -0.48, 0.59], [0.32, 0.22, 0.15]);
  ball(T, head, skinLight, [0.63, -0.48, 0.59], [0.32, 0.22, 0.15]);
  // ears are attached as rounded lobes, with warm inset centers
  for (const s of [-1, 1]) {
    ball(T, head, skin, [s * 0.99, 0.03, 0.02], [0.28, 0.38, 0.25]);
    ball(T, head, skinLight, [s * 1.08, 0.02, 0.18], [0.13, 0.22, 0.1]);
  }
  // Sculpted nose bridge and tip
  ball(T, head, skinLight, [0, -0.15, 0.82], [0.22, 0.35, 0.22]);
  ball(T, head, skin, [0, -0.3, 1.02], [0.3, 0.23, 0.24]);
  const eyeL = eyeParts(
      T,
      head,
      0.43,
      0.25,
      0.78,
      0.2,
      white,
      iris,
      pupil,
      highlight,
    ),
    eyeR = eyeParts(
      T,
      head,
      -0.43,
      0.25,
      0.78,
      0.2,
      white,
      iris,
      pupil,
      highlight,
    );
  // Upper lids and brows are separate pivots for the animation rig.
  const lidMat = skin,
    eyeLidL = group(head, 0.43, 0.36, 0.88),
    eyeLidR = group(head, -0.43, 0.36, 0.88);
  rounded(T, eyeLidL, lidMat, [0, 0.1, 0], [0.48, 0.18, 0.16], 0.08);
  rounded(T, eyeLidR, lidMat, [0, 0.1, 0], [0.48, 0.18, 0.16], 0.08);
  const browL = group(head, 0.43, 0.57, 0.78),
    browR = group(head, -0.43, 0.57, 0.78);
  tube(
    T,
    browL,
    hair,
    [
      [-0.25, 0, 0],
      [-0.08, 0.08, 0.02],
      [0.15, 0.05, 0.01],
      [0.25, -0.01, 0],
    ],
    0.065,
  );
  tube(
    T,
    browR,
    hair,
    [
      [-0.25, -0.01, 0],
      [-0.12, 0.05, 0.01],
      [0.08, 0.08, 0.02],
      [0.25, 0, 0],
    ],
    0.065,
  );
  // Hairline, swept side locks and paper cap
  ball(T, head, hair, [0, 0.87, -0.05], [0.86, 0.31, 0.68]);
  for (const s of [-1, 1]) {
    ball(T, head, hair, [s * 0.82, 0.56, 0.17], [0.28, 0.47, 0.35]);
    tube(
      T,
      head,
      hair,
      [
        [s * 0.18, 1.02, 0.31],
        [s * 0.48, 1.14, 0.28],
        [s * 0.74, 1.03, 0.19],
      ],
      0.12,
    );
  }
  rounded(T, head, white, [0, 1.12, -0.03], [1.24, 0.28, 1.08], 0.12);
  rounded(
    T,
    head,
    material(T, 0xf7f1e3),
    [0, 1.32, -0.08],
    [0.88, 0.36, 0.84],
    0.16,
  );
  tube(
    T,
    head,
    material(T, 0x9fa7a4),
    [
      [-0.48, 1.14, 0.52],
      [0, 1.13, 0.57],
      [0.48, 1.14, 0.52],
    ],
    0.025,
  );
  // Character mouth pivot: smile arc plus dark interior, swapped per expression.
  const mouth = group(head, 0, -0.58, 0.82);
  ball(T, mouth, material(T, 0x4b211d), [0, 0, 0], [0.42, 0.16, 0.1]);
  tube(
    T,
    mouth,
    material(T, 0x6d3428),
    [
      [-0.39, 0.04, 0.075],
      [-0.2, -0.04, 0.11],
      [0, -0.08, 0.12],
      [0.2, -0.04, 0.11],
      [0.39, 0.04, 0.075],
    ],
    0.035,
  );
  // Jointed sleeves and tapered lower arms retain recognizable blocky toy proportions.
  const armL = group(torso, 1.04, 1.7, 0),
    armR = group(torso, -1.04, 1.7, 0);
  for (const [a, s] of [
    [armL, 1],
    [armR, -1],
  ]) {
    rounded(T, a, shirt, [s * 0.25, -0.42, 0], [0.65, 1.18, 0.7], 0.24);
    rounded(T, a, teal, [s * 0.25, -0.94, 0], [0.68, 0.16, 0.72], 0.08);
  }
  const forearmL = group(armL, 0.22, -0.83, 0),
    forearmR = group(armR, -0.22, -0.83, 0);
  for (const [a, s] of [
    [forearmL, 1],
    [forearmR, -1],
  ]) {
    rounded(T, a, skin, [s * 0.05, -0.36, 0.03], [0.53, 0.86, 0.55], 0.2);
  }
  const handL = group(forearmL, 0.05, -0.84, 0.05),
    handR = group(forearmR, -0.05, -0.84, 0.05);
  for (const [h, s] of [
    [handL, 1],
    [handR, -1],
  ]) {
    ball(T, h, skin, [0, -0.08, 0.05], [0.3, 0.3, 0.25]);
    for (let i = 0; i < 4; i++)
      rounded(
        T,
        h,
        skin,
        [s * (i - 1.5) * 0.12, -0.32, 0.11],
        [0.115, 0.27, 0.15],
        0.06,
      );
    ball(T, h, skin, [s * 0.29, -0.11, 0.12], [0.14, 0.23, 0.15]);
  }
  const legL = group(hips, 0.45, -0.27, 0),
    legR = group(hips, -0.45, -0.27, 0);
  for (const [leg, s] of [
    [legL, 1],
    [legR, -1],
  ]) {
    rounded(T, leg, pants, [0, -0.74, 0], [0.7, 1.48, 0.72], 0.18);
    for (let i = 0; i < 3; i++)
      tube(
        T,
        leg,
        material(T, 0x56606a),
        [
          [s * 0.22, -0.42 + i * 0.11, 0.35],
          [s * 0.24, -0.48 + i * 0.11, 0.36],
        ],
        0.012,
      );
    rounded(T, leg, sole, [0, -1.53, 0.18], [0.91, 0.25, 1.16], 0.14);
    rounded(T, leg, shoe, [0, -1.34, 0.2], [0.84, 0.47, 1.08], 0.18);
    tube(
      T,
      leg,
      material(T, 0xb4aaa0),
      [
        [-0.3, -1.19, 0.69],
        [0, -1.16, 0.71],
        [0.3, -1.19, 0.69],
      ],
      0.025,
    );
  }
  const parts = {
    hips,
    torso,
    head,
    armL,
    armR,
    forearmL,
    forearmR,
    handL,
    handR,
    legL,
    legR,
    eyeL,
    eyeR,
    browL,
    browR,
    mouth,
  };
  function setExpression(name) {
    const surprised = name === "surprised",
      worried = name === "worried";
    eyeL.scale.y = eyeR.scale.y = surprised ? 1.22 : worried ? 0.82 : 1;
    eyeLidL.visible = eyeLidR.visible = worried;
    eyeLidL.scale.y = eyeLidR.scale.y = worried ? 0.74 : 1;
    browL.rotation.z = worried ? 0.26 : surprised ? -0.12 : 0;
    browR.rotation.z = worried ? -0.26 : surprised ? 0.12 : 0;
    mouth.scale.y = surprised ? 1.38 : worried ? 0.74 : 1;
    mouth.rotation.z = worried ? Math.PI : 0;
  }
  setExpression("happy");
  return { group: groupRoot, parts, setExpression };
}

// Gull: written by Claude for v2 (replaces ChatGPT's). Origin at the feet, faces +Z; parts.grip is the beak tip.
export function createGull(T) {
  const root = new T.Group();
  const mat = (c, r = .62, rim = .22) => rimmed(material(T, c, r), rim, 2.6, 0xdfe9ff, T);
  const white = mat(0xf4f1ea), shade = mat(0xdad7d2), grey = mat(0x8794a8, .7, .3), grey2 = mat(0xa3aec0, .7, .3),
    dark = mat(0x1e222b, .55, .35), orange = mat(0xf59322, .38, .15), red = mat(0xc9362b, .4, .1),
    eyeW = mat(0xfffdf6, .2, 0), iris = mat(0xd8a21c, .2, 0), pupil = mat(0x0b0c10, .12, 0), glint = new T.MeshBasicMaterial({ color: 0xffffff });
  const lid = mat(0xb9bfcb, .65, .2);

  // one feather: rounded blade with thickness, root at the origin, tip toward -Z
  function feather(parent, m, len, wid, x, y, z, ry = 0, rx = 0) {
    const s = new T.Shape(), w = wid / 2;
    s.moveTo(0, 0);
    s.bezierCurveTo(w, len * .06, w * 1.15, len * .55, w * .72, len * .86);
    s.quadraticCurveTo(w * .35, len * 1.04, 0, len);
    s.quadraticCurveTo(-w * .6, len * .98, -w * .82, len * .8);
    s.bezierCurveTo(-w * 1.05, len * .45, -w * .8, len * .08, 0, 0);
    const geo = new T.ExtrudeGeometry(s, { depth: .022, bevelEnabled: true, bevelThickness: .018, bevelSize: .018, bevelSegments: 2, curveSegments: 10 });
    geo.rotateX(-Math.PI / 2);
    const mesh = new T.Mesh(geo, m); mesh.castShadow = true;
    mesh.position.set(x, y, z); mesh.rotation.set(rx, ry, 0, "YXZ"); parent.add(mesh);
    return mesh;
  }
  const egg = (parent, m, pos, sc, rot) => { const o = ball(T, parent, m, pos, sc, 40); if (rot) o.rotation.set(...rot); return o; };

  const body = group(root, 0, 0, 0);
  // teardrop body from a lathed profile, tail end narrow
  const prof = [[.01, -1.45], [.2, -1.25], [.42, -.85], [.64, -.3], [.74, .2], [.7, .62], [.52, .95], [.28, 1.12], [.01, 1.18]].map((p) => new T.Vector2(...p));
  const torso = new T.Mesh(new T.LatheGeometry(prof, 48), white);
  torso.geometry.rotateX(Math.PI / 2); torso.position.set(0, 1.12, 0); torso.scale.y = .95; torso.castShadow = torso.receiveShadow = true; body.add(torso);
  // grey mantle over the back
  egg(body, grey, [0, 1.36, -.34], [.6, .42, .9], [-.08, 0, 0]);
  const neck = group(body, 0, 1.42, .68);
  const nm = new T.Mesh(new T.CylinderGeometry(.36, .52, .72, 32), white); nm.position.set(0, .22, .06); nm.rotation.x = .18; nm.castShadow = true; neck.add(nm);
  const head = group(neck, 0, .66, .14);
  egg(head, white, [0, 0, 0], [.56, .53, .56]);
  for (let i = 0; i < 3; i++) feather(head, white, .42 - i * .06, .13, (i - 1) * .09, .47, -.02, (i - 1) * .35, .55 + i * .1); // cheeky tuft

  // beak: curved upper mandible with hooked tip, separate lower one
  const beakTop = group(head, 0, -.06, .44);
  const upper = new T.Shape();
  upper.moveTo(0, -.06); upper.lineTo(0, .19); upper.quadraticCurveTo(.5, .2, .86, .07); upper.quadraticCurveTo(1.0, .01, .95, -.17);
  upper.quadraticCurveTo(.9, -.04, .74, -.05); upper.closePath();
  const beakGeo = (sh, w) => { const g = new T.ExtrudeGeometry(sh, { depth: w, bevelEnabled: true, bevelThickness: .06, bevelSize: .035, bevelSegments: 3, curveSegments: 16 }); g.translate(0, 0, -w / 2); g.rotateY(-Math.PI / 2); return g; };
  const um = new T.Mesh(beakGeo(upper, .17), orange); um.castShadow = true; beakTop.add(um);
  for (const s of [-1, 1]) ball(T, beakTop, dark, [s * .15, .07, .3], [.012, .022, .07], 10);
  const beakBottom = group(head, 0, -.17, .45);
  const lower = new T.Shape();
  lower.moveTo(0, -.1); lower.lineTo(0, .03); lower.lineTo(.72, .025); lower.quadraticCurveTo(.76, -.03, .68, -.05); lower.quadraticCurveTo(.4, -.07, 0, -.1);
  const lm = new T.Mesh(beakGeo(lower, .13), orange); lm.castShadow = true; beakBottom.add(lm);
  for (const s of [-1, 1]) ball(T, beakBottom, red, [s * .11, -.025, .55], [.025, .035, .07], 12);
  const grip = group(beakTop, 0, -.08, .93);

  const eyes = [], lids = [], arcs = [], brows = [];
  for (const s of [1, -1]) {
    const socket = group(head, s * .25, .11, .42); socket.rotation.y = s * .48;
    const eg = group(socket, 0, 0, 0); eyes.push(eg);
    ball(T, eg, eyeW, [0, 0, 0], [.19, .21, .13], 28);
    ball(T, eg, iris, [-s * .025, -.015, .1], [.105, .12, .05], 24);
    ball(T, eg, pupil, [-s * .03, -.02, .138], [.06, .075, .025], 20);
    ball(T, eg, glint, [-s * .07, .04, .16], [.03, .034, .016], 10);
    // upper lid: a cap that rotates down over the eye
    const lg = group(socket, 0, 0, 0); lids.push(lg);
    const cap = new T.Mesh(new T.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI * .5), lid); cap.scale.set(.205, .226, .146); lg.add(cap);
    const arc = new T.Mesh(new T.TorusGeometry(.12, .028, 8, 24, Math.PI), pupil); arc.position.set(0, -.04, .16); socket.add(arc); arcs.push(arc);
    const br = tube(T, socket, grey, [[-.17, .24, .08], [0, .29, .12], [.17, .25, .06]], .035); brows.push(br);
  }
  const [eyeL, eyeR] = eyes, [lidL, lidR] = lids;

  // spread wing: rounded leading edge + coverts + secondaries on the arm; primaries with dark tips on the hand
  const wings = [1, -1].map((s) => {
    const w = group(body, s * .5, 1.46, .1);
    egg(w, grey, [s * .6, 0, .12], [.74, .13, .27]);
    for (let i = 0; i < 6; i++) feather(w, grey, .82 - i * .015, .3, s * (.12 + i * .22), -.055 - i * .002, .08, s * -.08 * i * .5, 0);
    for (let i = 0; i < 6; i++) feather(w, grey2, .46, .27, s * (.14 + i * .21), .02, .14, s * -.05 * i, .04);
    for (let i = 0; i < 5; i++) feather(w, white, .2, .2, s * (.2 + i * .24), .1, .17, 0, .05);
    const tip = group(w, s * 1.25, 0, .02);
    egg(tip, grey, [s * .34, 0, .1], [.46, .095, .19]);
    for (let i = 0; i < 6; i++) { // fanned primaries
      const a = -s * (.12 + i * .22), len = 1.0 + Math.sin((i / 5) * Math.PI) * .16, x = s * (.02 + i * .115), z = .12 - i * .018, y = -.03 + i * .006;
      feather(tip, grey, len, .24, x, y, z, a, 0);
      feather(tip, dark, len * .46, .2, x - Math.sin(a) * len * .6, y + .03, z - Math.cos(a) * len * .6, a, 0);
    }
    for (let i = 0; i < 4; i++) feather(tip, grey2, .4, .22, s * (.05 + i * .17), .06, .14, -s * (.2 + i * .25), .03);
    // folded wing hugging the flank
    const f = group(body, s * .66, 1.34, .42);
    egg(f, grey, [-s * .05, -.04, -.52], [.17, .36, .68], [-.08, 0, 0]);
    for (let i = 0; i < 4; i++) {
      const o = feather(f, i < 2 ? grey : grey2, .92 - i * .1, .3, s * (.05 + i * .012), .08 - i * .13, -.55 - i * .02, -s * .06, 0); o.rotation.z = -s * 1.35;
    }
    for (let i = 0; i < 3; i++) { const o = feather(f, dark, .7 - i * .1, .17, -s * .02, .03 - i * .11, -1.0, s * .1, -.12 - i * .04); o.rotation.z = -s * 1.35; }
    return { w, tip, f };
  });
  const [{ w: wingL, tip: wingTipL }, { w: wingR, tip: wingTipR }] = wings;

  const tail = group(body, 0, 1.14, -1.25);
  for (let i = -3; i <= 3; i++) feather(tail, Math.abs(i) > 1 ? shade : white, .78 - Math.abs(i) * .05, .25, i * .055, -Math.abs(i) * .012, .1, -i * .11, 0);

  const legs = [1, -1].map((s) => {
    const l = group(body, s * .27, .56, .08);
    tube(T, l, orange, [[0, 0, 0], [0, -.3, -.03], [0, -.52, .02]], .055);
    for (let i = -1; i <= 1; i++) tube(T, l, orange, [[0, -.52, .02], [i * .17, -.53, .3]], .045);
    const web = new T.Shape(); web.moveTo(0, 0); web.lineTo(-.18, .29); web.quadraticCurveTo(0, .22, .18, .29); web.closePath();
    const wg = new T.ExtrudeGeometry(web, { depth: .025, bevelEnabled: false }); wg.rotateX(Math.PI / 2);
    const wm = new T.Mesh(wg, orange); wm.position.set(0, -.525, .02); l.add(wm);
    return l;
  });
  const [legL, legR] = legs;

  const parts = { body, neck, head, beakTop, beakBottom, wingL, wingR, wingTipL, wingTipR, tail, legL, legR, eyeL, eyeR, lidL, lidR, grip };
  function fold(k) { for (const { w, f } of wings) { w.visible = k < .5; f.visible = k >= .5; } }
  function setExpression(n) {
    const happy = n === "happy";
    for (const a of arcs) a.visible = happy;
    for (const [i, e] of eyes.entries()) { e.visible = !happy; e.scale.setScalar(n === "scared" ? 1.15 : 1); lids[i].visible = !happy && n !== "scared"; }
    // lid rotation: -PI/2 is fully open, 0 closes the top half
    lids.forEach((l, i) => l.rotation.set(n === "sneaky" ? -.35 : n === "soft" ? -.75 : -1.2, 0, (i ? -1 : 1) * (n === "sneaky" ? -.28 : n === "soft" ? .15 : 0), "ZXY"));
    brows.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * (n === "sneaky" ? .22 : n === "scared" || n === "soft" ? -.2 : 0); b.position.y = n === "scared" ? .07 : n === "sneaky" ? -.04 : 0; });
    beakBottom.rotation.x = happy ? .2 : 0;
  }
  fold(1); setExpression("sneaky");
  return { group: root, parts, fold, setExpression };
}

export function createChick(T, variant = 0) {
  const groupRoot = new T.Group(),
    gold = [0xf0cf69, 0xf4dc8f, 0xe7bd56][variant % 3],
    fluff = rimmed(material(T, gold, 0.8), 0.12, 2.5, 0xffe7a3, T),
    light = material(T, 0xffe8a3, 0.78),
    orange = material(T, 0xe98431, 0.44),
    red = material(T, 0xb83f35, 0.45),
    white = material(T, 0xfffdf4, 0.18),
    iris = material(T, 0x765229, 0.25),
    black = material(T, 0x14171d, 0.13),
    glint = material(T, 0xffffff, 0.1);
  const body = group(groupRoot, 0, 0, 0);
  ball(T, body, fluff, [0, 0.48, 0], [0.57, 0.52, 0.58], 30);
  const head = group(body, 0, 0.77, 0.1);
  ball(T, head, fluff, [0, 0, 0], [0.54, 0.5, 0.51], 30);
  for (let i = 0; i < 16; i++) {
    const a = i * 2.399,
      r = 0.38 + (i % 3) * 0.035,
      q = ball(
        T,
        head,
        i % 4 ? fluff : light,
        [Math.cos(a) * r, Math.sin(a) * 0.36 - 0.04, Math.sin(a) * r],
        [0.105, 0.13, 0.1],
        14,
      );
    q.rotation.z = -Math.cos(a) * 0.3;
  }
  for (let i = 0; i < 5; i++) {
    const f = new T.Mesh(
      new T.ConeGeometry(0.075, 0.25, 7),
      i % 2 ? fluff : light,
    );
    f.position.set((i - 2) * 0.1, 0.44 - Math.abs(i - 2) * 0.03, -0.04);
    f.rotation.z = (i - 2) * -0.14;
    head.add(f);
  }
  const beakTop = group(head, 0, -0.12, 0.43),
    beakBottom = group(head, 0, -0.25, 0.43);
  const upper = new T.Mesh(new T.SphereGeometry(1, 20, 12), orange);
  upper.scale.set(0.26, 0.14, 0.24);
  upper.position.set(0, 0, 0.08);
  beakTop.add(upper);
  const lower = new T.Mesh(new T.SphereGeometry(1, 20, 12), orange);
  lower.scale.set(0.23, 0.09, 0.19);
  lower.position.set(0, 0, 0.13);
  beakBottom.add(lower);
  ball(T, beakBottom, red, [0, 0.025, 0.17], [0.15, 0.045, 0.08], 16);
  const eyeL = eyeParts(
      T,
      head,
      0.25,
      0.09,
      0.43,
      0.15,
      white,
      iris,
      black,
      glint,
    ),
    eyeR = eyeParts(
      T,
      head,
      -0.25,
      0.09,
      0.43,
      0.15,
      white,
      iris,
      black,
      glint,
    );
  const wingL = group(body, 0.48, 0.47, 0),
    wingR = group(body, -0.48, 0.47, 0);
  for (const [w, s] of [
    [wingL, 1],
    [wingR, -1],
  ]) {
    ball(T, w, light, [s * 0.11, 0, 0.05], [0.28, 0.2, 0.34]);
    for (let i = 0; i < 3; i++)
      ball(
        T,
        w,
        fluff,
        [s * (0.16 + i * 0.07), -0.1, 0.12 - i * 0.08],
        [0.16, 0.07, 0.13],
        14,
      );
  }
  if (variant === 2) {
    const shell = material(T, 0xece3cf);
    for (let i = 0; i < 5; i++) {
      const f = new T.Mesh(new T.TetrahedronGeometry(0.12), shell);
      f.position.set((i - 2) * 0.1, 0.37, -0.07);
      f.rotation.set(0.2, i * 0.4, 0.1);
      head.add(f);
    }
  }
  const parts = { body, head, beakTop, beakBottom, wingL, wingR, eyeL, eyeR };
  function setExpression(n) {
    eyeL.scale.y = eyeR.scale.y = n === "hungry" ? 0.82 : 1;
    beakBottom.rotation.x = n === "hungry" ? 0.24 : 0;
  }
  setExpression("hungry");
  return { group: groupRoot, parts, setExpression };
}

export function createNest(T) {
  const group = new T.Group(),
    twig = [0x684630, 0x80583a, 0x996a44, 0x573c2e].map((c) =>
      material(T, c, 0.9),
    ),
    light = material(T, 0xb18154, 0.86),
    inside = material(T, 0x49352b, 0.92),
    shell = material(T, 0xe5ddc9, 0.7),
    feather = material(T, 0x8797a4, 0.64);
  // Irregular crossed branch loops with radial offsets create an interwoven basket rather than stacked torus rings.
  for (let layer = 0; layer < 8; layer++) {
    const y = 0.06 + layer * 0.075;
    for (let strand = 0; strand < 13; strand++) {
      const phase = strand * 2.4 + layer * 0.8,
        baseR = 1.08 + Math.sin(phase * 1.7) * 0.1,
        points = [];
      for (let j = 0; j <= 28; j++) {
        const a = (j / 28) * Math.PI * 2;
        const rr =
          baseR +
          0.075 * Math.sin(a * 5 + phase) +
          0.035 * Math.cos(a * 9 + layer);
        points.push(
          new T.Vector3(
            rr * Math.cos(a),
            y + 0.045 * Math.sin(a * 3 + phase),
            rr * Math.sin(a),
          ),
        );
      }
      const m = new T.Mesh(
        new T.TubeGeometry(
          new T.CatmullRomCurve3(points, true),
          44,
          0.045 + (strand % 3) * 0.009,
          6,
          true,
        ),
        twig[(strand + layer) % twig.length],
      );
      m.castShadow = true;
      group.add(m);
    }
  }
  // Diagonal short twigs bind the layers and leave a visibly ragged silhouette.
  for (let i = 0; i < 56; i++) {
    const a = i * 2.399,
      y = 0.08 + (i % 8) * 0.075,
      r = 1.02 + Math.sin(i * 1.3) * 0.1;
    const p0 = new T.Vector3(r * Math.cos(a), y, r * Math.sin(a)),
      p1 = new T.Vector3(
        (r + 0.16) * Math.cos(a + 0.26),
        y + 0.22,
        (r + 0.16) * Math.sin(a + 0.26),
      );
    tube(
      T,
      group,
      i % 4 === 0 ? light : twig[i % twig.length],
      [p0, p1],
      0.038,
    );
  }
  const floor = new T.Mesh(new T.CircleGeometry(0.86, 40), inside);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.18;
  group.add(floor);
  for (const [x, z] of [
    [-0.32, 0.18],
    [0.31, 0.22],
  ]) {
    const egg = new T.Mesh(new T.SphereGeometry(0.16, 18, 12), shell);
    egg.position.set(x, 0.31, z);
    egg.scale.set(0.82, 1.28, 0.8);
    egg.rotation.z = x;
    group.add(egg);
  }
  const vane = new T.Mesh(new T.ConeGeometry(0.09, 0.62, 6), feather);
  vane.position.set(0.55, 0.33, -0.25);
  vane.rotation.set(0.3, 0.4, 0.6);
  group.add(vane);
  tube(
    T,
    group,
    feather,
    [
      [0.54, 0.33, -0.25],
      [0.62, 0.35, 0.02],
      [0.72, 0.38, 0.26],
    ],
    0.018,
  );
  return { group };
}

export function createCone(T) {
  const groupRoot = new T.Group(),
    coneGroup = new T.Group(),
    waffle = material(T, 0xc98b43, 0.73, {
      map: paintTexture(T, "waffle", ["#d49a50", "#895124", "#f0c67d"]),
      bumpMap: paintTexture(T, "waffle", ["#777", "#aaa", "#555"]),
      bumpScale: 0.1,
    }),
    edge = material(T, 0xe3ad5b, 0.62),
    pink = rimmed(material(T, 0xf184a0, 0.34), 0.1, 2.3, 0xffd3d9, T),
    pinkLight = material(T, 0xffa9b9, 0.38),
    sprinkle = [0xffe47c, 0x73d9cd, 0xfff1e4, 0x9757bb].map((c) =>
      material(T, c, 0.32),
    );
  // Tapered wafer shell and raised diagonal lattice, oriented point down with origin at grip.
  const shell = new T.Mesh(
    new T.ConeGeometry(0.36, 0.72, 32, 1, false),
    waffle,
  );
  shell.rotation.x = Math.PI;
  shell.position.y = -0.38;
  shell.castShadow = true;
  coneGroup.add(shell);
  const rim = new T.Mesh(new T.TorusGeometry(0.345, 0.045, 8, 32), edge);
  rim.position.y = -0.02; rim.rotation.x = Math.PI / 2;
  coneGroup.add(rim);
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI) / 7,
      pts = [];
    for (let j = 0; j <= 8; j++) {
      const u = j / 8;
      pts.push([
        Math.cos(a + u * 0.34) * (0.34 * (1 - u) + 0.018 * u),
        -0.04 - 0.64 * u,
        Math.sin(a + u * 0.34) * (0.34 * (1 - u) + 0.018 * u),
      ]);
    }
    tube(T, coneGroup, edge, pts, 0.012);
    const b = a + 0.22,
      pts2 = [];
    for (let j = 0; j <= 8; j++) {
      const u = j / 8;
      pts2.push([
        Math.cos(b - u * 0.34) * (0.34 * (1 - u) + 0.018 * u),
        -0.04 - 0.64 * u,
        Math.sin(b - u * 0.34) * (0.34 * (1 - u) + 0.018 * u),
      ]);
    }
    tube(T, coneGroup, edge, pts2, 0.012);
  }
  groupRoot.add(coneGroup);
  const scoop = group(groupRoot, 0, 0.43, 0);
  ball(T, scoop, pink, [0, 0, 0], [0.55, 0.51, 0.55], 36);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.399,
      r = 0.42 + (i % 3) * 0.025;
    ball(
      T,
      scoop,
      i % 3 ? pink : pinkLight,
      [Math.cos(a) * r, -0.27 + Math.sin(i) * 0.025, Math.sin(a) * r],
      [0.14, 0.17, 0.14],
      18,
    );
  }
  for (let i = 0; i < 15; i++) {
    const a = i * 2.399,
      y = 0.05 + Math.sin(i * 5) * 0.29,
      r = 0.35 + (i % 4) * 0.035,
      q = rounded(
        T,
        scoop,
        sprinkle[i % 4],
        [Math.cos(a) * r, y, Math.sin(a) * r],
        [0.11, 0.035, 0.045],
        0.016,
      );
    q.rotation.y = -a;
    q.rotation.z = i % 2 ? 0.35 : -0.25;
  }
  return { group: groupRoot, parts: { cone: coneGroup, scoop } };
}
