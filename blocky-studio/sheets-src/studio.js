// Lighting, environment and contact shadows copied from the approved khttaf-character/scene.js.
import * as THREE from 'three';
export function studio(W, H, fgCanvas) {
const renderer = canvas => {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(devicePixelRatio); r.setSize(W, H);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.NeutralToneMapping; return r;
};
const fg = renderer(fgCanvas);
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
    const p = leg.localToWorld(new THREE.Vector3(0, -(k.legLen ?? 2.2), .2));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.1), new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(p.x, .005, p.z); k.group.parent.add(m);
  }
}
  return { fg, makeScene, contact };
}
