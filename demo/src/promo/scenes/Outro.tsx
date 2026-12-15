import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { CollapseMark } from "../../components/CollapseBrand";
import { useIsV, type SceneProps } from "../kit";
import { C, ease, pop } from "../theme";

const CMD = "docker compose up -d --build";

export const Outro: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isV = useIsV();
  const typed = Math.floor(ease(f, dur * 0.3, dur * 0.55, 0, CMD.length));
  const url = pop(f, fps, dur * 0.58, 16);
  const credit = ease(f, dur * 0.7, dur * 0.8, 0, 1);
  const stats: [string, string][] = [["1", "container"], ["0", "ads"], ["0", "cloud"]];
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: isV ? "0 60px" : 0 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: isV ? 44 : 34 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <CollapseMark size={isV ? 84 : 72} animate={false} />
          <span style={{ fontSize: isV ? 60 : 54, fontWeight: 700, letterSpacing: "-0.04em" }}>Collapse</span>
        </div>
        <div style={{ display: "flex", gap: isV ? 54 : 90 }}>
          {stats.map(([n, l], i) => {
            const p = pop(f, fps, 4 + i * 6, 10);
            return (
              <div key={l} style={{ textAlign: "center", opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>
                <div style={{ fontSize: isV ? 150 : 140, fontWeight: 700, letterSpacing: "-0.06em", lineHeight: 1 }}>{n}</div>
                <div className="mono" style={{ fontSize: isV ? 30 : 26, color: C.text2, marginTop: 6 }}>{l}</div>
              </div>
            );
          })}
        </div>
        <div
          className="mono"
          style={{
            padding: isV ? "24px 30px" : "22px 34px",
            borderRadius: 16,
            border: `1.5px solid ${C.borderStrong}`,
            background: C.surface,
            fontSize: isV ? 34 : 36,
            minWidth: isV ? 0 : 760,
            opacity: ease(f, dur * 0.22, dur * 0.3, 0, 1),
          }}
        >
          <span style={{ color: C.text3 }}>$ </span>
          {CMD.slice(0, typed)}
          <span style={{ display: "inline-block", width: 16, height: 36, background: C.text, marginLeft: 4, verticalAlign: "middle", opacity: Math.floor(f / 15) % 2 ? 1 : 0.2 }} />
        </div>
        <div className="mono" style={{ fontSize: isV ? 34 : 32, opacity: url, transform: `translateY(${(1 - url) * 16}px)` }}>
          github.com/LyKhan77/Collapse
        </div>
        <div className="mono" style={{ fontSize: isV ? 22 : 18, color: C.text3, opacity: credit }}>
          Music: Frame — KV (Audio Library Release)
        </div>
      </div>
    </AbsoluteFill>
  );
};
