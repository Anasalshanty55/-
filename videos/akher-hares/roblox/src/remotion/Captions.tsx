// Arabic designed on-screen text and the outro buttons. Drawn in the DOM above the 3D canvas; pure function of the frame.
import React, { useEffect, useState } from "react";
import { continueRender, delayRender, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";

export type Caption = { w: string; f: number; e?: number; k?: string; done?: string; words?: [string, number][] };

export const useCaptionFont = () => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const h = delayRender("caption font");
    Promise.all([["Alex", "fonts/alexandria-arabic-900-normal.woff2"], ["Lale", "fonts/lalezar-arabic-400-normal.woff2"]].map(([n, u]) => new FontFace(n, `url(${staticFile(u)})`).load())).then((fs) => {
      fs.forEach((f) => (document.fonts as unknown as { add: (f: FontFace) => void }).add(f));
      setReady(true); continueRender(h);
    });
  }, []);
  return ready;
};

const stroke = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px #0a0a14`, paintOrder: "stroke fill" });
const row: React.CSSProperties = { position: "absolute", left: 0, width: 1080, display: "flex", justifyContent: "center", direction: "rtl" };
const pop = (t: number, d = 7) => interpolate(t, [0, d], [0.3, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2.2)) });
const card: React.CSSProperties = { borderRadius: 40, boxShadow: "0 14px 0 rgba(0,0,0,.35)", color: "#fff", fontFamily: "Alex", display: "flex", alignItems: "center", gap: 22, padding: "22px 46px" };

const Bell: React.FC<{ rot: number }> = ({ rot }) => (
  <svg width="110" height="110" viewBox="0 0 100 100" style={{ transform: `rotate(${rot}deg)`, transformOrigin: "50% 10%" }}>
    <path d="M50 8c4 0 7 3 7 7 13 4 20 15 20 30v18l10 12H13l10-12V45c0-15 7-26 20-30 0-4 3-7 7-7z" fill="#ffd23f" stroke="#0a0a14" strokeWidth="5" />
    <circle cx="50" cy="85" r="10" fill="#ffd23f" stroke="#0a0a14" strokeWidth="5" />
  </svg>
);
const Thumb = () => (
  <svg width="90" height="90" viewBox="0 0 100 100"><path d="M10 45h18v45H10zM34 45l18-35c10 0 14 8 11 18l-4 13h24c8 0 11 7 9 13l-9 30c-2 4-5 6-10 6H34z" fill="#fff" /></svg>
);

