// Blocky Khttaf and the small boy, applied on top of the engine's Avatar (marked by skin colour in the cast).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { EXPRESSIONS } from "../avatar/faces";

export const KSKIN = "#0d0d12";
export const BOYSKIN = "#e8b08a";

const box = (w: number, h: number, d: number, color: string, x: number, y: number, z: number, parent: THREE.Object3D) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: 0.7 }));
  m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m;
};

/** white eyes (and mouth) on a transparent decal: no hair, no brows; the lids carry the emotion */
const drawFace = (g: CanvasRenderingContext2D, name: string, o?: { mouth?: string; blink?: boolean; look?: [number, number] }) => {
  const s = EXPRESSIONS[name] ?? EXPRESSIONS.neutralTalk;
  g.clearRect(0, 0, 512, 512);
  g.fillStyle = g.strokeStyle = "#ffffff"; g.lineCap = "round"; g.lineWidth = 30;
  const lx = (o?.look?.[0] ?? 0) * 600, ly = (o?.look?.[1] ?? 0) * 600;
  for (const sx of [-1, 1]) {
    const x = 256 + sx * 100 + lx, y = 215 + ly;
    if (o?.blink || s.eyes === "lines") { g.beginPath(); g.moveTo(x - 48, y); g.lineTo(x + 48, y); g.stroke(); continue; }
    if (s.eyes === "closedWavy" || s.eyes === "arcs") { g.beginPath(); g.arc(x, y + 35, 52, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); continue; }
    const wide = s.eyes === "hollow" || s.mouth === "scream";
    g.save(); g.beginPath();
    // lid line: angry = low inside, worried = high inside, half = flat
    const inner = s.brows === "angry" ? 45 : s.brows === "worried" ? -45 : 0, outer = -inner;
    const top = s.eyes === "halfLid" ? y - 5 : y - 75;
    if (inner || s.eyes === "halfLid") { g.moveTo(x - sx * 90, top + inner); g.lineTo(x + sx * 90, top + outer); g.lineTo(x + sx * 90, y + 120); g.lineTo(x - sx * 90, y + 120); g.clip(); g.beginPath(); }
    g.ellipse(x, y, wide ? 68 : 52, wide ? 92 : 74, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  const m = o?.mouth ?? (["bigHappy", "laugh"].includes(name) ? "bigD" : ["smug", "happyArcs", "dotSmile"].includes(name) ? "smile" : name === "scream" || name === "hollowShock" ? "o" : null);
  g.lineWidth = 18;
  if (m === "bigD") { g.beginPath(); g.moveTo(186, 350); g.lineTo(326, 350); g.arc(256, 350, 70, 0, Math.PI); g.fill(); }
  else if (m === "smallD") { g.beginPath(); g.moveTo(216, 360); g.lineTo(296, 360); g.arc(256, 360, 40, 0, Math.PI); g.fill(); }
  else if (m === "o") { g.beginPath(); g.ellipse(256, 380, 30, 40, 0, 0, Math.PI * 2); g.fill(); }
  else if (m === "smile") { g.beginPath(); g.arc(256, 330, 66, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
};

export const khttafHead = (head: THREE.Group) => {
  const block = new THREE.Mesh(new RoundedBoxGeometry(1.6, 1.4, 1.4, 4, 0.26), new THREE.MeshPhysicalMaterial({ color: KSKIN, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.15 }));
  block.position.y = 0.72; block.castShadow = true;
  const c = document.createElement("canvas"); c.width = c.height = 512;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.38), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
  face.position.set(0, 0.72, 0.712);
  head.add(block, face);
  return (name: string, o?: any) => { drawFace(c.getContext("2d")!, name, o); tex.needsUpdate = true; };
};

/** white open hoodie with blue drawstrings, pale rim line on the shoulders, white soles */
export const khttafBody = (lean: THREE.Group, hips: THREE.Group[]) => {
  box(1.9, 0.7, 0.55, "#eef0f4", 0, 3.85, -0.68, lean);              // hood lying on the back
  box(2.04, 0.1, 1.04, "#cfe4ff", 0, 4.02, 0, lean);
  for (const x of [-0.3, 0.3]) { box(0.09, 0.95, 0.06, "#1668ff", x, 3.42, 0.53, lean); box(0.15, 0.2, 0.09, "#1668ff", x, 2.9, 0.54, lean); }
  for (const h of hips) {   // blue sneakers on white soles, a step proud of the trouser leg
    const blue = box(1.06, 0.46, 1.2, "#1668ff", 0, -1.62, 0.1, h); (blue.material as THREE.MeshStandardMaterial).emissive.set("#0a3fc0");
    box(1.12, 0.17, 1.28, "#f4f6fa", 0, -1.93, 0.1, h);
  }
};
