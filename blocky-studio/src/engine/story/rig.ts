// Puts the hand-built characters (KHTTAF and this video's cast) into the reel engine behind the Avatar interface:
// root, setPose(clip channels), setExpression(name, extra). Use in a shot as "character": "rig:pharaoh".
import * as THREE from "three";
// @ts-ignore plain JS so the sheet pages can import the same files
import { createKhttaf, EXPRESSIONS as KH } from "./khttaf.js";
// @ts-ignore
import { CREATE } from "./cast3d.js";
import { gaitPose, pathAt, type PathKey } from "./gait";

const R = Math.PI / 180;
// engine expression names -> ours
const ALIAS: Record<string, string> = { neutralTalk: "normal", bigHappy: "happy", angryTalk: "angry", angryFrown: "angry", hollowShock: "shocked", scream: "shocked", worried: "sad" };

export class Rig {
  readonly root = new THREE.Group();
  private c: any;
  private legY: number[];
  private legLen: number;
  private face = "";
  private khttaf: boolean;

  constructor(name: string, expression?: string) {
    this.khttaf = name === "khttaf";
    const make = this.khttaf ? createKhttaf : CREATE[name];
    if (!make) throw new Error(`unknown rig "${name}". Known: khttaf, ${Object.keys(CREATE).join(", ")}`);
    this.c = make(THREE, {});
    this.root.add(this.c.group);
    this.legY = [this.c.parts.legL.position.y, this.c.parts.legR.position.y];
    this.legLen = this.c.legLen ?? 2.2;
    this.setExpression(expression ?? "normal");
  }

  walk(pose: Record<string, number>, path: PathKey[], f: number, clip?: string) {
    const { seg } = pathAt(path, f);
    // standing at a path end or between segments: drop the looping clip's swing
    for (const k of ["L.hipPitch", "R.hipPitch", "L.shoulderPitch", "R.shoulderPitch"]) pose[k] = 0;
    if (seg && clip) Object.assign(pose, gaitPose(clip === "walk" ? "walk" : "run", seg.d, seg.len, this.legLen));
  }

  /** limbs only rotate (the factories' setPose rebuilds geometry, too slow per frame) */
  setPose(p: Record<string, number>) {
    const { parts } = this.c;
    for (const [s, arm, leg, i] of [[1, parts.armL, parts.legL, 0], [-1, parts.armR, parts.legR, 1]] as const) {
      const side = s > 0 ? "L." : "R.";
      arm.rotation.set(-(p[side + "shoulderPitch"] ?? 0) * R, 0, s * (0.08 + (p[side + "shoulderRoll"] ?? 0) * R));
      leg.rotation.x = -(p[side + "hipPitch"] ?? 0) * R;
      leg.position.y = this.legY[i] + (p[side + "hipLift"] ?? 0);
    }
    parts.head.rotation.set((p.headPitch ?? 0) * R, (p.headYaw ?? 0) * R, (p.headRoll ?? 0) * R);
    parts.torso.rotation.x = (p.torsoPitch ?? 0) * R;
    this.c.group.position.set(0, p.rootY ?? 0, p.rootZ ?? 0);
  }

  setExpression(name: string, o?: { mouth?: unknown; blink?: boolean }) {
    let n = ALIAS[name] ?? name;
    if (this.khttaf) n = n === "angry" || n === "smug" ? "cool" : (KH as string[]).includes(n) ? n : "normal"; // approved faces only: no blink or mouth flaps
    const key = this.khttaf ? n : `${n}|${!!o?.mouth}|${!!o?.blink}`;
    if (key === this.face) return;
    this.face = key;
    this.c.setExpression(n, { mouth: !!o?.mouth, blink: !!o?.blink });
  }
}

// soft studio reflections and the two cool back lights from the approved scene.js
const envs = new WeakMap<THREE.WebGLRenderer, THREE.Texture>();
export const lightRigs = (renderer: THREE.WebGLRenderer, scene: THREE.Scene) => {
  let env = envs.get(renderer);
  if (!env) {
    const s = new THREE.Scene(); s.background = new THREE.Color(0x3b4256);
    for (const [w, h, pos, color, k] of [[6, 3, [-4, 9, 0.8], 0xffffff, 2.2], [1.2, 7, [8, 1, -4], 0xbcd4ff, 2.6], [1.2, 7, [-8, 0, -4], 0xbcd4ff, 1.6]] as const) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(pos[0], pos[1], pos[2]); m.lookAt(0, 0, 0); s.add(m);
    }
    envs.set(renderer, (env = new THREE.PMREMGenerator(renderer).fromScene(s, 0.03).texture));
  }
  scene.environment = env; scene.environmentIntensity = 0.55;
  for (const [x, k] of [[7, 2.6], [-8, 1.6]]) { const rim = new THREE.DirectionalLight(0xa9c8ff, k); rim.position.set(x, 6, -8); scene.add(rim); }
};