const One: React.FC<{ c: Caption; frame: number }> = ({ c, frame }) => {
  const t = frame - c.f, s = pop(t);
  if (c.k === "flash") return <div style={{ position: "absolute", inset: 0, background: "#fff4d8", opacity: Math.max(0, 0.75 - t * 0.14) }} />;
  if (c.k === "title") return (
    <div style={{ ...row, top: 250, transform: `scale(${s}) rotate(-3deg)` }}>
      <div style={{ fontFamily: "Lale", fontSize: 108, color: "#fff", background: "#c8202c", padding: "4px 44px 14px", borderRadius: 18, boxShadow: "0 14px 0 rgba(0,0,0,.4)", ...stroke(12) }}>{c.w}</div>
    </div>
  );
  if (c.k === "slam") return (
    <div style={{ ...row, top: 1380, transform: `scale(${interpolate(t, [0, 5, 9], [2.2, 0.92, 1], { extrapolateRight: "clamp" })}) rotate(${-5 + Math.max(0, 8 - t) * Math.sin(t * 2)}deg)` }}>
      <div style={{ fontFamily: "Lale", fontSize: 150, color: "#ffd23f", ...stroke(26), textShadow: "0 12px 0 #c8202c" }}>{c.w}</div>
    </div>
  );
  if (c.k === "like") return <div style={{ position: "absolute", top: 300, right: 60, transform: `scale(${s})`, direction: "rtl" }}><div style={{ ...card, background: "#1668ff", fontSize: 58 }}><Thumb />{c.w}</div></div>;
  if (c.k === "sub_btn") {
    const pressed = t > 14, press = t > 10 && t < 16 ? 0.86 : 1;
    return (
      <div style={{ ...row, top: 500, transform: `scale(${s * press})` }}>
        <div style={{ ...card, background: pressed ? "#5c6070" : "#e3202c", fontSize: 84, padding: "26px 90px" }}>{pressed ? `${c.done} ✓` : c.w}</div>
        {t < 22 ? <svg width="120" height="120" viewBox="0 0 100 100" style={{ position: "absolute", top: interpolate(t, [0, 10], [260, 90], { extrapolateRight: "clamp" }), left: 560 }}><path d="M20 5l60 52-28 3 16 30-14 7-15-31-19 20z" fill="#fff" stroke="#0a0a14" strokeWidth="6" /></svg> : null}
      </div>
    );
  }
  if (c.k === "bell") return (
    <div style={{ position: "absolute", top: 300, left: 70, transform: `scale(${s})` }}>
      <div style={{ ...card, background: "#1b1d2e", padding: "28px 34px" }}><Bell rot={Math.sin(t * 1.25) * 24 * Math.max(0.25, 1 - t / 45)} /></div>
    </div>
  );
  if (c.k === "comment") return (
    <div style={{ ...row, top: 330, transform: `scale(${s})` }}>
      <div style={{ width: 880, background: "#fff", borderRadius: 40, padding: "30px 40px 38px", fontFamily: "Alex", fontSize: 56, lineHeight: 1.5, color: "#14152a", textAlign: "center", boxShadow: "0 14px 0 rgba(0,0,0,.35)", direction: "rtl" }}>
        <div style={{ fontSize: 40, color: "#e3202c" }}>اكتب في التعليقات</div>{c.w}
      </div>
    </div>
  );
  if (c.k === "slogan") return (
    <div style={{ ...row, top: 330, flexDirection: "column", alignItems: "center", transform: `scale(${s})` }}>
      <div style={{ fontFamily: "Lale", fontSize: 190, color: "#fff", ...stroke(26), textShadow: "0 12px 0 #1668ff" }}>خطّاف</div>
      <div style={{ fontFamily: "Lale", fontSize: 92, color: "#ffd23f", background: "#c8202c", borderRadius: 20, padding: "6px 40px 16px", ...stroke(10) }}>{c.w}</div>
    </div>
  );
  if (c.k === "cover") {
    const [a, b] = c.w.split("|");
    const d = (n: number, col: string) => Array.from({ length: n }, (_, i) => `0 ${i + 1}px 0 ${col}`).join(",");
    return (
      <div style={{ position: "absolute", top: 180, width: 1080, direction: "rtl", textAlign: "center", fontFamily: "Lale", transform: "perspective(1400px) rotateY(-9deg) rotate(-5deg)" }}>
        <div style={{ fontSize: 190, color: "#fff", ...stroke(22), textShadow: d(14, "#2a2f66") }}>{a}</div>
        <div style={{ position: "relative", marginTop: -20 }}>
          <svg width="1000" height="270" viewBox="0 0 1000 270" preserveAspectRatio="none" style={{ position: "absolute", left: 40, top: 30 }}>
            <path d="M40 60 L180 35 L420 48 L700 20 L975 45 L940 90 L992 120 L950 150 L968 215 L720 232 L470 220 L230 250 L22 225 L62 180 L8 140 L50 112 Z" fill="#d7141f" />
          </svg>
          <div style={{ position: "relative", fontSize: 198, color: "#ffd923", ...stroke(24), textShadow: d(16, "#6a0a10") }}>{b}</div>
        </div>
      </div>
    );
  }
  // sub: a short phrase, the word being said lights up and lifts
  return (
    <div style={{ ...row, top: 1450, padding: "0 60px", width: 960, flexWrap: "wrap", columnGap: 22, transform: `scale(${pop(t, 5) * 0.3 + 0.7})` }}>
      {(c.words ?? [[c.w, c.f]]).map(([w, f], i, a) => {
        const on = frame >= f && (i + 1 >= a.length || frame < a[i + 1][1]);
        return <span key={i} style={{ fontFamily: "Alex", fontSize: 72, lineHeight: 1.45, color: on ? "#ffd23f" : "#fff", transform: on ? "translateY(-8px) scale(1.08)" : "none", ...stroke(16), textShadow: "0 7px 0 rgba(0,0,0,.45)" }}>{w}</span>;
      })}
    </div>
  );
};

export const Captions: React.FC<{ captions: Caption[] }> = ({ captions }) => {
  const frame = useCurrentFrame(), ready = useCaptionFont();
  if (!ready) return null;
  const live = captions.filter((c) => frame >= c.f && frame < (c.e ?? c.f + 30) && !(c.k === "sub" && captions.some((o) => o.k === "slogan" && frame >= o.f)));
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,.34) 100%)" }} />
      {live.map((c, i) => <One key={c.f + (c.k ?? "") + i} c={c} frame={frame} />)}
    </>
  );
};

export const captionText = (spoken: string) => spoken;
