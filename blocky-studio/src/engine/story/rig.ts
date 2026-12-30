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

// ---- bending: legs have no knee joint and skirts do not follow legs, so their vertices are rotated about the x axis
type Bent = { geo: THREE.BufferGeometry; pos: Float32Array; nor: Float32Array; toGroup: THREE.Matrix4; back: THREE.Matrix4 };
const bent = new WeakMap<THREE.Object3D, Bent[]>();
const step = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function bendGroup(group: THREE.Object3D, pivotY: number, angle: (p: THREE.Vector3) => number) {
  let list = bent.get(group);
  if (!list) {
    group.updateWorldMatrix(true, true);
    const inv = group.matrixWorld.clone().invert();
    list = [];
    group.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return;
      m.geometry = m.geometry.clone();
      const toGroup = inv.clone().multiply(m.matrixWorld);
      list!.push({ geo: m.geometry, pos: Float32Array.from(m.geometry.attributes.position.array), nor: Float32Array.from(m.geometry.attributes.normal.array), toGroup, back: toGroup.clone().invert() });
    });
    bent.set(group, list);
  }
  const v = new THREE.Vector3(), n = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0);
  for (const b of list) {
    const pos = b.geo.attributes.position, nor = b.geo.attributes.normal;
    for (let i = 0; i < pos.count; i++) {
      v.fromArray(b.pos, i * 3).applyMatrix4(b.toGroup); n.fromArray(b.nor, i * 3).transformDirection(b.toGroup);
      const a = angle(v);
      if (a) { v.y -= pivotY; v.applyAxisAngle(X, a); v.y += pivotY; n.applyAxisAngle(X, a); }
      v.applyMatrix4(b.back); n.transformDirection(b.back);
      pos.setXYZ(i, v.x, v.y, v.z); nor.setXYZ(i, n.x, n.y, n.z);
    }
    pos.needsUpdate = nor.needsUpdate = true; b.geo.computeBoundingSphere();
  }
}

export class Rig {
  readonly root = new THREE.Group();
  private c: any;
  private legY: number[];
  private legLen: number;
  private face = "";
  private khttaf: boolean;
  private held: { o: THREE.Object3D; s: number; rot: THREE.Quaternion }[] = [];

  private dirty = false;
  private carry: any = {};
  private knees = false;

  constructor(name: string, expression?: string) {
    const [kind, variant] = name.split(":");
    this.khttaf = kind === "khttaf";
    const make = this.khttaf ? createKhttaf : CREATE[kind];
    if (!make) throw new Error(`unknown rig "${name}". Known: khttaf, ${Object.keys(CREATE).join(", ")}`);
    this.c = make(THREE, { variant: Number(variant ?? 0) });
    this.root.add(this.c.group);
    this.legY = [this.c.parts.legL.position.y, this.c.parts.legR.position.y];
    this.legLen = this.c.legLen ?? 2.2;
    this.setExpression(expression ?? "normal");
  }

  private hand(s: number): THREE.Object3D {
    return this.c.hand ? this.c.hand(s) : this.c.parts[s > 0 ? "armL" : "armR"].children.at(-1);
  }

  /** rebuild the factory pose (it replaces the arms), carrying held items over to the new hands */
  private pose(p: any) {
    for (const h of this.held) h.o.removeFromParent();
    this.c.setPose(p);
    for (const h of this.held) this.hand(h.s).add(h.o);
  }

