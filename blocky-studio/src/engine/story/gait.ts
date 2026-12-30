// Gaits driven by distance travelled, so the planted foot stays where it touched down (checked by check_feet.ts).
export type PathKey = { f: number; pos: [number, number] };
export const GAITS: Record<string, { A: number; lean: number; arm: number; fwd: number; lift: number }> = {
  walk: { A: 27, lean: 3, arm: 30, fwd: 0, lift: 0.3 },
  run: { A: 44, lean: 16, arm: 60, fwd: 0, lift: 0.6 },
  sneak: { A: 20, lean: 14, arm: 8, fwd: 45, lift: 0.3 },
};
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => x * x * (3 - 2 * x);
const R = Math.PI / 180;

/** one leg at step phase p: swing angle (rad, + = forward), planted or swinging, height of the swing */
export const legAt = (p: number, odd: number, A: number) => {
  const k = Math.floor(p), u = p - k, stance = (((k % 2) + 2) % 2) === odd;
  return { a: stance ? Math.asin(Math.sin(A) * (1 - 2 * u)) : -A + 2 * A * smooth(u), stance, up: stance ? 0 : Math.sin(Math.PI * u) };
};

const knee = (kind: string, l: { up: number; stance: boolean }, m: number) => m * (kind === "run" ? (l.stance ? 22 : 18 + 100 * l.up) : 40 * l.up);

/** position on a path at frame f; while a segment moves, `seg` says how far along it is */
export const pathAt = (path: PathKey[], f: number) => {
  let x = path[0].pos[0], z = path[0].pos[1], head = 0, seg: { d: number; len: number } | null = null;
  for (let i = 1; i < path.length; i++) {
    const p = path[i - 1], q = path[i], dx = q.pos[0] - p.pos[0], dz = q.pos[1] - p.pos[1], len = Math.hypot(dx, dz);
    const u = q.f === p.f ? 1 : clamp((f - p.f) / (q.f - p.f));
    if (len > 0.001 && (u > 0 || i === 1)) head = Math.atan2(dx, dz);
    x = p.pos[0] + dx * u; z = p.pos[1] + dz * u;
    if (len > 0.001 && u > 0 && u < 1) seg = { d: len * u, len };
    if (u < 1) break;
  }
  return { x, z, head, seg };
};

/** pose channels (degrees / studs) for a walker d studs into a segment of len studs; standing at both ends */
export const gaitPose = (kind: string, d: number, len: number, leg = 2): Record<string, number> => {
  const g = GAITS[kind], n = Math.max(1, Math.round(len / (2 * leg * Math.sin(g.A * R)))), S = len / n, A = Math.asin(Math.min(0.99, S / (2 * leg)));
  const p = d / S + 0.5, m = clamp((Math.min(d, len - d) / S) * 2), lean = g.lean * m;
  const L = legAt(p, 0, A), Rr = legAt(p, 1, A), st = L.stance ? L : Rr;
  return {
    "L.hipPitch": L.a / R + lean, "R.hipPitch": Rr.a / R + lean, "L.hipLift": L.up * g.lift * m, "R.hipLift": Rr.up * g.lift * m,
    "L.shoulderPitch": g.fwd * m - (g.arm * m * L.a) / A, "R.shoulderPitch": g.fwd * m - (g.arm * m * Rr.a) / A,
    torsoPitch: kind === "run" ? lean * 1.4 : lean, headPitch: -lean * 0.6, rootZ: -leg * Math.sin(lean * R),
    // knees in degrees (shin goes back); a run also leaves the ground near the end of every step
    "L.knee": knee(kind, L, m), "R.knee": knee(kind, Rr, m),
    rootY: leg * (Math.cos(st.a) - Math.cos(lean * R)) + (kind === "run" ? 0.5 * m * Math.max(0, Math.sin((Math.PI * (p - Math.floor(p) - 0.5)) / 0.5)) : 0),
  };
};
