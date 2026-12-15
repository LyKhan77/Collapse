import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CollapseMark } from "../components/CollapseBrand";
import { LatticeBg } from "../components/LatticeBg";
import { MockAppWindow } from "../components/MockAppWindow";

const Pill: React.FC<{ children: React.ReactNode; delay?: number }> = ({ children, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 18, stiffness: 140 } });
  return (
    <div
      className="mono"
      style={{
        padding: "7px 14px",
        borderRadius: 999,
        border: "1px solid #3A3A42",
        background: "rgba(17,17,19,0.88)",
        fontSize: 13.5,
        color: "#FAFAFA",
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [10, 0])}px)`,
      }}
    >
      {children}
    </div>
  );
};

export const SocialDemo: React.FC<{ orientation: "landscape" | "vertical" }> = ({ orientation }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isV = orientation === "vertical";
  const boost = frame >= 870 && frame < 1090 ? 2.0 : 1.0;

  return (
    <AbsoluteFill style={{ background: "#09090B", color: "#FAFAFA", fontFamily: "var(--sans)" }}>
      <LatticeBg speedBoost={boost} />
      <Audio src={staticFile("soundtrack.wav")} />

      {/* SCENE 1 (0 - 210f): Hook */}
      <Sequence from={0} durationInFrames={210}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: isV ? 48 : 80, textAlign: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
            <CollapseMark size={isV ? 96 : 84} />
            <div
              style={{
                fontSize: isV ? 64 : 74,
                fontWeight: 700,
                letterSpacing: "-0.045em",
                lineHeight: 1.05,
                maxWidth: isV ? 880 : 1100,
                opacity: interpolate(frame, [18, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
                transform: `translateY(${interpolate(frame, [18, 42], [18, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
              }}
            >
              Drop a link. Collapse the stream.
            </div>
            <div
              style={{
                fontSize: isV ? 26 : 24,
                color: "#A1A1AA",
                maxWidth: 760,
                opacity: interpolate(frame, [34, 58], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              }}
            >
              Self-hosted YouTube &amp; web media converter in one Docker container.
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", marginTop: 10 }}>
              <Pill delay={46}>Self-hosted</Pill>
              <Pill delay={54}>Single Docker</Pill>
              <Pill delay={62}>Zero ads</Pill>
              <Pill delay={70}>Zero cloud</Pill>
            </div>
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* SCENE 2 (210 - 540f): Multi-Site & Complete Format Matrix */}
      <Sequence from={210} durationInFrames={330}>
        {(() => {
          const lf = frame - 210;
          const enter = spring({ frame: lf, fps, config: { damping: 18, stiffness: 120 } });
          const tab: "video" | "audio" | "video_only" | "thumb" =
            lf < 130 ? "video" : lf < 200 ? "audio" : lf < 265 ? "video_only" : "thumb";
          const res = lf < 90 ? "1080p" : "2160p 4K";
          const tilt = isV ? 0 : interpolate(lf, [0, 330], [3, -2]);
          return (
            <AbsoluteFill
              style={{
                justifyContent: "center",
                alignItems: "center",
                padding: isV ? "70px 36px" : "48px 72px",
                gap: isV ? 34 : 42,
                flexDirection: isV ? "column" : "row",
                opacity: enter,
              }}
            >
              <div style={{ flex: isV ? "none" : 0.85, textAlign: isV ? "center" : "left" }}>
                <div className="mono" style={{ fontSize: 13, color: "#A1A1AA", marginBottom: 10 }}>
                  ANY FORMAT · ANY DEVICE
                </div>
                <div style={{ fontSize: isV ? 46 : 48, fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1.08 }}>
                  Universal MP4, Lossless Audio &amp; HD Thumbnails.
                </div>
                <div style={{ fontSize: 19, color: "#A1A1AA", marginTop: 14, lineHeight: 1.5 }}>
                  H.264 + AAC for iOS, Android &amp; WhatsApp. MP3, M4A, OPUS, FLAC &amp; WAV with auto Cover Art.
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 22, justifyContent: isV ? "center" : "flex-start" }}>
                  {["YouTube", "YT Music", "TikTok", "Instagram", "X"].map((s, i) => (
                    <Pill key={s} delay={16 + i * 6}>{s}</Pill>
                  ))}
                </div>
              </div>
              <div
                style={{
                  transform: `perspective(1200px) rotateY(${tilt}deg) scale(${isV ? 1.04 : 0.92})`,
                }}
              >
                <MockAppWindow
                  width={isV ? 920 : 840}
                  urlText="https://youtu.be/dQ4w9WgX7k2"
                  inspected={lf > 35}
                  activeTab={tab}
                  selectedFormat="MP4 Universal"
                  selectedRes={res}
                  trimOpen={false}
                  trimStart={0}
                  trimEnd={868}
                  playhead={0}
                  duration={868}
                  cursor={{
                    x: lf < 35 ? 770 : lf < 130 ? 220 : lf < 200 ? 350 : 680,
                    y: lf < 35 ? 92 : 258,
                    click: Math.abs(lf - 35) < 4 || Math.abs(lf - 130) < 4 || Math.abs(lf - 200) < 4,
                  }}
                />
              </div>
            </AbsoluteFill>
          );
        })()}
      </Sequence>

      {/* SCENE 3 (540 - 870f): Synchronized Trim Player */}
      <Sequence from={540} durationInFrames={330}>
        {(() => {
          const lf = frame - 540;
          const trimStart = Math.round(interpolate(lf, [40, 120], [0, 42], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
          const trimEnd = Math.round(interpolate(lf, [130, 220], [868, 135], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
          const playhead = trimStart + ((lf / fps) * 8) % Math.max(10, trimEnd - trimStart);
          return (
            <AbsoluteFill
              style={{
                justifyContent: "center",
                alignItems: "center",
                padding: isV ? "60px 36px" : "44px 72px",
                gap: 28,
                flexDirection: "column",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div className="mono" style={{ fontSize: 13, color: "#A1A1AA", marginBottom: 8 }}>
                  SYNCHRONIZED PLAYBACK · ±0.5s KEYFRAME CUTS
                </div>
                <div style={{ fontSize: isV ? 46 : 50, fontWeight: 700, letterSpacing: "-0.04em" }}>
                  Cut only the exact clip you need.
                </div>
              </div>
              <div style={{ transform: `scale(${isV ? 1.05 : 0.96})` }}>
                <MockAppWindow
                  width={isV ? 920 : 880}
                  urlText="https://youtu.be/dQ4w9WgX7k2"
                  inspected
                  activeTab="video"
                  selectedFormat="MP4 Universal"
                  selectedRes="1080p"
                  trimOpen
                  trimStart={trimStart}
                  trimEnd={trimEnd}
                  playhead={playhead}
                  duration={868}
                />
              </div>
            </AbsoluteFill>
          );
        })()}
      </Sequence>

      {/* SCENE 4 (870 - 1170f): Live SSE Queue, Retry & Auto-TTL */}
      <Sequence from={870} durationInFrames={300}>
        {(() => {
          const lf = frame - 870;
          const prog = interpolate(lf, [20, 145], [4, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const stage: "downloading" | "encoding" | "ready" =
            lf < 145 ? "downloading" : lf < 195 ? "encoding" : "ready";
          return (
            <AbsoluteFill
              style={{
                justifyContent: "center",
                alignItems: "center",
                padding: isV ? "60px 36px" : "44px 72px",
                gap: 28,
                flexDirection: "column",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div className="mono" style={{ fontSize: 13, color: "#A1A1AA", marginBottom: 8 }}>
                  REAL-TIME SSE QUEUE · HTTP RANGE RESUME · AUTO-TTL
                </div>
                <div style={{ fontSize: isV ? 46 : 50, fontWeight: 700, letterSpacing: "-0.04em" }}>
                  Live progress. Self-cleaning cache.
                </div>
              </div>
              <MockAppWindow
                width={isV ? 920 : 860}
                urlText="https://youtu.be/dQ4w9WgX7k2"
                inspected
                activeTab="video"
                selectedFormat="MP4 Universal"
                selectedRes="1080p"
                trimOpen={false}
                trimStart={42}
                trimEnd={135}
                playhead={42}
                duration={868}
                jobStage={stage}
                jobProgress={prog}
              />
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
                <Pill delay={20}>Parallel Semaphore (MAX_JOBS)</Pill>
                <Pill delay={28}>HTTP 206 Range Resume</Pill>
                <Pill delay={36}>TTL Cleanup (1h / 6h / 24h)</Pill>
                <Pill delay={44}>1-Click Retry</Pill>
              </div>
            </AbsoluteFill>
          );
        })()}
      </Sequence>

      {/* SCENE 5 (1170 - 1470f): Mobile LAN + Local Engine Health + Security */}
      <Sequence from={1170} durationInFrames={300}>
        {(() => {
          const lf = frame - 1170;
          const p = spring({ frame: lf, fps, config: { damping: 18, stiffness: 120 } });
          return (
            <AbsoluteFill
              style={{
                justifyContent: "center",
                alignItems: "center",
                padding: isV ? "64px 42px" : "48px 80px",
                gap: 36,
                flexDirection: "column",
                opacity: p,
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div className="mono" style={{ fontSize: 13, color: "#A1A1AA", marginBottom: 8 }}>
                  LAN-FIRST MOBILE · LOCAL ENGINE HEALTH · HARDENED
                </div>
                <div style={{ fontSize: isV ? 46 : 50, fontWeight: 700, letterSpacing: "-0.04em" }}>
                  Built for phones, homelabs &amp; VPS.
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: isV ? "column" : "row",
                  gap: 24,
                  width: "100%",
                  maxWidth: isV ? 920 : 1220,
                  justifyContent: "center",
                  alignItems: "stretch",
                }}
              >
                {/* Card 1: Mobile LAN */}
                <div
                  style={{
                    flex: 1,
                    border: "1px solid #3A3A42",
                    borderRadius: 16,
                    background: "rgba(17,17,19,0.92)",
                    padding: 26,
                  }}
                >
                  <div className="mono" style={{ fontSize: 12.5, color: "#A1A1AA" }}>PHONE ACCESS OVER WI-FI</div>
                  <div className="mono" style={{ fontSize: 24, fontWeight: 600, marginTop: 10 }}>
                    http://192.168.1.42:8080
                  </div>
                  <div style={{ fontSize: 16, color: "#A1A1AA", marginTop: 12, lineHeight: 1.55 }}>
                    Zero hardcoded localhost. 16px anti-zoom inputs, 44px trim handles, and HTTP-LAN clipboard fallbacks.
                  </div>
                </div>

                {/* Card 2: Local Engine Health */}
                <div
                  style={{
                    flex: 1,
                    border: "1px solid #3A3A42",
                    borderRadius: 16,
                    background: "rgba(17,17,19,0.92)",
                    padding: 26,
                  }}
                >
                  <div className="mono" style={{ fontSize: 12.5, color: "#A1A1AA" }}>100% LOCAL ENGINE HEALTH</div>
                  <div className="mono" style={{ fontSize: 22, fontWeight: 600, marginTop: 10 }}>
                    yt-dlp + Deno 2.9 · healthy (7d)
                  </div>
                  <div style={{ fontSize: 16, color: "#A1A1AA", marginTop: 12, lineHeight: 1.55 }}>
                    24h pull-only PyPI check, persistent /data/pydeps 1-click update &amp; rollback, plus cookies.txt manager.
                  </div>
                </div>

                {/* Card 3: Security */}
                <div
                  style={{
                    flex: 1,
                    border: "1px solid #3A3A42",
                    borderRadius: 16,
                    background: "rgba(17,17,19,0.92)",
                    padding: 26,
                  }}
                >
                  <div className="mono" style={{ fontSize: 12.5, color: "#A1A1AA" }}>PRIVACY &amp; GUARDRAILS</div>
                  <div className="mono" style={{ fontSize: 22, fontWeight: 600, marginTop: 10 }}>
                    APP_PASSWORD · Anti-SSRF
                  </div>
                  <div style={{ fontSize: 16, color: "#A1A1AA", marginTop: 12, lineHeight: 1.55 }}>
                    Optional 30-day HMAC cookie lock, DNS SSRF blocking, shell=False workers, and 0600 secret storage.
                  </div>
                </div>
              </div>
            </AbsoluteFill>
          );
        })()}
      </Sequence>

      {/* SCENE 6 (1470 - 1680f): Outro CTA */}
      <Sequence from={1470} durationInFrames={210}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 48, textAlign: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
            <CollapseMark size={86} />
            <div style={{ fontSize: isV ? 58 : 64, fontWeight: 700, letterSpacing: "-0.04em" }}>
              Collapse
            </div>
            <div
              className="mono"
              style={{
                padding: "14px 26px",
                borderRadius: 12,
                border: "1px solid #3A3A42",
                background: "#111113",
                fontSize: isV ? 24 : 26,
                color: "#FAFAFA",
              }}
            >
              docker compose up -d --build
            </div>
            <div style={{ fontSize: 20, color: "#A1A1AA" }}>
              Heavy streams. Distilled locally.
            </div>
          </div>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