  /** put an item on the character: the hat on the head, the rest in the hands (right hand = s -1) */
  hold(kind: string) {
    if (kind === "hat") {
      const hat = createChefHat(THREE);
      hat.position.set(0, 0.68, -0.05); hat.rotation.z = -0.1;
      return void this.c.parts.head.add(hat);
    }
    const grip = (s: number, o: THREE.Object3D, pos: [number, number, number], rot: [number, number, number] = [0, 0, 0]) => {
      o.position.set(...pos); this.hand(s).add(o);
      this.held.push({ o, s, rot: new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)) });
    };
    const carry = { roll: 0.25, pitch: 0.25, elbow: [1.1, 0] };
    if (kind === "sachet") { // caught between the crocodile's teeth, camera side
      const o = PROPS.sachet(THREE); o.scale.setScalar(1.75); o.position.set(0.5, -0.42, 1.65); o.rotation.set(0.35, Math.PI / 2, 0);
      return void this.c.parts.head.add(o);
    }
    if (kind === "pot") {
      this.carry = { armL: { pitch: 0.7, elbow: [0.9, -0.2], hand: "open" }, armR: { pitch: 0.7, elbow: [0.9, 0.2], hand: "open" } };
      this.pose(this.carry);
      const pot = PROPS.pot(THREE); pot.scale.setScalar(1.25); pot.position.set(0, this.legLen + 0.25, 1.75);
      return void this.c.group.add(pot);
    }
    if (kind === "logs") {
      this.carry = { armL: { pitch: 0.6, elbow: [1.0, -0.2], hand: "open" }, armR: { pitch: 0.6, elbow: [1.0, 0.2], hand: "open" } };
      this.pose(this.carry);
      const wood = new THREE.MeshStandardMaterial({ color: "#7a4e28", roughness: 0.9 });
      for (const [y, z] of [[0, 0], [0, 0.45], [0.36, 0.22]]) {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.3, 12), wood); m.rotation.z = Math.PI / 2; m.position.set(0, this.legLen + 0.45 + y, 1.15 + z); m.castShadow = true; this.c.group.add(m);
      }
      if (this.khttaf) this.hold("hat"); // he keeps the cook's hat while he carries wood
      return;
    }
    this.carry = kind === "shield" || kind === "spearShield" ? { armR: carry, armL: carry } : { armR: carry };
    this.pose(this.carry);
    if (kind === "packet") grip(-1, PROPS.packet(THREE), [0, -0.45, 0.35], [0, 0, 0.1]);
    if (kind === "brush") grip(-1, PROPS.toothbrush(THREE), [0, -0.25, 0.1], [-0.65, 0, 0.1]);
    if (kind === "scrubber") { const b = PROPS.toothbrush(THREE); b.name = "scrubber"; grip(-1, b, [0, -0.25, 0.1], [1.45, 0, -0.35]); }
    if (kind === "spear" || kind === "spearShield") grip(-1, PROPS.spear(THREE), [0, -0.2, 0.15], [0.35, 0, -0.1]);
    if (kind === "shield" || kind === "spearShield") grip(1, PROPS.shield(THREE), [0.15, -0.2, 0.4]);
  }

  walk(pose: Record<string, number>, path: PathKey[], f: number, clip?: string) {
    const { seg } = pathAt(path, f);
    // standing at a path end or between segments: drop the looping clip's swing
    for (const k of ["L.hipPitch", "R.hipPitch", "L.shoulderPitch", "R.shoulderPitch"]) pose[k] = 0;
    if (seg && clip) {
      const run = clip !== "walk";
      Object.assign(pose, gaitPose(run ? "run" : "walk", seg.d, seg.len, this.legLen));
      if (run) { // pumping bent arms, set once per shot; a carrying arm keeps its grip and the spear tips forward
        pose.run = 1;
        if (!this.knees) this.pose({ armL: this.carry.armL ?? { elbow: [1.6, 0], roll: 0.18 }, armR: this.carry.armR ?? { elbow: [1.6, 0], roll: 0.18 } });
        this.knees = true;
      }
    }
  }

  /** limbs only rotate (rebuilding geometry is kept for acts and the run's elbows) */
  setPose(p: Record<string, number>) {
    if (this.dirty) { this.pose(this.carry); this.dirty = false; this.face = ""; }
    const { parts } = this.c;
    for (const [s, arm, leg, i] of [[1, parts.armL, parts.legL, 0], [-1, parts.armR, parts.legR, 1]] as const) {
      const side = s > 0 ? "L." : "R.";
      const carries = this.held.some((h) => h.s === s);
      arm.rotation.set(-((p[side + "shoulderPitch"] ?? 0) * (carries ? 0.25 : p.run ? 1.25 : 1) + (carries ? 14 : 0)) * R, 0, s * (0.08 + (p[side + "shoulderRoll"] ?? 0) * R));
      leg.rotation.set(-(p[side + "hipPitch"] ?? 0) * R, 0, 0);
      leg.position.y = this.legY[i] + (p[side + "hipLift"] ?? 0);
    }
    parts.head.rotation.set((p.headPitch ?? 0) * R, (p.headYaw ?? 0) * R, (p.headRoll ?? 0) * R);
    parts.torso.rotation.set((p.torsoPitch ?? 0) * R, 0, (p.torsoRoll ?? 0) * R);
    if (parts.hips) parts.hips.position.y = this.legLen + 0.05;
    this.c.group.position.set(0, p.rootY ?? 0, p.rootZ ?? 0);
    const apron = parts.torso.getObjectByName("apron");
    if (apron) {
      const swing = (p["L.hipPitch"] ?? 0) * R, lead = Math.max(swing, (p["R.hipPitch"] ?? 0) * R, 0);
      apron.rotation.set(-lead * 0.6, 0, swing * 0.35);
    }
    this.bend((p["L.knee"] ?? 0) * R, (p["R.knee"] ?? 0) * R);
    this.upright();
  }

  private lastBend = "";
  /** knees, and the skirt pushed by the thighs */
  private bend(kl: number, kr: number) {
    const { parts } = this.c, hl = parts.legL.rotation.x, hr = parts.legR.rotation.x;
    const key = [kl, kr, hl, hr].map((v) => v.toFixed(3)).join();
    if (key === this.lastBend || (!this.lastBend && !kl && !kr && !hl && !hr)) return;
    this.lastBend = key;
    const half = -this.legLen * 0.5;
    for (const [leg, k] of [[parts.legL, kl], [parts.legR, kr]] as const) bendGroup(leg, half, (v) => k * step(0.28, -0.28, v.y - half));
    const skirt = parts.hips?.getObjectByName("skirt");
    if (skirt) bendGroup(skirt, 0, (v) => { const l = step(-0.45, 0.45, v.x); return step(0.05, -0.9, v.y) * (l * Math.min(0.25, hl) + (1 - l) * Math.min(0.25, hr) + l * Math.max(0, hl - 0.25) + (1 - l) * Math.max(0, hr - 0.25)); });
  }

  /** carried items stay upright whatever the arm does */
  private upright() {
    if (!this.held.length) return;
    this.c.group.updateWorldMatrix(true, true);
    for (const h of this.held)
      h.o.quaternion.copy(h.o.parent!.getWorldQuaternion(new THREE.Quaternion()).invert()
        .multiply(this.c.group.getWorldQuaternion(new THREE.Quaternion())).multiply(h.rot));
  }

  /** put the bristles of a held brush on the crocodile's camera-side teeth and slide them to and fro */
  scrub(croc: Rig, camera: THREE.Camera, t: number) {
    const brush = this.held.find((h) => h.o.name === "scrubber")?.o;
    if (!brush) return;
    croc.root.updateWorldMatrix(true, true); this.root.updateWorldMatrix(true, true);
    const head: THREE.Object3D = croc.c.parts.head;
    const teeth = [1, -1].map((s) => head.localToWorld(new THREE.Vector3(s * 0.55, -0.08, 1.5)));
    const i = teeth[0].distanceTo(camera.position) < teeth[1].distanceTo(camera.position) ? 0 : 1;
    const out = teeth[i].clone().sub(teeth[1 - i]).normalize();          // away from the jaw, towards the camera side
    const hand = brush.parent!.localToWorld(brush.position.clone());
    const mid = teeth[i].clone().addScaledVector(out, 0.6);              // bristle tips are 0.6 in front of the brush head
    const axis = mid.clone().sub(hand), len = axis.length(); axis.normalize();
    const z = out.clone().negate().addScaledVector(axis, out.dot(axis)).normalize(), x = new THREE.Vector3().crossVectors(axis, z);
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, axis, z));
    brush.quaternion.copy(brush.parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q));
    brush.scale.set(1, (len + 0.3 * Math.sin(t * 0.8)) / 2.95, 1);        // the head (y = 2.95) lands on the teeth
  }

  /** acted gestures on top of the clip pose; t = frames since the act began, dir = which side it leans to */
  act(name: string, t: number, dir = 1) {
    if (name === "none") return;
    const sm = (n: number) => step(0, n, t), w = Math.sin(t * 0.55), L = this.legLen;
    const side = (s: number) => (s > 0 ? "armL" : "armR"), near = side(dir), far = side(-dir);
    this.dirty = true; this.face = "";
    if (name === "lick") {
      if (!this.c.lick) return;
      this.c.lick(t < 7 ? 0 : t < 13 ? 1 : Math.floor((t - 13) / 7) % 2 ? 3 : 2, dir, {});
      return this.upright();
    }
    let p: any = {}, hipsY: number | null = null, rootY = 0, knees = 0;
    if (name === "sit") {
      const u = sm(14);
      p = { legL: { pitch: 1.57 * u, yaw: 0.35 * u }, legR: { pitch: 1.57 * u, yaw: 0.35 * u }, armL: { pitch: 0.45 * u, roll: 0.25 }, armR: { pitch: 0.45 * u, roll: 0.25 } };
      hipsY = (L + 0.05) * (1 - u) + 0.55 * u;
    } else if (name === "sneeze") {
      const a = sm(14), b = step(16, 20, t), c = step(30, 44, t), up = a * (1 - b), down = b * (1 - c);
      p = { head: [-0.5 * up + 0.55 * down, 0, 0.06 * up], torso: [-0.16 * up + 0.5 * down, 0, 0],
        armL: { pitch: 0.9 * up - 0.5 * down, roll: 0.5 + 1.2 * down, elbow: [1.5 * up, 0], hand: "open" }, armR: { pitch: 0.9 * up - 0.5 * down, roll: 0.5 + 1.2 * down, elbow: [1.5 * up, 0], hand: "open" } };
    } else if (name === "whisper") {
      p = { [near]: { pitch: 0.75, roll: 0.3, elbow: [2.1, 0], hand: "open" }, torso: [0.22, 0, -0.14 * dir], head: [0.06 * w, 0.5 * dir, 0.14 * dir] };
    } else if (name === "point") {
      p = { [near]: { pitch: 1.5 + 0.14 * w, roll: 0.15, hand: "point" }, [far]: { roll: 0.75, elbow: [0.1, 1.3 * dir] }, torso: [0.08 + 0.05 * w, 0, 0], head: [0.05 * w, 0, 0] };
    } else if (name === "panic") {
      p = { armL: { roll: 2.3 + 0.45 * w, elbow: [0, 0.5], hand: "open" }, armR: { roll: 2.3 - 0.45 * w, elbow: [0, -0.5], hand: "open" }, head: [-0.12, 0.3 * Math.sin(t * 0.4), 0], torso: [-0.08, 0, 0.08 * w], legL: { roll: 0.12 }, legR: { roll: 0.12 } };
      rootY = 0.35 * Math.abs(Math.sin(t * 0.3));
    } else if (name === "cheer") {
      p = { armL: { roll: 2.5 + 0.3 * w, hand: "open" }, armR: { roll: 2.5 + 0.3 * w, hand: "open" }, head: [-0.12, 0, 0.08 * w] };
      rootY = 0.6 * Math.abs(Math.sin(t * 0.28));
    } else if (name === "shrug") {
      const u = sm(8);
      p = { armL: { roll: 0.75 * u, pitch: 0.4, elbow: [1.2 * u, -0.4], hand: "open" }, armR: { roll: 0.75 * u, pitch: 0.4, elbow: [1.2 * u, 0.4], hand: "open" }, head: [0, 0, 0.18 * u + 0.04 * w] };
    } else if (name === "cough") {
      const c = Math.max(0, Math.sin(t * 0.5));
      p = { [near]: { pitch: 0.9, roll: 0, elbow: [2.2, 0] }, torso: [0.14 + 0.24 * c, 0, 0], head: [0.3 * c, 0, 0] };
    } else if (name === "scrub") {
      const q = Math.sin(t * 0.8);
      p = { armL: { pitch: 1.0 + 0.25 * q, elbow: [0.8 - 0.3 * q, -0.3] }, armR: { pitch: 1.0 + 0.25 * q, elbow: [0.8 - 0.3 * q, 0.3] }, torso: [0.2 + 0.05 * q, 0.1 * q, 0], head: [0.1, -0.12 * q, 0] };
    } else if (name === "offer") {
      p = { armL: { pitch: 1.1 + 0.06 * w, elbow: [0.5, -0.2], hand: "open" }, armR: { pitch: 1.1 + 0.06 * w, elbow: [0.5, 0.2], hand: "open" }, torso: [0.14, 0, 0] };
    } else if (name === "read") {
      p = { armL: { pitch: 0.8, elbow: [1.4, -0.3] }, armR: { pitch: 0.8, elbow: [1.4, 0.3] }, head: [0.3 + 0.03 * w, 0.15 * Math.sin(t * 0.2), 0] };
    } else if (name === "stir") {
      p = { [near]: { pitch: 0.9 + 0.2 * Math.cos(t * 0.3), roll: 0.2 * Math.sin(t * 0.3), elbow: [0.9, 0] }, torso: [0.12, 0.08 * Math.sin(t * 0.3), 0], head: [0.16, 0, 0] };
    } else if (name === "crouch") {
      p = { legL: { pitch: 0.9 * sm(8) }, legR: { pitch: 0.9 * sm(8) }, armL: { pitch: 0.6, elbow: [1.2, 0] }, armR: { pitch: 0.6, elbow: [1.2, 0] }, torso: [0.35, 0, 0], head: [-0.2, 0.3 * Math.sin(t * 0.14), 0] };
      knees = 1.7 * sm(8); rootY = -L * 0.34 * sm(8);
    } else if (name === "ready") { // spear drill: weight shifts and jabs
      const q = Math.max(0, Math.sin(t * 0.35));
      p = { ...this.carry, legL: { pitch: 0.2 * q }, legR: { pitch: -0.2 * q }, torso: [0.14 * q, 0, 0], head: [0, 0.2 * Math.sin(t * 0.17), 0] };
    } else throw new Error(`unknown act "${name}"`);
    this.pose({ ...this.carry, ...p });
    const { parts } = this.c;
    if (hipsY !== null && parts.hips) parts.hips.position.y = hipsY;
    this.c.group.position.y += rootY;
    this.bend(knees, knees);
    this.upright();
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
