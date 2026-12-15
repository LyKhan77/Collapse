import React from "react";
import { CollapseMark } from "./CollapseBrand";

export interface MockWindowProps {
  urlText: string;
  inspected: boolean;
  activeTab: "video" | "audio" | "video_only" | "thumb";
  selectedFormat: string;
  selectedRes: string;
  trimOpen: boolean;
  trimStart: number; // seconds
  trimEnd: number; // seconds
  playhead: number; // seconds
  duration: number;
  jobStage?: "none" | "downloading" | "encoding" | "ready";
  jobProgress?: number;
  cursor?: { x: number; y: number; click?: boolean } | null;
  width?: number;
}

const fmt = (s: number) => {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
};

export const MockAppWindow: React.FC<MockWindowProps> = ({
  urlText,
  inspected,
  activeTab,
  selectedFormat,
  selectedRes,
  trimOpen,
  trimStart,
  trimEnd,
  playhead,
  duration,
  jobStage = "none",
  jobProgress = 0,
  cursor = null,
  width = 860,
}) => {
  const pct = (x: number) => `${(x / Math.max(1, duration)) * 100}%`;

  return (
    <div
      style={{
        width,
        background: "rgba(17, 17, 19, 0.92)",
        border: "1px solid #3A3A42",
        borderRadius: 16,
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08), 0 36px 90px -24px rgba(0,0,0,0.95)",
        overflow: "hidden",
        position: "relative",
        color: "#FAFAFA",
        fontFamily: "var(--sans)",
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          height: 50,
          borderBottom: "1px solid #242429",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 20px",
          background: "rgba(9,9,11,0.75)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 9, fontWeight: 600, fontSize: 16, letterSpacing: "-0.03em" }}>
          <CollapseMark size={22} animate={false} />
          collapse
        </div>
        <div
          className="mono"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "5px 12px",
            border: "1px solid #242429",
            borderRadius: 999,
            fontSize: 11.5,
            color: "#A1A1AA",
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#FAFAFA" }} />
          yt-dlp 2026.12 · deno / 2.4 / 10 GB
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: "22px 24px 24px" }}>
        {/* URL Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            background: "#09090B",
            border: "1px solid #3A3A42",
            borderRadius: 11,
            padding: "6px 6px 6px 14px",
          }}
        >
          <div className="mono" style={{ flex: 1, fontSize: 13.5, color: urlText ? "#FAFAFA" : "#84848E", overflow: "hidden", whiteSpace: "nowrap" }}>
            {urlText || "Paste a YouTube, TikTok or X link"}
          </div>
          <div
            style={{
              height: 36,
              padding: "0 16px",
              borderRadius: 8,
              background: "#FAFAFA",
              color: "#09090B",
              fontWeight: 600,
              fontSize: 13.5,
              display: "flex",
              alignItems: "center",
            }}
          >
            Inspect
          </div>
        </div>

        {/* Composer */}
        {inspected && (
          <div
            style={{
              marginTop: 18,
              border: "1px solid #242429",
              borderRadius: 12,
              background: "#111113",
              overflow: "hidden",
            }}
          >
            {/* Meta */}
            <div style={{ display: "flex", gap: 14, padding: 14, borderBottom: "1px solid #242429", alignItems: "center" }}>
              <div
                style={{
                  width: 140,
                  height: 78,
                  borderRadius: 8,
                  background: "#09090B",
                  border: "1px solid #242429",
                  position: "relative",
                  overflow: "hidden",
                  flex: "none",
                }}
              >
                <svg viewBox="0 0 140 78" width="140" height="78">
                  <rect width="140" height="78" fill="#0d0d10" />
                  {[16, 30, 44, 58, 72, 86, 100, 114].map((x, i) => {
                    const h = [22, 38, 28, 48, 34, 54, 30, 20][i];
                    return <rect key={x} x={x} y={64 - h} width={9} height={h} fill={i === 5 ? "#FAFAFA" : "#3A3A42"} />;
                  })}
                </svg>
                <span
                  className="mono"
                  style={{
                    position: "absolute",
                    right: 5,
                    bottom: 5,
                    fontSize: 10.5,
                    background: "rgba(9,9,11,0.88)",
                    padding: "1px 5px",
                    borderRadius: 4,
                  }}
                >
                  {fmt(duration)}
                </span>
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.02em" }}>
                  The Quiet Machines: Automated Port Architecture
                </div>
                <div style={{ fontSize: 12.5, color: "#A1A1AA", marginTop: 2 }}>Meridian Documentaries · YouTube</div>
                <div className="mono" style={{ fontSize: 11.5, color: "#84848E", marginTop: 6 }}>
                  3840×2160 · 60fps · VP9 / Opus
                </div>
              </div>
            </div>

            {/* Segmented Tabs */}
            <div
              style={{
                display: "flex",
                gap: 4,
                padding: 4,
                margin: "14px 14px 0",
                background: "#09090B",
                border: "1px solid #242429",
                borderRadius: 9,
              }}
            >
              {(
                [
                  ["video", "Video"],
                  ["audio", "Audio"],
                  ["video_only", "Video only"],
                  ["thumb", "Thumbnail"],
                ] as const
              ).map(([k, lbl]) => {
                const active = activeTab === k;
                return (
                  <div
                    key={k}
                    style={{
                      flex: 1,
                      height: 30,
                      borderRadius: 6,
                      display: "grid",
                      placeItems: "center",
                      fontSize: 12.5,
                      fontWeight: active ? 600 : 400,
                      background: active ? "#FAFAFA" : "transparent",
                      color: active ? "#09090B" : "#A1A1AA",
                    }}
                  >
                    {lbl}
                  </div>
                );
              })}
            </div>

            {/* Options */}
            <div style={{ padding: "12px 14px" }}>
              {activeTab === "audio" ? (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {["MP3 · 320 kbps", "M4A · 256 kbps", "OPUS", "FLAC", "WAV"].map((lbl, i) => (
                    <div
                      key={lbl}
                      className="mono"
                      style={{
                        padding: "6px 12px",
                        borderRadius: 7,
                        fontSize: 12,
                        border: i === 0 ? "1px solid #FAFAFA" : "1px solid #242429",
                        background: i === 0 ? "#18181B" : "transparent",
                        color: i === 0 ? "#FAFAFA" : "#A1A1AA",
                      }}
                    >
                      {lbl}
                    </div>
                  ))}
                </div>
              ) : activeTab === "thumb" ? (
                <div style={{ display: "flex", gap: 8 }}>
                  {["JPG · MaxRes", "PNG · Lossless", "WebP"].map((lbl, i) => (
                    <div
                      key={lbl}
                      className="mono"
                      style={{
                        padding: "6px 12px",
                        borderRadius: 7,
                        fontSize: 12,
                        border: i === 0 ? "1px solid #FAFAFA" : "1px solid #242429",
                        background: i === 0 ? "#18181B" : "transparent",
                        color: i === 0 ? "#FAFAFA" : "#A1A1AA",
                      }}
                    >
                      {lbl}
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {[
                      ["MP4 Universal", "Compatible"],
                      ["MP4 Original", ""],
                      ["MKV", ""],
                      ["WebM", ""],
                    ].map(([lbl, tag]) => {
                      const on = selectedFormat === lbl;
                      return (
                        <div
                          key={lbl}
                          style={{
                            padding: "6px 12px",
                            borderRadius: 7,
                            fontSize: 12.5,
                            border: on ? "1px solid #FAFAFA" : "1px solid #242429",
                            background: on ? "#18181B" : "transparent",
                            color: on ? "#FAFAFA" : "#A1A1AA",
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                          }}
                        >
                          {lbl}
                          {tag && (
                            <span style={{ fontSize: 10, border: "1px solid #3A3A42", borderRadius: 4, padding: "0 4px", color: "#A1A1AA" }}>
                              {tag}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {["2160p 4K", "1440p", "1080p", "720p", "480p"].map((r) => {
                      const on = selectedRes === r;
                      return (
                        <div
                          key={r}
                          className="mono"
                          style={{
                            padding: "5px 11px",
                            borderRadius: 7,
                            fontSize: 12,
                            border: on ? "1px solid #FAFAFA" : "1px solid #242429",
                            background: on ? "#18181B" : "transparent",
                            color: on ? "#FAFAFA" : "#A1A1AA",
                          }}
                        >
                          {r}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Trim Player */}
              {trimOpen && (
                <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid #242429" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 12.5 }}>
                    <span style={{ fontWeight: 500 }}>Trim clip · Synchronized preview</span>
                    <span className="mono" style={{ color: "#FAFAFA" }}>
                      {fmt(trimStart)} – {fmt(trimEnd)} · ±0.5s
                    </span>
                  </div>
                  {/* Simulated video canvas */}
                  <div
                    style={{
                      height: 124,
                      borderRadius: 8,
                      border: "1px solid #242429",
                      background: "#09090B",
                      position: "relative",
                      overflow: "hidden",
                    }}
                  >
                    <svg viewBox="0 0 560 124" width="100%" height="100%">
                      <rect width="560" height="124" fill="#0b0b0e" />
                      {[0, 1, 2, 3].map((i) => {
                        const x = ((i * 150 - playhead * 4) % 600 + 600) % 600 - 40;
                        return (
                          <g key={i}>
                            <rect x={x} y={24} width={4} height={74} fill="#FAFAFA" opacity={0.85} />
                            <rect x={x - 24} y={24} width={60} height={4} fill="#FAFAFA" opacity={0.85} />
                            <rect x={x - 16 + Math.sin(playhead + i) * 10} y={28} width={2} height={32} fill="#A1A1AA" />
                          </g>
                        );
                      })}
                      <line x1="0" y1="98" x2="560" y2="98" stroke="#242429" />
                    </svg>
                    <div
                      className="mono"
                      style={{
                        position: "absolute",
                        left: 10,
                        top: 8,
                        fontSize: 10.5,
                        color: "#A1A1AA",
                      }}
                    >
                      PLAYING · {fmt(playhead)} / {fmt(duration)}
                    </div>
                  </div>
                  {/* Scrubber */}
                  <div style={{ position: "relative", height: 28, marginTop: 8 }}>
                    <div style={{ position: "absolute", left: 0, right: 0, top: 12, height: 4, background: "#222226", borderRadius: 2 }} />
                    <div
                      style={{
                        position: "absolute",
                        left: pct(trimStart),
                        width: `${((trimEnd - trimStart) / duration) * 100}%`,
                        top: 12,
                        height: 4,
                        background: "#FAFAFA",
                        borderRadius: 2,
                      }}
                    />
                    <div style={{ position: "absolute", left: pct(playhead), top: 4, bottom: 4, width: 2, background: "#FAFAFA" }} />
                    <div style={{ position: "absolute", left: pct(trimStart), top: 5, width: 12, height: 18, marginLeft: -6, background: "#FAFAFA", borderRadius: 4 }} />
                    <div style={{ position: "absolute", left: pct(trimEnd), top: 5, width: 12, height: 18, marginLeft: -6, background: "#FAFAFA", borderRadius: 4 }} />
                  </div>
                </div>
              )}
            </div>

            {/* Footer CTA */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "10px 14px",
                background: "rgba(9,9,11,0.8)",
                borderTop: "1px solid #242429",
              }}
            >
              <span className="mono" style={{ fontSize: 11.5, color: "#A1A1AA" }}>
                {activeTab === "audio"
                  ? "MP3 · 320 kbps · Cover art"
                  : activeTab === "thumb"
                  ? "JPG · MaxRes · Instant"
                  : `MP4 · H.264/AAC · ${selectedRes} · ${trimOpen ? `${fmt(trimStart)}–${fmt(trimEnd)}` : "Full"}`}
              </span>
              <div
                style={{
                  padding: "7px 14px",
                  borderRadius: 7,
                  background: "#FAFAFA",
                  color: "#09090B",
                  fontWeight: 600,
                  fontSize: 12.5,
                }}
              >
                {activeTab === "thumb" ? "Download thumbnail" : "Collapse & queue"}
              </div>
            </div>
          </div>
        )}

        {/* Queue row */}
        {jobStage !== "none" && (
          <div
            style={{
              marginTop: 14,
              padding: "12px 14px",
              borderRadius: 10,
              border: "1px solid #242429",
              background: "#09090B",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 500 }}>The Quiet Machines [1080p].mp4</div>
                <div className="mono" style={{ fontSize: 11.5, color: "#A1A1AA", marginTop: 3 }}>
                  {jobStage === "ready"
                    ? "Ready · 38.4 MB · Expires in 5h 59m"
                    : jobStage === "encoding"
                    ? "Encoding · ffmpeg · ±0.5s cut"
                    : `Downloading · ${Math.round(jobProgress)}% · 8.4 MB/s`}
                </div>
              </div>
              {jobStage === "ready" && (
                <div
                  style={{
                    padding: "6px 14px",
                    borderRadius: 7,
                    background: "#FAFAFA",
                    color: "#09090B",
                    fontWeight: 600,
                    fontSize: 12.5,
                  }}
                >
                  Download
                </div>
              )}
            </div>
            {jobStage !== "ready" && (
              <div style={{ height: 3, background: "#222226", borderRadius: 2, marginTop: 10, overflow: "hidden" }}>
                <div style={{ width: `${jobProgress}%`, height: "100%", background: "#FAFAFA" }} />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Animated Cursor */}
      {cursor && (
        <div
          style={{
            position: "absolute",
            left: cursor.x,
            top: cursor.y,
            transform: `scale(${cursor.click ? 0.85 : 1})`,
            pointerEvents: "none",
            zIndex: 40,
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M4 3L11 20L14 13L21 10L4 3Z" fill="#FAFAFA" stroke="#09090B" strokeWidth="1.5" />
          </svg>
        </div>
      )}
    </div>
  );
};
