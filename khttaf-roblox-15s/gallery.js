// check stills of the places and cast: node render.mjs gallery
import * as THREE from 'three';
import { createStage } from './stage.js';
import * as places from './places.js';
import * as cast from './cast.js';
import { createKhttaf } from '../khttaf-character/khttaf.js';
const W = 540, H = 960, stage = createStage(W, H, document.getElementById('gl'));
const cam = new THREE.PerspectiveCamera(30, W / H, 1, 300);
const look = (p, t, f = 30) => { cam.fov = f; cam.position.set(...p); cam.lookAt(...t); cam.updateProjectionMatrix(); };
const shots = {};
for (const n of ['seaside', 'market', 'rooftop']) {
  const pl = places[n](THREE), s = stage.scene(pl), k = createKhttaf(THREE); k.group.position.set(-.6, 0, 1); s.add(k.group);
  shots[n] = () => { look([0, 7, 27], [0, 4, 0]); stage.render(s, cam, { exposure: pl.userData.exposure }); };
}
{
  const pl = places.seaside(THREE), s = stage.scene(pl);
  const k = createKhttaf(THREE), v = cast.createVendor(THREE), g = cast.createGull(THREE), n = cast.createNest(THREE), c = cast.createCone(THREE);
  k.group.position.set(-4, 0, 2); v.group.position.set(1, 0, 2); g.group.position.set(4.6, 0, 3); c.group.position.set(-2, 3, 4); n.group.position.set(1.4, 0, 6);
  g.fold(1);
  s.add(k.group, v.group, g.group, n.group, c.group);
  [0, 1, 2].forEach(i => { const ch = cast.createChick(THREE, i); ch.group.position.set(.6 + i * .8, .2, 6); s.add(ch.group); });
  shots.cast = () => { look([0, 6.5, 30], [.2, 3, 0], 24); stage.render(s, cam, { exposure: 1.1 }); };
  shots.close = () => { look([2.5, 4, 14], [2.8, 2.6, 2], 30); g.fold(0); stage.render(s, cam, { exposure: 1.1, focus: 12, amount: 20 }); g.fold(1); };
}
{
  const pl = places.seaside(THREE), s = stage.scene(pl);
  const a = cast.createGull(THREE), b = cast.createGull(THREE), c = cast.createGull(THREE);
  a.group.position.set(-4, 0, 14); a.fold(1); b.group.position.set(2.4, 0, 14); b.fold(0); b.group.rotation.y = -.5; c.group.position.set(-1, 6, 12); c.fold(0); c.group.rotation.y = 1.5;
  a.setExpression('sneaky'); b.setExpression('happy'); s.add(a.group, b.group, c.group);
  shots.gulls = () => { look([2.4, 12, 26], [2.4, 1.2, 14], 30); stage.render(s, cam, { exposure: 1.1 }); };
}
window.names = Object.keys(shots);
window.frame = n => shots[window.names[n]]();
document.title = 'ready';
