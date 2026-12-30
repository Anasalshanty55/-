// Designed Arabic phrase captions: whole words appear as spoken (letters stay joined, RTL), one look per kind of moment.
// Kept in the top band: clear of faces and of the Shorts interface at the bottom and right edge.
import React, { useEffect, useState } from "react";
import { continueRender, delayRender, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/cairo/900.css";

export type Phrase = { from: number; to: number; style: string; words: { w: string; f: number }[] };

const outline = (c: string, n: number) => ({ WebkitTextStroke: `${n}px ${c}`, paintOrder: "stroke fill" as const });
const STYLES: Record<string, { box: React.CSSProperties; text: React.CSSProperties; hot?: string }> = {
  pop: { box: {}, text: { color: "#fff", fontSize: 92, ...outline("#1a1020", 22), textShadow: "0 10px 0 rgba(0,0,0,.35)" }, hot: "#ffd21f" },
  ribbon: { box: { background: "linear-gradient(#c8301f,#96190f)", border: "8px solid #f4c04a", borderRadius: 18, padding: "6px 40px", boxShadow: "0 14px 0 rgba(0,0,0,.3)" }, text: { color: "#fff8e6", fontSize: 76 }, hot: "#ffd84a" },
  papyrus: { box: { background: "linear-gradient(#f6e3b0,#e4c381)", border: "7px solid #8a5a24", borderRadius: 36, padding: "8px 46px", boxShadow: "0 14px 0 rgba(40,20,0,.35)" }, text: { color: "#3b220c", fontSize: 76 }, hot: "#a8251a" },
  shout: { box: {}, text: { color: "#ffd21f", fontSize: 116, ...outline("#8c0f08", 26), textShadow: "0 14px 0 rgba(0,0,0,.4)" }, hot: "#ff7a1a" },
  spice: { box: {}, text: { color: "#ff9a12", fontSize: 108, ...outline("#3a1400", 26), textShadow: "0 0 44px rgba(255,140,0,.9)" }, hot: "#ffd23a" },
  whisper: { box: { background: "rgba(10,60,66,.82)", borderRadius: 90, padding: "4px 46px", border: "4px dashed #9ff0e4" }, text: { color: "#eafffb", fontSize: 68 }, hot: "#9ff0e4" },
  night: { box: { background: "rgba(9,18,48,.78)", borderRadius: 28, padding: "6px 42px", boxShadow: "0 0 60px rgba(120,170,255,.55)" }, text: { color: "#e8f0ff", fontSize: 76, textShadow: "0 0 22px rgba(150,190,255,.9)" }, hot: "#ffe9a0" },
};

export const StoryCaptions: React.FC<{ phrases: Phrase[]; still?: boolean }> = ({ phrases, still }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  const [font] = useState(() => delayRender("cairo"));
  useEffect(() => { document.fonts.load("900 80px Cairo", "خطاف").then(() => continueRender(font)); }, [font]);
  const p = phrases.find((q) => f >= q.from && f < q.to);
  if (!p) return null;
  const s = STYLES[p.style] ?? STYLES.pop, t = still ? 30 : f - p.from;
  const inn = spring({ frame: t + 2, fps, config: { damping: 13, stiffness: 180 } });
  const shake = p.style === "shout" ? Math.sin(t * 2.6) * 9 * Math.max(0, 1 - t / 14) : 0;
  // each look has its own entrance
  const enter = p.style === "ribbon" ? `translateX(${(1 - inn) * 700}px) rotate(-2deg)`
    : p.style === "papyrus" ? `scaleX(${inn}) rotate(1.2deg)`
    : p.style === "shout" || p.style === "spice" ? `scale(${interpolate(inn, [0, 1], [2.1, 1])}) rotate(${-4 + shake / 3}deg) translateX(${shake}px)`
    : p.style === "whisper" ? `translateX(${-(1 - inn) * 500}px)`
    : p.style === "night" ? `translateY(${(1 - inn) * 70}px)`
    : `scale(${interpolate(inn, [0, 1], [0.6, 1])})`;
  return (
    <div style={{ position: "absolute", top: 210, left: 50, width: 900, display: "flex", justifyContent: "center" }}>
      <div dir="rtl" style={{ ...s.box, transform: enter, opacity: Math.min(1, inn * 1.6), fontFamily: "Cairo", fontWeight: 900, textAlign: "center", lineHeight: 1.62, maxWidth: 880 }}>
        {p.words.map((w, i) => {
          const on = f >= w.f - 1, now = on && (i === p.words.length - 1 || f < p.words[i + 1].f - 1);
          return (
            <span key={i} style={{ ...s.text, color: now ? s.hot : s.text.color, opacity: on ? 1 : 0, display: "inline-block", margin: "0 12px",
              transform: `translateY(${on ? Math.max(0, 1 - (f - w.f + 1) / 4) * 22 : 22}px)` }}>{w.w}</span>
          );
        })}
      </div>
    </div>
  );
};
