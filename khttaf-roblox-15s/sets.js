// Places = pictures ChatGPT generated (plates/). Each picture is projected from the camera it was "taken" with
// onto simple 3D shapes (floor, walls, back), so a moving camera gets real parallax and characters stand in it.
import * as THREE from 'three';

export const EYE = 6, F = 1.59; // plate camera: eye height in KHTTAF units, focal length in picture heights
export const depthOf = (hy, v) => F * EYE / (v - hy); // distance of a floor point seen at picture row v
export const xAt = (u, d) => (u - .5) * d / (F * 1.5); // world x seen at picture column u (picture is 2:3)
export const yAt = (hy, v, d) => EYE - (v - hy) * d / F;

const loader = new THREE.TextureLoader();
async function picture(name) {
  const t = await loader.loadAsync(`/khttaf-roblox-15s/plates/${name}.jpg`);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function projected(map, hy, extra = {}) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { map: { value: map }, hy: { value: hy }, kx: { value: extra.kx || 1 }, scroll: { value: 0 }, seg: { value: new THREE.Vector2(...(extra.seg || [0, 0])) } },
    vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix*vec4(position,1.); w = p.xyz; gl_Position = projectionMatrix*viewMatrix*p; }',
    fragmentShader: `uniform sampler2D map; uniform float hy, kx, scroll; uniform vec2 seg; varying vec3 w;
      void main(){
        float d = -w.z;
        if (seg.y > 0.) { float L = seg.y - seg.x, t = mod(d - scroll - seg.x, 2.*L); d = seg.x + (t < L ? t : 2.*L - t); } // endless mirrored street
        vec2 uv = vec2(.5 + ${F} * 1.5 * w.x * kx / d, 1. - (hy + ${F} * (${EYE}. - w.y) / d));
        vec3 c = texture2D(map, clamp(uv, .002, .998)).rgb;
        // undo the scene's Neutral tone mapping so the picture keeps its own colours
        float peak = max(c.r, max(c.g, c.b));
        if (peak > .72) { float p = min(peak, .975); c *= (.0576 / (1. - p) - .24 + .76) / peak; }
        gl_FragColor = vec4(c + .037, 1.);
      }`,
  });
}
const plane = (scene, w, h, mat, x, y, z, rx = 0, ry = 0) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); scene.add(m); return m;
};
// soft dark patch used for contact shadows
const blobTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 6, 64, 64, 64);
  r.addColorStop(0, 'rgba(0,0,0,.75)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
})();
export function contact(color = 0x2a1c14) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color, map: blobTex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 2; return m;
}

// lights matched to each picture + a floor that only shows shadows
function light(scene, { sky, ground, hemi, sun, sunI, from, rim, rimI, shadow, alpha, z = -21 }) {
  scene.add(new THREE.HemisphereLight(sky, ground, hemi));
  const key = new THREE.DirectionalLight(sun, sunI); key.position.set(...from).add(new THREE.Vector3(0, 0, z)); key.target.position.set(0, 0, z);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .03; key.shadow.radius = 4;
  Object.assign(key.shadow.camera, { left: -13, right: 13, top: 16, bottom: -16, near: .5, far: 70 }); scene.add(key, key.target);
  for (const [x, k] of [[8, rimI], [-9, rimI * .6]]) { const r = new THREE.DirectionalLight(rim, k); r.position.set(x, 8, -10); scene.add(r); }
  const catcher = plane(scene, 60, 60, new THREE.ShadowMaterial({ color: shadow, opacity: alpha }), 0, .01, -36, -Math.PI / 2);
  catcher.receiveShadow = true; catcher.renderOrder = 1;
}

// open place: floor up to the railing/parapet row vb, everything behind it on one upright plane
async function openSet(stage, name, hy, vb, lights) {
  const s = stage.scene(), mat = projected(await picture(name), hy), dB = depthOf(hy, vb);
  plane(s, 60, dB - 6, mat, 0, 0, -(dB + 6) / 2, -Math.PI / 2);
  plane(s, 70, 55, mat, 0, 27.5, -dB);
  light(s, lights);
  return { s, hy, dB };
}

export async function buildSets(stage) {
  const day = { sky: 0xbfdcff, ground: 0xd9b48c, hemi: 1.25, sun: 0xfff1d6, sunI: 2.3, from: [-13, 12, 6], rim: 0xbfe4ff, rimI: 1.1, shadow: 0x4a3a52, alpha: .48 };
  const sets = {
    sea: await openSet(stage, 'sea', .402, .575, day),
    quay: await openSet(stage, 'quay', .413, .632, { ...day, z: -39 }),
    roof: await openSet(stage, 'roof', .42, .617, { sky: 0xb08ad8, ground: 0xc8805a, hemi: 1.15, sun: 0xffb066, sunI: 2.5, from: [11, 9, 5], rim: 0xff8a70, rimI: 1.3, shadow: 0x3a1a4a, alpha: .4 }),
  };
  // market street: floor + two walls that scroll past, and the far arch
  const s = stage.scene(), tex = await picture('market'), hy = .43;
  const o = { kx: 1.45, seg: [37, 66] }, ground = projected(tex, hy, o), far = 86;
  plane(s, 10, far - 6, ground, 0, 0, -(far + 6) / 2, -Math.PI / 2);
  for (const x of [-5, 5]) plane(s, far - 6, 30, ground, x, 15, -(far + 6) / 2, 0, x < 0 ? Math.PI / 2 : -Math.PI / 2);
  plane(s, 40, 40, projected(tex, hy, { kx: 1.45 }), 0, 20, -far);
  light(s, { sky: 0xffe2b8, ground: 0xb98a62, hemi: 1.2, sun: 0xffd595, sunI: 2.6, from: [9, 15, 6], rim: 0xffb872, rimI: 1.1, shadow: 0x4a2c3a, alpha: .38 });
  sets.market = { s, hy, dB: far, scroll: d => { ground.uniforms.scroll.value = d; } };
  return sets;
}

// Level camera showing the crop of the picture centred on (u, v), `h` picture-heights tall.
// At rest it is the picture's own camera (no distortion); dx/dy/dz move it for parallax.
export function frameShot(cam, set, { u = .5, v = .53, h = .85, dx = 0, dy = 0, dz = 0, roll = 0 }) {
  const near = cam.near = 1, far = cam.far = 200, k = near / F, w = h * 9 / 16, uH = (u - .5) * 2 / 3;
  cam.position.set(dx, EYE + dy, dz); cam.rotation.set(0, 0, roll);
  cam.projectionMatrix.makePerspective((uH - w / 2) * k, (uH + w / 2) * k, (set.hy - (v - h / 2)) * k, (set.hy - (v + h / 2)) * k, near, far);
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  cam.updateMatrixWorld(true);
}
