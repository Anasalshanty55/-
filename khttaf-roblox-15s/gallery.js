// gull check still: node render.mjs gallery <dir>
import * as THREE from 'three';
import { createStage } from './stage.js';
import * as cast from './cast.js';
const W = 1080, H = 1080, stage = createStage(W, H, document.getElementById('gl'));
const s = stage.scene(); s.background = new THREE.Color(0x6ab4ee);
s.add(new THREE.HemisphereLight(0xcfe8ff, 0x8a6a50, 1.1));
const sun = new THREE.DirectionalLight(0xfff0d8, 2.6); sun.position.set(-5, 9, 7); s.add(sun);
const add = (x, y, k, yaw, expr, rx = 0) => { const g = cast.createGull(THREE); g.group.position.set(x, y, 0); g.group.rotation.set(rx, yaw, 0, 'YXZ'); g.fold(k); g.setExpression(expr); s.add(g.group); return g; };
add(-3.4, .2, 1, .6, 'sneaky'); add(0, .2, 1, 1.57, 'soft'); add(3.4, .2, 1, 0, 'scared');
add(-2.4, 4.2, 0, .5, 'sneaky', .25); const g = add(3, 4.4, 0, 1.2, 'happy', .15); g.parts.wingL.rotation.z = .5; g.parts.wingR.rotation.z = -.5;
const cam = new THREE.PerspectiveCamera(32, 1, 1, 100); cam.position.set(0, 6, 20); cam.lookAt(0, 3, 0);
window.names = ['gulls']; window.frame = () => stage.render(s, cam, {});
document.title = 'ready';
