import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { LatticeBg } from "../components/LatticeBg";
import { MockAppWindow } from "../components/MockAppWindow";

export const ReadmeTutorial: React.FC = () => {
  const frame = useCurrentFrame(); // 360 frames @ 30fps = 12s

  const step = frame < 110 ? 0 : frame < 230 ? 1 : 2;
  const inspected = frame >= 55;
  const trimOpen = frame >= 120 && frame < 235;
  const trimStart = Math.round(interpolate(frame, [130, 170], [0, 30], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const trimEnd = Math.round(interpolate(frame, [175, 215], [868, 105], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const playhead = trimStart + ((frame / 30) * 10) % Math.max(10, trimEnd - trimStart);
  const jobStage: "none" | "downloading" | "encoding" | "ready" =
    frame < 240 ? "none" : frame < 305 ? "downloading" : frame < 330 ? "encoding" : "ready";
  const jobProgress = interpolate(frame, [240, 305], [5, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const cursor =
    frame < 55
      ? { x: interpolate(frame, [10, 50], [320, 770]), y: interpolate(frame, [10, 50], [180, 92]), click: Math.abs(frame - 52) < 3 }
      : frame < 125
      ? { x: interpolate(frame, [60, 118], [770, 210]), y: interpolate(frame, [60, 118], [92, 330]), click: Math.abs(frame - 120) < 3 }
      : frame < 240
      ? { x: interpolate(frame, [180, 232], [350, 740]), y: interpolate(frame, [180, 232], [440, 560]), click: Math.abs(frame - 236) < 3 }
      : { x: 760, y: 615, click: Math.abs(frame - 335) < 4 };

  const steps = ["01 Paste & Inspect", "02 Choose Format & Trim", "03 Collapse & Download"];

  return (
    <AbsoluteFill style={{ background: "#09090B", color: "#FAFAFA", fontFamily: "var(--sans)", padding: "26px 40px", justifyContent: "space-between", alignItems: "center" }}>
      <LatticeBg />
      <div style={{ position: "relative", zIndex: 2, display: "flex", gap: 10 }}>
        {steps.map((lbl, idx) => {
          const on = step === idx;
          return (
            <div
              key={lbl}
              className="mono"
              style={{
                padding: "7px 14px",
                borderRadius: 999,
                fontSize: 13,
                fontWeight: on ? 600 : 400,
                background: on ? "#FAFAFA" : "rgba(17,17,19,0.88)",
                color: on ? "#09090B" : "#A1A1AA",
                border: on ? "1px solid #FAFAFA" : "1px solid #242429",
              }}
            >
              {lbl}
            </div>
          );
        })}
      </div>

      <div style={{ position: "relative", zIndex: 2, flex: 1, display: "flex", alignItems: "center" }}>
        <MockAppWindow
          width={980}
          urlText={frame > 18 ? "https://youtu.be/dQ4w9WgX7k2" : ""}
          inspected={inspected}
          activeTab="video"
          selectedFormat="MP4 Universal"
          selectedRes="1080p"
          trimOpen={trimOpen}
          trimStart={trimStart}
          trimEnd={trimEnd}
          playhead={playhead}
          duration={868}
          jobStage={jobStage}
          jobProgress={jobProgress}
          cursor={cursor}
        />
      </div>
    </AbsoluteFill>
  );
};
