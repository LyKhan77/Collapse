import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { CollapseMark } from "../../components/CollapseBrand";
import { KineticTitle, useIsV, type SceneProps } from "../kit";
import { C, ease, pop } from "../theme";

export const Reveal: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isV = useIsV();
  const ring = ease(f, 0, 40, 0, 1);
  const drift = ease(f, 0, dur, 1, 1.05);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          width: 1600,
          height: 1600,
          borderRadius: "50%",
          border: `2px solid ${C.text}`,
          transform: `scale(${0.05 + ring})`,
          opacity: 0.5 * (1 - ring),
        }}
      />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26, transform: `scale(${drift})`, padding: "0 60px" }}>
        <CollapseMark size={isV ? 190 : 170} />
        <KineticTitle text="Collapse" size={isV ? 170 : 160} delay={8} align="center" />
        <KineticTitle text="Drop a link. Collapse the stream." size={isV ? 58 : 54} weight={500} color={C.text2} delay={26} stagger={2} align="center" />
        <div style={{ display: "flex", gap: 14, marginTop: 18, flexWrap: "wrap", justifyContent: "center" }}>
          {["Self-hosted", "One Docker container", "Zero ads"].map((t, i) => {
            const p = pop(f, fps, dur * 0.3 + i * 7, 12);
            return (
              <div
                key={t}
                className="mono"
                style={{
                  padding: "12px 22px",
                  border: `1.5px solid ${C.borderStrong}`,
                  borderRadius: 999,
                  background: "rgba(17,17,19,0.9)",
                  fontSize: isV ? 28 : 24,
                  opacity: p,
                  transform: `translateY(${(1 - p) * 24}px)`,
                }}
              >
                {t}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
