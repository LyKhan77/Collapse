import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { LatticeBg } from "../components/LatticeBg";
import { MockAppWindow } from "../components/MockAppWindow";

const FULL_URL = "https://youtu.be/KkfvLLUtfhI";

function seg(frame: number, a: number, b: number, outA: number, outB: number) {
  return interpolate(frame, [a, b], [outA, outB], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
}

function rippleAt(frame: number, clickFrame: number): number {
  const d = frame - clickFrame;
  if (d < 0 || d > 12) return 0;
  return d / 12;
}

export const ReadmeTutorial: React.FC = () => {
  const frame = useCurrentFrame(); // 360 frames @ 30fps = 12s

  const step = frame < 105 ? 0 : frame < 235 ? 1 : 2;
  const typedLen = Math.floor(seg(frame, 18, 52, 0, FULL_URL.length));
  const urlText = frame >= 18 ? FULL_URL.slice(0, typedLen) : "";
  const urlFocus = frame >= 14 && frame < 68;
  const inspectPressed = frame >= 60 && frame <= 65;
  const inspectLoading = frame >= 65 && frame < 85;
  const inspected = frame >= 85;
  const composerReveal = seg(frame, 85, 100, 0, 1);

  const trimExpand = frame < 115 ? 0 : frame < 132 ? seg(frame, 115, 132, 0, 1) : frame < 245 ? 1 : seg(frame, 245, 258, 1, 0);
  const trimStart = Math.round(seg(frame, 145, 178, 0, 35));
  const trimEnd = Math.round(seg(frame, 185, 218, 190, 75));
  const setOutPressed = frame >= 216 && frame <= 221;
  const playhead = trimStart + (((Math.max(0, frame - 132) / 30) * 5) % Math.max(8, trimEnd - trimStart));

  const collapsePressed = frame >= 238 && frame <= 243;
  const scrollY = seg(frame, 244, 265, 0, 115);
  const jobStage: "none" | "downloading" | "encoding" | "ready" =
    frame < 243 ? "none" : frame < 305 ? "downloading" : frame < 328 ? "encoding" : "ready";
  const jobProgress = seg(frame, 243, 305, 5, 100);
  const toastText = frame >= 245 && frame < 300 ? "Added to queue" : "";

  let cx = 678, cy = 92;
  if (frame < 65) {
    cx = seg(frame, 48, 60, 678, 800);
  } else if (frame < 120) {
    cx = seg(frame, 95, 115, 800, 825);
    cy = seg(frame, 95, 115, 92, 428);
  } else if (frame < 180) {
    cx = seg(frame, 145, 178, 35, 190);
    cy = 668;
  } else if (frame < 225) {
    cx = seg(frame, 185, 218, 190, 818);
    cy = seg(frame, 185, 218, 668, 630);
  } else {
    cx = seg(frame, 224, 239, 818, 785);
    cy = seg(frame, 224, 239, 630, 718);
  }

  const ripple = Math.max(
    rippleAt(frame, 15),
    rippleAt(frame, 61),
    rippleAt(frame, 115),
    rippleAt(frame, 178),
    rippleAt(frame, 217),
    rippleAt(frame, 239)
  );

  const steps = ["01 Paste & Inspect", "02 Format & Synced Trim", "03 Collapse & Download"];

  return (
    <AbsoluteFill style={{ background: "#09090B", color: "#FAFAFA", fontFamily: "var(--sans)", padding: "22px 40px", justifyContent: "space-between", alignItems: "center" }}>
      <LatticeBg speedBoost={jobStage === "downloading" || jobStage === "encoding" ? 1.8 : 1} />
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
          width={940}
          urlText={urlText}
          urlFocus={urlFocus}
          inspectPressed={inspectPressed}
          inspectLoading={inspectLoading}
          inspected={inspected}
          composerReveal={composerReveal}
          activeTab="video"
          tabSlideIndex={0}
          selectedFormat="MP4 Universal"
          selectedRes="1080p"
          trimExpand={trimExpand}
          trimStart={trimStart}
          trimEnd={trimEnd}
          playhead={playhead}
          duration={190}
          setOutPressed={setOutPressed}
          collapsePressed={collapsePressed}
          scrollY={scrollY}
          jobStage={jobStage}
          jobProgress={jobProgress}
          toastText={toastText}
          cursor={frame < 310 ? { x: cx, y: cy, ripple } : null}
        />
      </div>
    </AbsoluteFill>
  );
};
