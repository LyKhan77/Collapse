import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { useIsV, type SceneProps } from "../kit";
import { C, ease, pop } from "../theme";

const LINES = ["Ad-filled converters.", "Fake download buttons.", "Files your phone can't play."];

const AdCard: React.FC = () => (
  <div style={{ width: 400, border: `1.5px solid ${C.borderStrong}`, borderRadius: 16, background: C.surface, padding: 18 }}>
    <div style={{ display: "flex", justifyContent: "space-between" }}>
      <span className="mono" style={{ fontSize: 16, border: `1px solid ${C.text3}`, borderRadius: 4, padding: "0 6px", color: C.text2 }}>AD</span>
      <span style={{ fontSize: 22, color: C.text3 }}>✕</span>
    </div>
    <div style={{ marginTop: 12, height: 90, borderRadius: 10, background: `repeating-linear-gradient(45deg, #1d1d22 0 14px, #141418 14px 28px)` }} />
    <div style={{ marginTop: 12, height: 14, width: "70%", borderRadius: 6, background: "#26262c" }} />
  </div>
);

const FakeButtons: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
    {["DOWNLOAD", "DOWNLOAD NOW", "▶ START"].map((t, i) => (
      <div
        key={t}
        style={{
          padding: "16px 30px",
          borderRadius: 10,
          fontWeight: 700,
          fontSize: 24,
          letterSpacing: "0.04em",
          background: (Math.floor(f / 5) + i) % 2 ? C.text : "#2a2a30",
          color: (Math.floor(f / 5) + i) % 2 ? C.bg : C.text,
        }}
      >
        {t}
      </div>
    ))}
  </div>
);

const BrokenFile: React.FC = () => (
  <div style={{ display: "flex", gap: 18, alignItems: "center", border: `1.5px solid ${C.borderStrong}`, borderRadius: 16, background: C.surface, padding: "18px 24px" }}>
    <svg width="58" height="58" viewBox="0 0 24 24" fill="none" stroke={C.text2} strokeWidth="1.6">
      <circle cx="12" cy="12" r="9.5" />
      <path d="M10 8.5L15.5 12L10 15.5Z" fill={C.text2} />
      <path d="M4 20L20 4" stroke={C.text} strokeWidth="2" />
    </svg>
    <div>
      <div className="mono" style={{ fontSize: 24 }}>video_final(3).mp4</div>
      <div style={{ fontSize: 20, color: C.text3, marginTop: 4 }}>Can't play this file</div>
    </div>
  </div>
);

export const Hook: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isV = useIsV();
  const starts = [0, dur * 0.24, dur * 0.48];
  const cards = [
    { el: <AdCard />, pos: isV ? { left: 70, top: 260 } : { left: 150, top: 120 }, rot: -8 },
    { el: <FakeButtons f={f} />, pos: isV ? { right: 70, top: 1140 } : { right: 170, top: 150 }, rot: 6 },
    { el: <BrokenFile />, pos: isV ? { left: 90, top: 1400 } : { left: 680, top: 800 }, rot: -4 },
  ];
  return (
    <AbsoluteFill>
      {cards.map((c, i) => {
        const p = pop(f, fps, starts[i], 11);
        const shake = f > starts[i] + 6 ? Math.sin(f * 1.7 + i) * 2.2 : 0;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              ...c.pos,
              opacity: 0.55 * p,
              transform: `rotate(${c.rot + shake}deg) scale(${0.7 + 0.3 * p})`,
            }}
          >
            {c.el}
          </div>
        );
      })}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: isV ? "0 60px" : 0 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: isV ? 26 : 18 }}>
          {LINES.map((t, i) => {
            const p = pop(f, fps, starts[i], 13);
            // All three read first, then get struck out together.
            const strike = ease(f, dur * 0.68 + i * 3, dur * 0.8 + i * 3, 0, 1);
            return (
              <div
                key={t}
                style={{
                  position: "relative",
                  fontSize: isV ? 78 : 84,
                  fontWeight: 700,
                  letterSpacing: "-0.045em",
                  lineHeight: 1.05,
                  textAlign: "center",
                  color: strike > 0.5 ? C.text3 : C.text,
                  opacity: p,
                  transform: `scale(${1.35 - 0.35 * p})`,
                  textShadow: "0 10px 40px rgba(0,0,0,0.9)",
                }}
              >
                {t}
                <div style={{ position: "absolute", left: -8, top: "54%", height: 7, width: `calc(${strike * 100}% + ${strike * 16}px)`, background: C.text, borderRadius: 4 }} />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
