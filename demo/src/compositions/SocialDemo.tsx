import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CollapseMark } from "../components/CollapseBrand";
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
  if (d < 0 || d > 18) return 0;
  return d / 18;
}

export const SocialDemo: React.FC<{ orientation: "landscape" | "vertical" }> = ({ orientation }) => {
  const frame = useCurrentFrame(); // 0..1320 @ 60fps (22s)
  const { fps } = useVideoConfig();
  const isV = orientation === "vertical";

  // 1. Intro & Outro transitions
  const introOut = seg(frame, 115, 155, 1, 0);
  const appIn = seg(frame, 130, 170, 0, 1);
  const outroIn = seg(frame, 1125, 1170, 0, 1);
  const appOut = 1 - outroIn;

  // 2. Continuous 3D Camera Rig
  let camScale = isV ? 0.98 : 1.05;
  let camX = 0;
  let camY = 0;
  let camRotY = 0;
  let camRotX = 0;

  if (frame < 180) {
    camScale = seg(frame, 130, 180, isV ? 0.88 : 0.92, isV ? 1.02 : 1.15);
    camRotX = seg(frame, 130, 180, 10, 2);
  } else if (frame < 310) {
    // Zoom toward URL bar
    camScale = seg(frame, 180, 250, isV ? 1.02 : 1.15, isV ? 1.08 : 1.24);
    camY = seg(frame, 180, 250, 0, 110);
    camRotY = seg(frame, 180, 310, -2, 2);
  } else if (frame < 500) {
    // Pull back to view full Composer (Video -> Audio -> Video)
    camScale = seg(frame, 310, 360, isV ? 1.08 : 1.24, isV ? 1.0 : 1.08);
    camY = seg(frame, 310, 360, 110, 0);
    camRotY = seg(frame, 310, 500, 2, -2.5);
  } else if (frame < 810) {
    // Zoom into Synchronized Trim Player
    camScale = seg(frame, 500, 560, isV ? 1.0 : 1.08, isV ? 1.06 : 1.20);
    camY = seg(frame, 500, 560, 0, -65);
    camRotY = seg(frame, 500, 810, -2.5, 2);
  } else if (frame < 1010) {
    // Pull out for Collapse & Queue SSE progress
    camScale = seg(frame, 810, 860, isV ? 1.06 : 1.20, isV ? 0.98 : 1.04);
    camY = seg(frame, 810, 860, -65, -20);
    camRotY = seg(frame, 810, 1010, 2, -1);
  } else {
    // Slide desktop left/up to welcome Mobile LAN iPhone beside it
    camScale = seg(frame, 1010, 1065, isV ? 0.98 : 1.04, isV ? 0.78 : 0.84);
    camX = isV ? 0 : seg(frame, 1010, 1065, 0, -230);
    camY = isV ? seg(frame, 1010, 1065, -20, -240) : 0;
    camRotY = isV ? 0 : seg(frame, 1010, 1065, -1, 7);
  }

  // 3. UX State Timeline
  const typedLen = Math.floor(seg(frame, 195, 250, 0, FULL_URL.length));
  const urlText = frame >= 195 ? FULL_URL.slice(0, typedLen) : "";
  const urlFocus = frame >= 188 && frame < 268;
  const inspectPressed = frame >= 260 && frame <= 268;
  const inspectLoading = frame >= 268 && frame < 302;
  const inspected = frame >= 302;
  const composerReveal = seg(frame, 302, 326, 0, 1);

  const tabSlideIndex =
    frame < 370 ? 0 : frame < 386 ? seg(frame, 370, 386, 0, 1) : frame < 440 ? 1 : frame < 456 ? seg(frame, 440, 456, 1, 0) : 0;
  const activeTab = tabSlideIndex > 0.5 ? "audio" : "video";

  const trimExpand = frame < 504 ? 0 : frame < 532 ? seg(frame, 504, 532, 0, 1) : frame < 850 ? 1 : seg(frame, 850, 875, 1, 0);
  const trimStart = Math.round(seg(frame, 570, 630, 0, 35));
  const trimEnd = Math.round(seg(frame, 665, 725, 190, 75));
  const setOutPressed = frame >= 724 && frame <= 732;
  const playhead = trimStart + (((Math.max(0, frame - 532) / fps) * 4.5) % Math.max(8, trimEnd - trimStart));

  const collapsePressed = frame >= 838 && frame <= 846;
  const scrollY = seg(frame, 850, 890, 0, 115);
  const jobStage: "none" | "downloading" | "encoding" | "ready" =
    frame < 846 ? "none" : frame < 945 ? "downloading" : frame < 984 ? "encoding" : "ready";
  const jobProgress = seg(frame, 846, 945, 5, 100);

  const toastText =
    frame >= 848 && frame < 940
      ? "Added to queue"
      : frame >= 1032 && frame < 1120
      ? "Link copied"
      : "";

  // Cursor path across key targets (window coords 880x610)
  let cx = 670, cy = 92;
  if (frame < 190) {
    cx = seg(frame, 145, 188, 420, 678);
    cy = seg(frame, 145, 188, 220, 92);
  } else if (frame < 265) {
    cx = seg(frame, 235, 260, 678, 800);
    cy = 92;
  } else if (frame < 375) {
    cx = seg(frame, 330, 370, 800, 330);
    cy = seg(frame, 330, 370, 92, 268);
  } else if (frame < 445) {
    cx = seg(frame, 420, 440, 330, 140);
    cy = 268;
  } else if (frame < 510) {
    cx = seg(frame, 470, 504, 140, 825);
    cy = seg(frame, 470, 504, 268, 428);
  } else if (frame < 635) {
    cx = seg(frame, 570, 630, 35, 190);
    cy = seg(frame, 570, 630, 668, 668);
  } else if (frame < 735) {
    cx = seg(frame, 680, 725, 190, 818);
    cy = seg(frame, 680, 725, 668, 630);
  } else if (frame < 848) {
    cx = seg(frame, 790, 838, 818, 785);
    cy = seg(frame, 790, 838, 630, 718);
  } else {
    cx = seg(frame, 995, 1030, 785, 810);
    cy = seg(frame, 995, 1030, 580, 560);
  }

  const ripple = Math.max(
    rippleAt(frame, 189),
    rippleAt(frame, 261),
    rippleAt(frame, 372),
    rippleAt(frame, 441),
    rippleAt(frame, 504),
    rippleAt(frame, 630),
    rippleAt(frame, 726),
    rippleAt(frame, 840),
    rippleAt(frame, 1032)
  );

  // Mobile Phone entrance (frames 1015..1140)
  const phoneP = spring({ frame: Math.max(0, frame - 1015), fps, config: { damping: 16, stiffness: 110 } });
  const phoneTap = rippleAt(frame, 1086);

  // Caption callout text
  const callout =
    frame >= 165 && frame < 485
      ? "Paste any YouTube link · Universal MP4 & Lossless Audio"
      : frame >= 485 && frame < 810
      ? "Synced real-video Trim · ±0.5s keyframe precision"
      : frame >= 810 && frame < 1130
      ? "Live SSE queue · Instant phone download over LAN"
      : "";

  return (
    <AbsoluteFill style={{ background: "#09090B", color: "#FAFAFA", fontFamily: "var(--sans)", overflow: "hidden" }}>
      <LatticeBg speedBoost={jobStage === "downloading" || jobStage === "encoding" ? 1.9 : 1.0} />
      <Audio src={staticFile("lofi_mix.wav")} />

      {/* INTRO */}
      {introOut > 0.01 && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: introOut, transform: `scale(${1 + (1 - introOut) * 0.08})` }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, textAlign: "center", padding: 36 }}>
            <CollapseMark size={isV ? 96 : 84} />
            <div style={{ fontSize: isV ? 60 : 70, fontWeight: 700, letterSpacing: "-0.045em", lineHeight: 1.05 }}>
              Drop a link. Collapse the stream.
            </div>
            <div className="mono" style={{ fontSize: 16, color: "#A1A1AA" }}>
              Self-hosted · Single Docker · Zero ads
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* MAIN CONTINUOUS UX STAGE */}
      {appIn > 0.01 && appOut > 0.01 && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: appIn * appOut }}>
          {/* Floating kinetic caption */}
          {callout && (
            <div
              className="mono"
              style={{
                position: "absolute",
                top: isV ? 90 : 38,
                left: "50%",
                transform: "translateX(-50%)",
                padding: "8px 18px",
                borderRadius: 999,
                border: "1px solid #3A3A42",
                background: "rgba(9,9,11,0.86)",
                fontSize: isV ? 18 : 14,
                color: "#FAFAFA",
                zIndex: 30,
                whiteSpace: "nowrap",
              }}
            >
              {callout}
            </div>
          )}

          {/* 3D Desktop Window */}
          <div
            style={{
              transform: `translate(${camX}px, ${camY}px) perspective(1400px) rotateX(${camRotX}deg) rotateY(${camRotY}deg) scale(${camScale})`,
              transformOrigin: "center center",
            }}
          >
            <MockAppWindow
              width={880}
              urlText={urlText}
              urlFocus={urlFocus}
              inspectPressed={inspectPressed}
              inspectLoading={inspectLoading}
              inspected={inspected}
              composerReveal={composerReveal}
              activeTab={activeTab}
              tabSlideIndex={tabSlideIndex}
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
              cursor={frame >= 145 && frame < 1065 ? { x: cx, y: cy, ripple } : null}
            />
          </div>

          {/* Mobile LAN Phone Bezel gliding in */}
          {frame >= 1015 && (
            <div
              style={{
                position: "absolute",
                left: isV ? "50%" : "68%",
                top: isV ? "66%" : "52%",
                transform: `translate(-50%, -50%) translateY(${(1 - phoneP) * 90}px) scale(${0.92 + phoneP * 0.08})`,
                opacity: phoneP,
                width: 310,
                background: "#09090B",
                border: "2px solid #3A3A42",
                borderRadius: 34,
                padding: "16px 14px 20px",
                boxShadow: "0 36px 90px rgba(0,0,0,0.95)",
                zIndex: 25,
              }}
            >
              <div style={{ width: 64, height: 5, borderRadius: 3, background: "#242429", margin: "0 auto 12px" }} />
              <div
                className="mono"
                style={{
                  fontSize: 11.5,
                  color: "#A1A1AA",
                  background: "#111113",
                  border: "1px solid #242429",
                  borderRadius: 8,
                  padding: "6px 10px",
                  textAlign: "center",
                }}
              >
                http://192.168.1.42:8080
              </div>
              <div style={{ marginTop: 14, border: "1px solid #242429", borderRadius: 12, padding: 12, background: "#111113" }}>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>Frame — KV [1080p].mp4</div>
                <div className="mono" style={{ fontSize: 11, color: "#A1A1AA", marginTop: 4 }}>
                  Ready · 18.2 MB · Range OK
                </div>
                <div
                  style={{
                    marginTop: 12,
                    height: 40,
                    borderRadius: 8,
                    background: "#FAFAFA",
                    color: "#09090B",
                    fontWeight: 600,
                    fontSize: 13.5,
                    display: "grid",
                    placeItems: "center",
                    position: "relative",
                    transform: `scale(${phoneTap > 0 && phoneTap < 0.4 ? 0.95 : 1})`,
                  }}
                >
                  Download to Phone
                  {phoneTap > 0 && phoneTap < 1 && (
                    <div
                      style={{
                        position: "absolute",
                        width: 34,
                        height: 34,
                        borderRadius: "50%",
                        border: "2px solid #09090B",
                        transform: `scale(${0.4 + phoneTap * 1.4})`,
                        opacity: 0.75 * (1 - phoneTap),
                      }}
                    />
                  )}
                </div>
              </div>
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* OUTRO */}
      {outroIn > 0.01 && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: outroIn, padding: 40, textAlign: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
            <CollapseMark size={84} animate={false} />
            <div style={{ fontSize: isV ? 54 : 62, fontWeight: 700, letterSpacing: "-0.04em" }}>Collapse</div>
            <div
              className="mono"
              style={{
                padding: "13px 24px",
                borderRadius: 12,
                border: "1px solid #3A3A42",
                background: "#111113",
                fontSize: isV ? 22 : 24,
              }}
            >
              docker compose up -d --build
            </div>
            <div className="mono" style={{ fontSize: 15, color: "#A1A1AA" }}>
              github.com/LyKhan77/Collapse
            </div>
            <div className="mono" style={{ fontSize: 12, color: "#84848E", marginTop: 18 }}>
              Music: Frame — KV (Audio Library Release)
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
