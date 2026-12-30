// Puts the hand-built characters (KHTTAF and this video's cast) into the reel engine behind the Avatar interface:
// root, setPose(clip channels), setExpression(name, extra). Use in a shot as "character": "rig:pharaoh".
import * as THREE from "three";
// @ts-ignore plain JS so the sheet pages can import the same files
import { createKhttaf, EXPRESSIONS as KH } from "./khttaf.js";
// @ts-ignore
import { CREATE, PROPS, createChefHat } from "./cast3d.js";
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
  private held: { o: THREE.Object3D; s: number; rot: THREE.Quaternion }[] = [];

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

  /** put an item on the character: the hat on the head, the rest in the hands (right hand = s -1) */
  hold(kind: string) {
    if (kind === "hat") {
      const hat = createChefHat(THREE);
      hat.position.set(0, 0.68, -0.05); hat.rotation.z = -0.1;
      return void this.c.parts.head.add(hat);
    }
    const grip = (s: number, o: THREE.Object3D, pos: [number, number, number], rot: [number, number, number] = [0, 0, 0]) => {
      const hand = this.c.hand ? this.c.hand(s) : this.c.parts[s > 0 ? "armL" : "armR"].children.at(-1);
      o.position.set(...pos); hand.add(o);
      this.held.push({ o, s, rot: new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)) });
    };
    const carry = { roll: 0.25, pitch: 0.25, elbow: [1.1, 0] };
    if (kind === "pot") {
      this.c.setPose({ armL: { pitch: 0.7, elbow: [0.9, -0.2], hand: "open" }, armR: { pitch: 0.7, elbow: [0.9, 0.2], hand: "open" } });
      const pot = PROPS.pot(THREE); pot.scale.setScalar(1.25); pot.position.set(0, 2.45, 1.75);
      return void this.c.group.add(pot);
    }
    this.c.setPose({ armR: carry });
    if (kind === "packet") grip(-1, PROPS.packet(THREE), [0, -0.45, 0.35], [0, 0, 0.1]);
    else if (kind === "brush") grip(-1, PROPS.toothbrush(THREE), [0, -0.25, 0.1], [-0.65, 0, 0.1]);
    else if (kind === "spear") grip(-1, PROPS.spear(THREE), [0, -0.2, 0.15]);
    else if (kind === "shield") { this.c.setPose({ armR: carry, armL: carry }); grip(1, PROPS.shield(THREE), [0.15, -0.2, 0.4]); }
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
      const carries = this.held.some((h) => h.s === s);
      arm.rotation.set(-((p[side + "shoulderPitch"] ?? 0) * (carries ? 0.2 : 1) + (carries ? 14 : 0)) * R, 0, s * (0.08 + (p[side + "shoulderRoll"] ?? 0) * R));
      leg.rotation.x = -(p[side + "hipPitch"] ?? 0) * R;
      leg.position.y = this.legY[i] + (p[side + "hipLift"] ?? 0);
    }
    parts.head.rotation.set((p.headPitch ?? 0) * R, (p.headYaw ?? 0) * R, (p.headRoll ?? 0) * R);
    parts.torso.rotation.x = (p.torsoPitch ?? 0) * R;
    this.c.group.position.set(0, p.rootY ?? 0, p.rootZ ?? 0);
    const apron = parts.torso.getObjectByName("apron");
    if (apron) {
      const swing = (p["L.hipPitch"] ?? 0) * R, lead = Math.max(swing, (p["R.hipPitch"] ?? 0) * R, 0);
      apron.rotation.set(-lead * 0.6, 0, swing * 0.35);
    }
    // carried items stay upright whatever the arm does
    if (this.held.length) this.c.group.updateWorldMatrix(true, true);
    for (const h of this.held)
      h.o.quaternion.copy(h.o.parent!.getWorldQuaternion(new THREE.Quaternion()).invert()
        .multiply(this.c.group.getWorldQuaternion(new THREE.Quaternion())).multiply(h.rot));
  }

  setExpression(name: string, o?: { mouth?: unknown; blink?: boolean }) {
    let n = ALIAS[name] ?? name;
    if (this.khttaf) n = n === "angry" || n === "smug" ? "cool" : (KH as string[]).includes(n) ? n : "normal"; // approved faces only
    const key = `${n}|${!!o?.mouth}|${!!o?.blink}`;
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
