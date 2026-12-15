import React from "react";
import { Img, OffthreadVideo, staticFile } from "remotion";
import { CollapseMark } from "./CollapseBrand";

export interface MockWindowProps {
  urlText: string;
  urlFocus?: boolean;
  inspectPressed?: boolean;
  inspectLoading?: boolean;
  inspected: boolean;
  composerReveal?: number; // 0..1
  activeTab: "video" | "audio" | "video_only" | "thumb";
  tabSlideIndex?: number; // 0..3
  selectedFormat: string;
  selectedRes: string;
  trimExpand?: number; // 0..1
  trimStart: number;
  trimEnd: number;
  playhead: number;
  duration: number;
  setOutPressed?: boolean;
  collapsePressed?: boolean;
  scrollY?: number;
  jobStage?: "none" | "downloading" | "encoding" | "ready";
  jobProgress?: number;
  toastText?: string;
  cursor?: { x: number; y: number; ripple?: number } | null; // ripple 0..1 when clicking
  width?: number;
  clipStartFrom?: number;
}

const fmt = (s: number) => {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
};

export const MockAppWindow: React.FC<MockWindowProps> = ({
  urlText,
  urlFocus = false,
  inspectPressed = false,
  inspectLoading = false,
  inspected,
  composerReveal = 1,
  activeTab,
  tabSlideIndex = 0,
  selectedFormat,
  selectedRes,
  trimExpand = 0,
  trimStart,
  trimEnd,
  playhead,
  duration,
  setOutPressed = false,
  collapsePressed = false,
  scrollY = 0,
  jobStage = "none",
  jobProgress = 0,
  toastText = "",
  cursor = null,
  width = 880,
}) => {
  const pct = (x: number) => `${(x / Math.max(1, duration)) * 100}%`;

  return (
    <div
      style={{
        width,
        height: inspected ? 610 : 540,
        background: "rgba(17, 17, 19, 0.94)",
        border: "1px solid #3A3A42",
        borderRadius: 16,
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.09), 0 40px 100px -24px rgba(0,0,0,0.96)",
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
          background: "rgba(9,9,11,0.85)",
          position: "relative",
          zIndex: 5,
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

      {/* Scrollable Inner Viewport */}
      <div
        style={{
          padding: "20px 24px 28px",
          transform: `translateY(${-scrollY}px)`,
        }}
      >
        {/* URL Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            background: "#09090B",
            border: urlFocus ? "1px solid #FAFAFA" : "1px solid #3A3A42",
            boxShadow: urlFocus ? "0 0 0 3px rgba(250,250,250,0.10)" : "none",
            borderRadius: 11,
            padding: "6px 6px 6px 14px",
          }}
        >
          <div className="mono" style={{ flex: 1, fontSize: 13.5, color: urlText ? "#FAFAFA" : "#84848E", overflow: "hidden", whiteSpace: "nowrap" }}>
            {urlText || "Paste a YouTube, TikTok or X link"}
            {urlFocus && urlText.length > 0 && urlText.length < 28 && (
              <span style={{ display: "inline-block", width: 2, height: 15, background: "#FAFAFA", verticalAlign: "middle", marginLeft: 2 }} />
            )}
          </div>
          {!urlText && (
            <div
              style={{
                height: 34,
                padding: "0 12px",
                borderRadius: 7,
                color: "#A1A1AA",
                fontSize: 13,
                display: "flex",
                alignItems: "center",
              }}
            >
              Paste
            </div>
          )}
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
              transform: `scale(${inspectPressed ? 0.94 : 1})`,
            }}
          >
            {inspectLoading ? "Inspecting…" : "Inspect"}
          </div>
        </div>

        {/* Skeleton Shimmer */}
        {inspectLoading && (
          <div style={{ marginTop: 18, display: "flex", gap: 14, padding: 14, border: "1px solid #242429", borderRadius: 12, background: "#111113" }}>
            <div style={{ width: 140, height: 78, borderRadius: 8, background: "#1e1e23" }} />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10, justifyContent: "center" }}>
              <div style={{ height: 16, width: "78%", borderRadius: 6, background: "#222228" }} />
              <div style={{ height: 12, width: "44%", borderRadius: 6, background: "#1c1c21" }} />
              <div style={{ height: 11, width: "56%", borderRadius: 6, background: "#19191e" }} />
            </div>
          </div>
        )}

        {/* Composer */}
        {inspected && (
          <div
            style={{
              marginTop: 18,
              border: "1px solid #242429",
              borderRadius: 12,
              background: "#111113",
              overflow: "hidden",
              opacity: composerReveal,
              transform: `translateY(${(1 - composerReveal) * 10}px)`,
            }}
          >
            {/* Media Header with REAL YouTube Thumbnail */}
            <div style={{ display: "flex", gap: 14, padding: 14, borderBottom: "1px solid #242429", alignItems: "center" }}>
              <div
                style={{
                  width: 144,
                  height: 81,
                  borderRadius: 8,
                  background: "#09090B",
                  border: "1px solid #242429",
                  position: "relative",
                  overflow: "hidden",
                  flex: "none",
                }}
              >
                <Img src={staticFile("lofi_thumb.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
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
                <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.02em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  Frame — KV | Free Background Music | Audio Library
                </div>
                <div style={{ fontSize: 12.5, color: "#A1A1AA", marginTop: 2 }}>Audio Library Plus · YouTube</div>
                <div className="mono" style={{ fontSize: 11.5, color: "#84848E", marginTop: 6 }}>
                  1920×1080 · 60fps · H.264 / AAC
                </div>
              </div>
            </div>

            {/* Segmented Tabs with Smooth Sliding Pill */}
            <div
              style={{
                position: "relative",
                display: "flex",
                padding: 4,
                margin: "14px 14px 0",
                background: "#09090B",
                border: "1px solid #242429",
                borderRadius: 9,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 4,
                  bottom: 4,
                  left: `calc(${tabSlideIndex * 25}% + 4px)`,
                  width: "calc(25% - 6px)",
                  background: "#FAFAFA",
                  borderRadius: 6,
                }}
              />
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
                      position: "relative",
                      zIndex: 2,
                      display: "grid",
                      placeItems: "center",
                      fontSize: 12.5,
                      fontWeight: active ? 600 : 400,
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
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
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
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12.5, color: "#A1A1AA" }}>
                    <span>Embed title, artist &amp; cover art</span>
                    <div style={{ width: 34, height: 18, borderRadius: 999, background: "#FAFAFA", position: "relative" }}>
                      <div style={{ width: 14, height: 14, borderRadius: "50%", background: "#09090B", position: "absolute", top: 2, right: 2 }} />
                    </div>
                  </div>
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
                    {["1080p", "720p", "360p"].map((r) => {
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

              {/* Trim Toggle Row */}
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #242429", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>Trim clip</div>
                  <div className="mono" style={{ fontSize: 11.5, color: "#84848E" }}>
                    {trimExpand > 0.2 ? `${fmt(trimStart)} – ${fmt(trimEnd)} · ±0.5s` : `Full · ${fmt(duration)}`}
                  </div>
                </div>
                <div
                  style={{
                    width: 36,
                    height: 20,
                    borderRadius: 999,
                    background: trimExpand > 0.5 ? "#FAFAFA" : "#222226",
                    border: "1px solid #3A3A42",
                    position: "relative",
                  }}
                >
                  <div
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: "50%",
                      background: trimExpand > 0.5 ? "#09090B" : "#A1A1AA",
                      position: "absolute",
                      top: 2,
                      left: 2 + trimExpand * 16,
                    }}
                  />
                </div>
              </div>

              {/* Expanding Trim Player with REAL VIDEO */}
              {trimExpand > 0.02 && (
                <div style={{ maxHeight: 230 * trimExpand, overflow: "hidden", opacity: trimExpand, marginTop: 10 }}>
                  <div
                    style={{
                      height: 146,
                      borderRadius: 8,
                      border: "1px solid #242429",
                      background: "#09090B",
                      position: "relative",
                      overflow: "hidden",
                    }}
                  >
                    <OffthreadVideo
                      src={staticFile("lofi_clip.mp4")}
                      muted
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                    <div
                      className="mono"
                      style={{
                        position: "absolute",
                        left: 10,
                        top: 8,
                        fontSize: 10.5,
                        background: "rgba(9,9,11,0.78)",
                        padding: "2px 7px",
                        borderRadius: 4,
                        color: "#FAFAFA",
                      }}
                    >
                      PLAYING · {fmt(playhead)} / {fmt(duration)}
                    </div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <span className="mono" style={{ padding: "3px 8px", borderRadius: 5, background: "#FAFAFA", color: "#09090B", fontSize: 11, fontWeight: 600 }}>
                        Pause
                      </span>
                      <span className="mono" style={{ padding: "3px 8px", borderRadius: 5, border: "1px solid #3A3A42", fontSize: 11, color: "#A1A1AA" }}>
                        -5s
                      </span>
                      <span className="mono" style={{ padding: "3px 8px", borderRadius: 5, border: "1px solid #3A3A42", fontSize: 11, color: "#A1A1AA" }}>
                        +5s
                      </span>
                    </div>
                    <div style={{ display: "flex", gap: 6 }}>
                      <span style={{ padding: "3px 8px", borderRadius: 5, border: "1px solid #3A3A42", fontSize: 11, color: "#FAFAFA" }}>
                        Set in
                      </span>
                      <span
                        style={{
                          padding: "3px 8px",
                          borderRadius: 5,
                          border: setOutPressed ? "1px solid #FAFAFA" : "1px solid #3A3A42",
                          background: setOutPressed ? "#FAFAFA" : "transparent",
                          color: setOutPressed ? "#09090B" : "#FAFAFA",
                          fontSize: 11,
                          transform: `scale(${setOutPressed ? 0.93 : 1})`,
                        }}
                      >
                        Set out
                      </span>
                    </div>
                  </div>
                  <div style={{ position: "relative", height: 24, marginTop: 6 }}>
                    <div style={{ position: "absolute", left: 0, right: 0, top: 10, height: 4, background: "#222226", borderRadius: 2 }} />
                    <div
                      style={{
                        position: "absolute",
                        left: pct(trimStart),
                        width: `${((trimEnd - trimStart) / duration) * 100}%`,
                        top: 10,
                        height: 4,
                        background: "#FAFAFA",
                        borderRadius: 2,
                      }}
                    />
                    <div style={{ position: "absolute", left: pct(playhead), top: 2, bottom: 2, width: 2, background: "#FAFAFA" }} />
                    <div style={{ position: "absolute", left: pct(trimStart), top: 3, width: 12, height: 18, marginLeft: -6, background: "#FAFAFA", borderRadius: 4 }} />
                    <div style={{ position: "absolute", left: pct(trimEnd), top: 3, width: 12, height: 18, marginLeft: -6, background: "#FAFAFA", borderRadius: 4 }} />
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
                background: "rgba(9,9,11,0.85)",
                borderTop: "1px solid #242429",
              }}
            >
              <span className="mono" style={{ fontSize: 11.5, color: "#A1A1AA" }}>
                {activeTab === "audio"
                  ? "MP3 · 320 kbps · Cover art"
                  : `MP4 · H.264/AAC · ${selectedRes} · ${trimExpand > 0.2 ? `${fmt(trimStart)}–${fmt(trimEnd)}` : "Full"}`}
              </span>
              <div
                style={{
                  padding: "7px 14px",
                  borderRadius: 7,
                  background: "#FAFAFA",
                  color: "#09090B",
                  fontWeight: 600,
                  fontSize: 12.5,
                  transform: `scale(${collapsePressed ? 0.94 : 1})`,
                }}
              >
                Collapse &amp; queue
              </div>
            </div>
          </div>
        )}

        {/* Queue row */}
        {jobStage !== "none" && (
          <div
            style={{
              marginTop: 16,
              padding: "13px 14px",
              borderRadius: 10,
              border: "1px solid #242429",
              background: "#09090B",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 500 }}>Frame — KV [1080p] [00m35s-01m15s].mp4</div>
                <div className="mono" style={{ fontSize: 11.5, color: "#A1A1AA", marginTop: 3 }}>
                  {jobStage === "ready"
                    ? "Ready · 18.2 MB · Expires in 5h 59m"
                    : jobStage === "encoding"
                    ? "Encoding · ffmpeg · ±0.5s cut"
                    : `Downloading · ${Math.round(jobProgress)}% · 8.6 MB/s`}
                </div>
              </div>
              {jobStage === "ready" && (
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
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
                  <div
                    style={{
                      padding: "6px 10px",
                      borderRadius: 7,
                      border: "1px solid #3A3A42",
                      color: "#A1A1AA",
                      fontSize: 12,
                    }}
                  >
                    Copy link
                  </div>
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

      {/* Toast */}
      {toastText && (
        <div
          style={{
            position: "absolute",
            right: 16,
            bottom: 16,
            zIndex: 30,
            background: "#18181B",
            border: "1px solid #3A3A42",
            borderRadius: 9,
            padding: "8px 14px",
            fontSize: 12.5,
            color: "#FAFAFA",
            boxShadow: "0 12px 32px rgba(0,0,0,0.65)",
          }}
        >
          ✓ {toastText}
        </div>
      )}

      {/* Animated Cursor + Click Ripple */}
      {cursor && (
        <div style={{ position: "absolute", left: cursor.x, top: cursor.y, pointerEvents: "none", zIndex: 50 }}>
          {cursor.ripple !== undefined && cursor.ripple > 0 && cursor.ripple < 1 && (
            <div
              style={{
                position: "absolute",
                left: -14,
                top: -14,
                width: 28,
                height: 28,
                borderRadius: "50%",
                border: "2px solid #FAFAFA",
                transform: `scale(${0.35 + cursor.ripple * 1.45})`,
                opacity: 0.8 * (1 - cursor.ripple),
              }}
            />
          )}
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            style={{ transform: `scale(${cursor.ripple !== undefined && cursor.ripple < 0.35 ? 0.85 : 1})` }}
          >
            <path d="M4 3L11 20L14 13L21 10L4 3Z" fill="#FAFAFA" stroke="#09090B" strokeWidth="1.5" />
          </svg>
        </div>
      )}
    </div>
  );
};
