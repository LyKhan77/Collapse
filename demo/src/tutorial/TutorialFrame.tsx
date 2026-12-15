import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CollapseMark } from "../components/CollapseBrand";
import { KineticTitle } from "../promo/kit";
import { C, ease, pop } from "../promo/theme";

const RAIL_STEPS = [
  { num: "1", label: "Paste & inspect" },
  { num: "2", label: "Format & trim" },
  { num: "3", label: "Collapse & download" },
] as const;

/** Persistent top tutorial progress rail carried seamlessly across all 3 steps. */
export const ProgressRail: React.FC<{ totalFrames: number; stepBounds: [number, number, number] }> = ({
  totalFrames,
  stepBounds,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [s1, s2, s3] = stepBounds;
  const end = totalFrames;

  // Fade cleanly with the loop seam CollapseWipe so frame 0 and last frame match.
  const seamIn = ease(f, 0, Math.round(fps * 0.3), 0, 1);
  const seamOut = 1 - ease(f, end - Math.round(fps * 0.28), end, 0, 1);
  const opacity = Math.min(seamIn, seamOut);

  // Continuous rail fill: 0 during intro, 0→0.33 in step 1, 0.33→0.67 in step 2, 0.67→1 in step 3.
  const fill = interpolate(f, [0, s1, s2, s3, end - Math.round(fps * 0.35)], [0, 0.04, 0.38, 0.72, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const activeIdx = f < s1 ? -1 : f < s2 ? 0 : f < s3 ? 1 : 2;

  return (
    <div
      style={{
        position: "absolute",
        top: 34,
        left: 96,
        right: 96,
        height: 58,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 28,
        zIndex: 80,
        opacity,
        pointerEvents: "none",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, flex: "none" }}>
        <CollapseMark size={30} animate={false} />
        <span style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", color: C.text }}>collapse</span>
        <span
          className="mono"
          style={{
            fontSize: 15,
            color: C.text3,
            border: `1px solid ${C.border}`,
            borderRadius: 999,
            padding: "3px 10px",
            marginLeft: 4,
          }}
        >
          QUICK GUIDE
        </span>
      </div>

      <div style={{ flex: 1, maxWidth: 940, position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {/* Base rail */}
        <div
          style={{
            position: "absolute",
            left: 16,
            right: 16,
            top: "50%",
            height: 2,
            transform: "translateY(-50%)",
            background: C.border,
          }}
        />
        {/* Active glowing rail */}
        <div
          style={{
            position: "absolute",
            left: 16,
            width: `calc((100% - 32px) * ${fill.toFixed(4)})`,
            top: "50%",
            height: 2,
            transform: "translateY(-50%)",
            background: C.text,
            boxShadow: "0 0 14px rgba(250,250,250,0.65)",
          }}
        />

        {RAIL_STEPS.map((st, idx) => {
          const done = activeIdx > idx;
          const active = activeIdx === idx;
          return (
            <div
              key={st.num}
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "7px 14px 7px 9px",
                borderRadius: 999,
                background: active ? C.elevated : C.bg,
                border: `1.5px solid ${active ? C.text : done ? C.borderStrong : C.border}`,
                boxShadow: active ? "0 0 0 4px rgba(250,250,250,0.08)" : "none",
              }}
            >
              <span
                className="mono"
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center",
                  fontSize: 14,
                  fontWeight: 700,
                  background: active || done ? C.text : C.surface,
                  color: active || done ? C.bg : C.text3,
                }}
              >
                {done ? "✓" : st.num}
              </span>
              <span
                style={{
                  fontSize: 16,
                  fontWeight: active ? 600 : 500,
                  color: active ? C.text : done ? C.text2 : C.text3,
                  whiteSpace: "nowrap",
                }}
              >
                {st.label}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mono" style={{ fontSize: 16, color: C.text3, flex: "none" }}>
        {activeIdx >= 0 ? `STEP ${activeIdx + 1}/3` : "0/3"}
      </div>
    </div>
  );
};

/** Tutorial step layout: large "1/3" counter + 2–4 word instruction + 1 proof line beside a 920px UI stage. */
export const StepFrame: React.FC<{
  step: 1 | 2 | 3;
  title: string;
  proof: string;
  children: React.ReactNode;
}> = ({ step, title, proof, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const line = ease(f, 3, 24, 0, 1);
  const counterIn = pop(f, fps, 2, 16);
  const proofIn = pop(f, fps, 14, 18);
  const stageIn = pop(f, fps, 5, 18);

  return (
    <AbsoluteFill
      style={{
        flexDirection: "row",
        alignItems: "center",
        padding: "110px 88px 48px 96px",
        gap: 54,
      }}
    >
      <div style={{ width: 560, flex: "none" }}>
        <div
          className="mono"
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 20,
            opacity: counterIn,
            transform: `translateY(${(1 - counterIn) * 20}px)`,
          }}
        >
          <span style={{ fontSize: 82, fontWeight: 700, lineHeight: 0.95, letterSpacing: "-0.05em", color: C.text }}>
            {step}
            <span style={{ fontSize: 44, fontWeight: 500, color: C.text3 }}>/3</span>
          </span>
          <span style={{ height: 2, width: 110 * line, background: C.text, alignSelf: "center" }} />
        </div>

        <div style={{ marginTop: 22 }}>
          <KineticTitle text={title} size={74} delay={5} stagger={3} />
        </div>

        <div
          style={{
            marginTop: 22,
            fontSize: 27,
            lineHeight: 1.4,
            color: C.text2,
            maxWidth: 530,
            opacity: proofIn,
            transform: `translateY(${(1 - proofIn) * 16}px)`,
          }}
        >
          {proof}
        </div>
      </div>

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: stageIn,
          transform: `translateY(${(1 - stageIn) * 32}px) scale(${0.96 + stageIn * 0.04})`,
        }}
      >
        <div style={{ width: 920, position: "relative", transform: "scale(1.08)" }}>{children}</div>
      </div>
    </AbsoluteFill>
  );
};
