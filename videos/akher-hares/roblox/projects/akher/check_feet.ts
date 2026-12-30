// drift of each planted foot (studs) over its contact frames, per moving shot; same maths as reel.ts / akher.ts
import * as THREE from "three";
import { readFileSync } from "node:fs";
import { gaitPose, legAt, pathAt } from "../../src/engine/story/gait";
const S = JSON.parse(readFileSync("projects/akher/shots.json", "utf8")).shots.shots;
const lerpKey = (k: number[][], f: number) => { let i = 1; while (i < k.length - 1 && f > k[i][0]) i++; const p = k[i - 1], q = k[i] ?? p, u = q[0] === p[0] ? 1 : Math.min(1, Math.max(0, (f - p[0]) / (q[0] - p[0]))); return p[1] + (q[1] - p[1]) * u; };
const R = Math.PI / 180;
const report = (label: string, feet: (f: number) => { x: number; z: number; down: boolean }[], n: number) => {
  let worst = 0, travel = 0, contacts = 0; const start: ({ x: number; z: number } | null)[] = [];
  for (let f = 0; f < n; f++) feet(f).forEach((p, i) => {
    if (!p.down) return void (start[i] = null);
    if (!start[i]) { start[i] = p; contacts++; }
    worst = Math.max(worst, Math.hypot(p.x - start[i]!.x, p.z - start[i]!.z));
  });
  console.log(label, "contacts", contacts, "max planted drift", worst.toFixed(2), travel ? travel : "");
};
let t0 = 0;
S.forEach((s: any, si: number) => {
  const tag = `shot ${si + 1} @${(t0 / 30).toFixed(1)}s`; t0 += s.frames;
  for (const a of s.actors) {
    if (!a.gait || !a.path) continue;
    const root = new THREE.Group(), lean = new THREE.Group(), hips = [-0.5, 0.5].map((x) => { const h = new THREE.Group(); h.position.set(x, 2, 0); lean.add(h); return h; });
    root.add(lean); if (a.character === "boy") root.scale.setScalar(0.72);
    let len = 0; for (let i = 1; i < a.path.length; i++) len += Math.hypot(a.path[i].pos[0] - a.path[i - 1].pos[0], a.path[i].pos[1] - a.path[i - 1].pos[1]);
    report(`${tag} ${a.gait} travel ${len.toFixed(1)}`, (f) => {
      const w = pathAt(a.path, f); if (!w.seg) return [{ x: 0, z: 0, down: false }, { x: 0, z: 0, down: false }];
      const pose: any = gaitPose(a.gait, w.seg.d, w.seg.len), y = a.lifts ? lerpKey(a.lifts, f) : 0;
      root.position.set(w.x, y, w.z); root.rotation.y = a.yaws ? lerpKey(a.yaws, f) * R : w.head;
      lean.rotation.x = pose.torsoPitch * R; lean.position.set(0, pose.rootY, pose.rootZ);
      hips.forEach((h, i) => { const n = i ? "R" : "L"; h.rotation.x = -pose[n + ".hipPitch"] * R; h.position.y = 2 + pose[n + ".hipLift"]; });
      root.updateMatrixWorld(true);
      return hips.map((h) => { const p = h.localToWorld(new THREE.Vector3(0, -2, 0)); return { x: p.x, z: p.z, down: y === 0 && p.y < 0.05 }; });
    }, s.frames);
  }
  for (const v of s.vfx) {
    if (v.type === "horse") {
      const path = v.path, A = 30 * R, k = v.scale ?? 1.2, St = 2 * 2.3 * Math.sin(A) * k;
      let total = 0; for (let i = 1; i < path.length; i++) total += Math.hypot(path[i][1] - path[i - 1][1], path[i][2] - path[i - 1][2]);
      if (total < 0.5) continue;
      report(`${tag} horse travel ${total.toFixed(1)}`, (f) => {
        let dist = 0, x = path[0][1], z = path[0][2], head = 0, moving = false;
        for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i], l = Math.hypot(b[1] - a[1], b[2] - a[2]), u = Math.min(1, Math.max(0, (f - a[0]) / (b[0] - a[0]))); if (l > 0.01 && u > 0) head = Math.atan2(b[1] - a[1], b[2] - a[2]); x = a[1] + (b[1] - a[1]) * u; z = a[2] + (b[2] - a[2]) * u; dist += l * u; moving = l > 0.01 && u > 0 && u < 1; if (u < 1) break; }
        const ph = dist / St + 0.5, hipY = 2.3 * Math.cos(A) + (moving ? Math.abs(Math.sin(ph * Math.PI)) * 0.25 : 0);
        return [0, 0.25, 1, 1.25].map((o) => { const g = legAt(ph + o, 0, A), q = hipY * Math.tan(g.a) * k; return { x: x + Math.sin(head) * q, z: z + Math.cos(head) * q, down: moving && g.stance }; });
      }, s.frames);
    }
    if (v.type === "army" && (v.march || v.leave !== undefined)) {
      const k = v.scale ?? 1, A = 25 * R, St = 4 * Math.sin(A) * k, leaving = (f: number) => v.leave !== undefined && f >= v.leave + 12;
      const dist = (f: number) => (leaving(f) ? (v.retreat ?? 0.2) * (f - v.leave - 12) : (v.march ?? 0) * Math.max(0, Math.min(f, v.stopAt ?? 1e9) - (v.marchFrom ?? 0)));
      report(`${tag} army travel ${(Math.max(dist(s.frames), 0)).toFixed(1)}`, (f) => {
        const moving = leaving(f) || (v.march > 0 && f > (v.marchFrom ?? 0) && f < (v.stopAt ?? 1e9)), ph = dist(f) / St + 0.5, dir = leaving(f) ? -1 : 1;
        return [0, 1].map((o) => { const g = legAt(ph, o, A); return { x: 0, z: dir * (dist(f) + 2 * k * Math.sin(g.a)), down: moving && g.stance }; });
      }, s.frames);
    }
  }
});
