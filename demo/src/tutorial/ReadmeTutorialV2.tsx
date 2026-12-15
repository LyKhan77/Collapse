import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Series,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CollapseMark } from "../components/CollapseBrand";
import { LatticeBg } from "../components/LatticeBg";
import { Btn, Chip, CollapseWipe, Cursor, KeyCap, KineticTitle, Panel, Tabs, Toggle } from "../promo/kit";
import { C, ease, fmtClock, pop, pressed, rip, track } from "../promo/theme";
import "./fonts";
import { ProgressRail, StepFrame } from "./TutorialFrame";

const SAMPLE_URL = "https://youtu.be/KkfvLLUtfhI";
const VIDEO_DUR = 190;

export const TUTORIAL_FPS = 60;
const SEGMENTS = [
  { id: "intro" as const, sec: 2.0 },
  { id: "step1" as const, sec: 3.5 },
  { id: "step2" as const, sec: 5.0 },
  { id: "step3" as const, sec: 4.5 },
];
export const TUTORIAL_TOTAL_SEC = 15.0;
export const TUTORIAL_FRAMES = Math.round(TUTORIAL_TOTAL_SEC * TUTORIAL_FPS);

// Verify segments sum cleanly to composition length.
{
  const sum = SEGMENTS.reduce((acc, s) => acc + s.sec, 0);
  if (Math.abs(sum - TUTORIAL_TOTAL_SEC) > 1e-9) {
    throw new Error(`ReadmeTutorialV2 segments sum ${sum}s, expected ${TUTORIAL_TOTAL_SEC}s`);
  }
}

const IntroScene: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ring = ease(f, 0, 36, 0, 1);
  const drift = ease(f, 0, dur, 1, 1.035);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingTop: 40 }}>
      <div
        style={{
          position: "absolute",
          width: 1400,
          height: 1400,
          borderRadius: "50%",
          border: `1.5px solid ${C.text}`,
          transform: `scale(${0.08 + ring * 0.95})`,
          opacity: 0.35 * (1 - ring),
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
          transform: `scale(${drift})`,
        }}
      >
        <CollapseMark size={136} />
        <KineticTitle text="collapse" size={126} delay={6} align="center" />
        <KineticTitle
          text="Drop a link. Collapse the stream."
          size={44}
          weight={500}
          color={C.text2}
          delay={18}
          stagger={2}
          align="center"
        />
        <div style={{ display: "flex", gap: 14, marginTop: 14 }}>
          {["3-step walkthrough", "Self-hosted", "Zero ads"].map((label, i) => {
            const p = pop(f, fps, dur * 0.28 + i * 5, 13);
            return (
              <div
                key={label}
                className="mono"
                style={{
                  padding: "10px 20px",
                  borderRadius: 999,
                  border: `1.5px solid ${C.borderStrong}`,
                  background: "rgba(17,17,19,0.92)",
                  fontSize: 22,
                  color: i === 0 ? C.text : C.text2,
                  opacity: p,
                  transform: `translateY(${(1 - p) * 18}px)`,
                }}
              >
                {label}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Step1Paste: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (p: number) => dur * p;

  const pasteClick = at(0.14);
  const inspectClick = at(0.42);
  const typed = Math.floor(ease(f, at(0.17), at(0.35), 0, SAMPLE_URL.length));
  const loading = f >= inspectClick + 3 && f < at(0.56);
  const cardIn = pop(f, fps, at(0.56), 14);
  const focused = f >= pasteClick && f < inspectClick;

  // Fixed bar geometry (width 920, right padding 12): Inspect width 170 (center x=823), Paste width 124 (center x=664), bar y=46.
  const cur = track(f, [
    [0, 740, 320],
    [at(0.12), 664, 46],
    [at(0.22), 664, 46],
    [at(0.39), 823, 46],
    [at(0.58), 823, 46],
    [at(0.84), 870, 360],
  ]);

  const specs = ["1920×1080", "H.264 / AAC", "1080p", "03:10"];
  const sites = ["YouTube", "TikTok", "Instagram", "X", "+ any yt-dlp URL"];

  return (
    <StepFrame step={1} title="Paste a link." proof="YouTube, TikTok, X — inspect any yt-dlp URL.">
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div
          style={{
            height: 92,
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "0 12px 0 24px",
            background: C.bg,
            border: `2px solid ${focused ? C.text : C.borderStrong}`,
            boxShadow: focused ? "0 0 0 6px rgba(250,250,250,0.08)" : "none",
            borderRadius: 18,
          }}
        >
          <div
            className="mono"
            style={{
              flex: 1,
              fontSize: 27,
              color: typed ? C.text : C.text3,
              whiteSpace: "nowrap",
              overflow: "hidden",
            }}
          >
            {typed ? SAMPLE_URL.slice(0, typed) : "Paste a YouTube, TikTok or X link"}
          </div>
          <Btn ghost down={pressed(f, pasteClick)} size={23} style={{ width: 124, flex: "none" }}>
            {typed ? "×" : "Paste"}
          </Btn>
          <Btn down={pressed(f, inspectClick)} size={23} style={{ width: 170, flex: "none" }}>
            {loading ? "Inspecting…" : "Inspect"}
          </Btn>
        </div>

        <div style={{ height: 224, position: "relative" }}>
          {loading && (
            <Panel style={{ display: "flex", gap: 22, padding: 22, height: 224, alignItems: "center" }}>
              <div
                style={{
                  width: 296,
                  height: 166,
                  borderRadius: 12,
                  background: `linear-gradient(90deg, #1a1a1f ${((f * 3) % 100) - 30}%, #27272e ${(f * 3) % 100}%, #1a1a1f ${((f * 3) % 100) + 30}%)`,
                }}
              />
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
                {[82, 48, 62].map((w) => (
                  <div key={w} style={{ height: 22, width: `${w}%`, borderRadius: 8, background: "#222228" }} />
                ))}
              </div>
            </Panel>
          )}
          {f >= at(0.56) && (
            <Panel
              style={{
                display: "flex",
                gap: 22,
                padding: 22,
                height: 224,
                alignItems: "center",
                opacity: cardIn,
                transform: `translateY(${(1 - cardIn) * 24}px)`,
              }}
            >
              <div
                style={{
                  width: 296,
                  height: 166,
                  borderRadius: 12,
                  overflow: "hidden",
                  flex: "none",
                  position: "relative",
                }}
              >
                <Img src={staticFile("lofi_thumb.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <span
                  className="mono"
                  style={{
                    position: "absolute",
                    right: 10,
                    bottom: 10,
                    padding: "3px 9px",
                    borderRadius: 6,
                    background: "rgba(9,9,11,0.85)",
                    fontSize: 18,
                    color: C.text,
                  }}
                >
                  03:10
                </span>
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
                  Frame — KV | Free Background Music
                </div>
                <div style={{ fontSize: 21, color: C.text2, marginTop: 6 }}>Audio Library Plus · YouTube</div>
                <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
                  {specs.map((spec, i) => {
                    const p = pop(f, fps, at(0.62) + i * 4, 12);
                    return (
                      <Chip key={spec} mono size={18} style={{ opacity: p, transform: `scale(${0.75 + 0.25 * p})` }}>
                        {spec}
                      </Chip>
                    );
                  })}
                </div>
              </div>
            </Panel>
          )}
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {sites.map((site, i) => {
            const p = pop(f, fps, at(0.58) + i * 3, 12);
            return (
              <Chip
                key={site}
                size={20}
                on={i === 0 ? 1 : 0}
                style={{ opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}
              >
                {site}
              </Chip>
            );
          })}
        </div>
      </div>

      <Cursor
        x={cur.x}
        y={cur.y}
        ripple={Math.max(rip(f, pasteClick), rip(f, inspectClick))}
        opacity={ease(f, at(0.04), at(0.09), 0, 1) * (1 - ease(f, at(0.82), at(0.9), 0, 1))}
      />
    </StepFrame>
  );
};

// Trim track geometry inside Step 2 Panel (padding 22, inner width 876).
const TRIM_X = 22;
const TRIM_W = 876;
const trimPx = (sec: number) => TRIM_X + (sec / VIDEO_DUR) * TRIM_W;

// Exact TrimPlayer.tsx control buttons with fixed widths so cursor clicks dead-center.
const TRIM_BTNS: Array<{ label: string; w: number }> = [
  { label: "Pause", w: 104 },
  { label: "-5s", w: 68 },
  { label: "+5s", w: 68 },
  { label: "Set in", w: 112 },
  { label: "Set out", w: 122 },
  { label: "Loop", w: 96 },
];
const trimBtnCenterX = (idx: number) =>
  TRIM_X + TRIM_BTNS.slice(0, idx).reduce((sum, b) => sum + b.w + 10, 0) + TRIM_BTNS[idx].w / 2;

const Step2FormatTrim: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (p: number) => dur * p;

  const fmtClick = at(0.08);
  const trimClick = at(0.2);
  const inDragStart = at(0.28);
  const inDragEnd = at(0.41);
  const setInAt = at(0.46);
  const outDragStart = at(0.54);
  const outDragEnd = at(0.66);
  const setOutAt = at(0.71);
  const loopAt = at(0.82);

  const mp4Selected = f >= fmtClick ? 1 : 0;
  const trimOn = ease(f, trimClick, trimClick + 10, 0, 1);
  const trimReveal = pop(f, fps, trimClick, 16);

  const tIn = ease(f, inDragStart, inDragEnd, 0, 35);
  const tOut = ease(f, outDragStart, outDragEnd, VIDEO_DUR, 75);
  const looping = f >= loopAt;

  // Synced playhead moves across the preview and loops cleanly inside [tIn, tOut] once Loop is active.
  const playOffset = Math.max(0, (f - trimClick) / fps) * 6;
  const playhead = looping
    ? tIn + ((((f - loopAt) / fps) * 8) % Math.max(2, tOut - tIn))
    : Math.min(tOut, tIn + (playOffset % 18));

  // Panel inner row Y coordinates (panel top = 0, padding = 22):
  // Tabs: 22..74 | Format chips: 86..138 (y=112) | Audio note: 146..176 | Trim switch: 188..244 (y=216)
  // TrimPlayer box: 256..584 -> video: 256..430, scrub: 442..498 (y=470), controls: 510..562 (y=536)
  // Spec footer: 596..644
  const cur = track(f, [
    [0, 520, 260],
    [at(0.06), 182, 112],
    [at(0.14), 182, 112],
    [at(0.19), 864, 216],
    [at(0.24), 864, 216],
    [inDragStart, trimPx(0), 470],
    [inDragEnd, trimPx(35), 470],
    [at(0.45), trimBtnCenterX(3), 536],
    [at(0.51), trimBtnCenterX(3), 536],
    [outDragStart, trimPx(VIDEO_DUR), 470],
    [outDragEnd, trimPx(75), 470],
    [at(0.70), trimBtnCenterX(4), 536],
    [at(0.76), trimBtnCenterX(4), 536],
    [at(0.81), trimBtnCenterX(5), 536],
    [at(0.88), trimBtnCenterX(5), 536],
    [at(0.95), 880, 620],
  ]);

  const ripple = Math.max(
    rip(f, fmtClick),
    rip(f, trimClick),
    rip(f, setInAt),
    rip(f, setOutAt),
    rip(f, loopAt),
  );

  const btnActive = [
    false,
    false,
    false,
    pressed(f, setInAt, 12),
    pressed(f, setOutAt, 12),
    looping,
  ];

  const clipSpec =
    f >= trimClick ? `${fmtClock(tIn)}–${fmtClock(tOut)}` : "Full";

  return (
    <StepFrame
      step={2}
      title="Pick format & trim."
      proof="MP4 Universal, MP3/FLAC & ±0.5s synced trim."
    >
      <Panel style={{ padding: 22, height: 668 }}>
        {/* Row 1: Output tabs */}
        <Tabs items={["Video", "Audio", "Video only", "Thumbnail"]} index={0} size={20} />

        {/* Row 2: Video containers + Resolution */}
        <div style={{ marginTop: 12, height: 52, display: "flex", alignItems: "center", gap: 10 }}>
          <Chip size={20} on={mp4Selected} style={{ width: 320, justifyContent: "center" }}>
            MP4 Universal
            <span
              style={{
                fontSize: 15,
                border: `1px solid ${C.borderStrong}`,
                borderRadius: 6,
                padding: "1px 8px",
                color: C.text2,
              }}
            >
              Compatible
            </span>
          </Chip>
          <Chip size={20}>MP4 Original</Chip>
          <Chip size={20}>MKV</Chip>
          <Chip size={20}>WebM</Chip>
          <Chip mono size={20} on={1} style={{ marginLeft: "auto" }}>
            1080p
          </Chip>
        </div>

        {/* Row 2b: Audio tab formats reference */}
        <div
          className="mono"
          style={{
            marginTop: 8,
            height: 30,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 16,
            color: C.text3,
            padding: "0 4px",
          }}
        >
          <span>Audio tab: MP3 (320 kbps) · M4A · OPUS · FLAC · WAV + cover art</span>
          <span>Up to 2160p 4K</span>
        </div>

        {/* Row 3: Trim clip switch */}
        <div
          style={{
            marginTop: 12,
            height: 56,
            padding: "0 16px",
            borderRadius: 14,
            border: `1.5px solid ${f >= trimClick ? C.borderStrong : C.border}`,
            background: C.bg,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ fontSize: 21, fontWeight: 600, color: C.text }}>Trim clip</span>
            <span className="mono" style={{ fontSize: 18, color: C.text2 }}>
              {f >= trimClick
                ? `${fmtClock(tIn)} – ${fmtClock(tOut)} · ${fmtClock(tOut - tIn)}`
                : "Full · 03:10"}
            </span>
          </div>
          <Toggle on={trimOn} size={30} />
        </div>

        {/* Row 4: Synced TrimPlayer */}
        <div
          style={{
            marginTop: 12,
            height: 326,
            opacity: f >= trimClick ? trimReveal : 0.25,
            transform: f >= trimClick ? `translateY(${(1 - trimReveal) * 14}px)` : "none",
          }}
        >
          <div
            style={{
              height: 174,
              borderRadius: 14,
              overflow: "hidden",
              position: "relative",
              background: C.bg,
              border: `1px solid ${C.borderStrong}`,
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
                left: 14,
                top: 12,
                fontSize: 18,
                padding: "4px 11px",
                borderRadius: 8,
                background: "rgba(9,9,11,0.82)",
                color: C.text,
              }}
            >
              ▶ {fmtClock(playhead, true)} / {fmtClock(VIDEO_DUR)}
            </div>
            {looping && (
              <div
                className="mono"
                style={{
                  position: "absolute",
                  right: 14,
                  top: 12,
                  fontSize: 17,
                  padding: "4px 11px",
                  borderRadius: 8,
                  background: C.text,
                  color: C.bg,
                  fontWeight: 700,
                }}
              >
                ↻ LOOP
              </div>
            )}
          </div>

          {/* Scrubber track */}
          <div style={{ marginTop: 12, height: 56, position: "relative" }}>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 8,
                height: 40,
                borderRadius: 8,
                overflow: "hidden",
                display: "flex",
                opacity: 0.35,
              }}
            >
              {Array.from({ length: 8 }, (_, i) => (
                <Img
                  key={i}
                  src={staticFile("lofi_thumb.jpg")}
                  style={{ flex: 1, height: "100%", objectFit: "cover", filter: `brightness(${0.6 + (i % 3) * 0.2})` }}
                />
              ))}
            </div>
            {/* Selected range */}
            <div
              style={{
                position: "absolute",
                left: trimPx(tIn) - TRIM_X,
                width: Math.max(8, trimPx(tOut) - trimPx(tIn)),
                top: 8,
                height: 40,
                border: `2.5px solid ${C.text}`,
                borderRadius: 8,
                background: "rgba(250,250,250,0.12)",
              }}
            />
            {/* Playhead */}
            <div
              style={{
                position: "absolute",
                left: trimPx(playhead) - TRIM_X - 1.5,
                top: 2,
                width: 3,
                height: 52,
                background: C.text,
                boxShadow: "0 0 10px rgba(250,250,250,0.75)",
              }}
            />
            {/* Dual handles */}
            {[tIn, tOut].map((t, i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: trimPx(t) - TRIM_X - 10,
                  top: 8,
                  width: 20,
                  height: 40,
                  borderRadius: 6,
                  background: C.text,
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <div style={{ width: 3, height: 18, borderRadius: 2, background: C.bg }} />
              </div>
            ))}
          </div>

          {/* Exact TrimPlayer controls row */}
          <div style={{ marginTop: 12, height: 52, display: "flex", alignItems: "center", gap: 10 }}>
            {TRIM_BTNS.map((b, i) => {
              const active = btnActive[i];
              return (
                <div
                  key={b.label}
                  className={i === 1 || i === 2 ? "mono" : undefined}
                  style={{
                    width: b.w,
                    height: 50,
                    borderRadius: 11,
                    display: "grid",
                    placeItems: "center",
                    fontSize: 19,
                    fontWeight: active ? 700 : 500,
                    border: `1.5px solid ${active ? C.text : C.borderStrong}`,
                    background: active ? C.text : C.bg,
                    color: active ? C.bg : C.text,
                    flex: "none",
                  }}
                >
                  {b.label}
                </div>
              );
            })}
            <div className="mono" style={{ marginLeft: "auto", fontSize: 18, color: C.text2, whiteSpace: "nowrap" }}>
              Clip <span style={{ color: C.text, fontWeight: 600 }}>{fmtClock(tOut - tIn)}</span>
            </div>
          </div>
        </div>

        {/* Row 5: Composer spec summary bar */}
        <div
          style={{
            marginTop: 12,
            height: 48,
            padding: "0 14px",
            borderRadius: 12,
            background: C.bg,
            border: `1px solid ${C.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span className="mono" style={{ fontSize: 19, color: C.text }}>
            MP4 · H.264/AAC · 1080p · {clipSpec}
          </span>
          <span
            className="mono"
            style={{
              fontSize: 16,
              color: C.text2,
              padding: "3px 10px",
              borderRadius: 6,
              border: `1px solid ${C.borderStrong}`,
            }}
          >
            ±0.5s cut precision
          </span>
        </div>
      </Panel>

      {/* Keyboard shortcut keycaps matching TrimPlayer I / O shortcuts */}
      <KeyCap k="I" at={setInAt} style={{ left: trimBtnCenterX(3) - 37, top: 344 }} />
      <KeyCap k="O" at={setOutAt} style={{ left: trimBtnCenterX(4) - 37, top: 344 }} />

      <Cursor
        x={cur.x}
        y={cur.y}
        ripple={ripple}
        opacity={ease(f, at(0.02), at(0.05), 0, 1) * (1 - ease(f, at(0.9), at(0.95), 0, 1))}
      />
    </StepFrame>
  );
};

const TouchTap: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame();
  const r = rip(f, at - 4, 24);
  if (r <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x - 26,
        top: y - 26,
        width: 52,
        height: 52,
        borderRadius: "50%",
        background: "rgba(250,250,250,0.34)",
        border: `2px solid ${C.text}`,
        transform: `scale(${r < 0.25 ? 0.6 + r * 1.6 : 1 + (r - 0.25) * 0.6})`,
        opacity: r < 0.25 ? 1 : 1 - (r - 0.25) / 0.75,
        zIndex: 30,
      }}
    />
  );
};

const Step3CollapseDownload: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (p: number) => dur * p;

  const queueClick = at(0.1);
  const jobEnter = at(0.14);
  const encAt = at(0.4);
  const readyAt = at(0.52);
  const phoneTapAt = at(0.64);
  const savedAt = at(0.83);

  const jobIn = pop(f, fps, jobEnter, 14);
  const readyPop = pop(f, fps, readyAt, 11);
  const phoneDlProg = ease(f, phoneTapAt + 4, savedAt - 3, 0, 100);
  const savedPop = pop(f, fps, savedAt, 12);

  const jobStatus: "idle" | "downloading" | "encoding" | "ready" =
    f < jobEnter ? "idle" : f < encAt ? "downloading" : f < readyAt ? "encoding" : "ready";
  const jobPct =
    jobStatus === "downloading"
      ? ease(f, jobEnter, encAt, 0, 84)
      : jobStatus === "encoding"
        ? ease(f, encAt, readyAt, 84, 100)
        : jobStatus === "ready"
          ? 100
          : 0;

  // Desktop CTA "Collapse & queue" sits inside left panel (width 536, padding 20) -> center x=402, y=54.
  const cur = track(f, [
    [0, 320, 260],
    [at(0.08), 402, 54],
    [at(0.24), 402, 54],
    [at(0.46), 470, 360],
  ]);

  const wave = (i: number) => ((f / fps) * 1.5 + i / 3) % 1;

  return (
    <StepFrame
      step={3}
      title="Collapse & download."
      proof="Live SSE queue, 1/6/24h TTL & LAN phone save."
    >
      <div style={{ width: 920, height: 600, display: "flex", alignItems: "center", position: "relative" }}>
        {/* Left: Desktop Queue & recent */}
        <Panel
          style={{
            width: 536,
            height: 540,
            padding: 20,
            display: "flex",
            flexDirection: "column",
            gap: 16,
            flex: "none",
          }}
        >
          {/* Composer footer action */}
          <div
            style={{
              height: 68,
              padding: "0 10px 0 16px",
              borderRadius: 14,
              background: C.bg,
              border: `1px solid ${C.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <span className="mono" style={{ fontSize: 16, color: C.text2, whiteSpace: "nowrap" }}>
              MP4 · 1080p · 00:35–01:15
            </span>
            <Btn size={20} down={pressed(f, queueClick)} style={{ width: 206, flex: "none" }}>
              Collapse &amp; queue
            </Btn>
          </div>

          {/* Queue header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "2px 4px" }}>
            <span style={{ fontSize: 22, fontWeight: 600, color: C.text }}>Queue &amp; recent</span>
            <span className="mono" style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 16, color: C.text2 }}>
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: "50%",
                  background: C.text,
                  opacity: 0.4 + 0.6 * Math.abs(Math.sin(f / 8)),
                }}
              />
              Auto-cleans in 6h
            </span>
          </div>

          {/* Active job item */}
          <div
            style={{
              padding: "18px 18px",
              borderRadius: 16,
              background: C.bg,
              border: `1.5px solid ${jobStatus === "ready" ? C.text : C.borderStrong}`,
              opacity: jobStatus === "idle" ? 0 : jobIn,
              transform: `translateY(${(1 - jobIn) * -18}px)`,
            }}
          >
            <div style={{ fontSize: 21, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              Frame — KV | Free Background Music
            </div>
            <div className="mono" style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap", fontSize: 15, color: C.text2 }}>
              <span style={{ padding: "2px 8px", borderRadius: 6, background: C.elevated, color: C.text }}>MP4 UNIVERSAL</span>
              <span style={{ padding: "2px 8px", borderRadius: 6, background: C.elevated, color: C.text }}>1080p</span>
              <span style={{ padding: "2px 8px", borderRadius: 6, background: C.elevated, color: C.text }}>00:35–01:15</span>
            </div>

            <div className="mono" style={{ marginTop: 14, fontSize: 17, color: jobStatus === "ready" ? C.text : C.text2 }}>
              {jobStatus === "downloading" && `${Math.round(jobPct)}% · 11.4 MB/s · ETA 2s`}
              {jobStatus === "encoding" && "Encoding · ffmpeg"}
              {jobStatus === "ready" && "18.2 MB · Expires in 5h 59m"}
            </div>

            {jobStatus !== "ready" ? (
              <div style={{ height: 7, marginTop: 12, borderRadius: 4, background: "#222226", overflow: "hidden" }}>
                <div style={{ width: `${jobPct}%`, height: "100%", background: C.text }} />
              </div>
            ) : (
              <div
                style={{
                  marginTop: 14,
                  display: "flex",
                  gap: 10,
                  transform: `scale(${readyPop})`,
                  transformOrigin: "left center",
                }}
              >
                <Btn size={18} style={{ height: 42, padding: "0 18px" }}>
                  Download
                </Btn>
                <Btn ghost size={18} style={{ height: 42, padding: "0 16px" }}>
                  Copy link
                </Btn>
              </div>
            )}
          </div>

          {/* Bottom local server card */}
          <div
            className="mono"
            style={{
              marginTop: "auto",
              padding: "14px 16px",
              borderRadius: 14,
              background: C.surface,
              border: `1px solid ${C.border}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: 16,
              color: C.text2,
            }}
          >
            <div>
              <div style={{ color: C.text, fontWeight: 600 }}>http://192.168.1.42:8080</div>
              <div style={{ marginTop: 3, fontSize: 14, color: C.text3 }}>SSE live · HTTP Range · TTL 1 / 6 / 24h</div>
            </div>
            <span style={{ padding: "4px 10px", borderRadius: 999, border: `1px solid ${C.borderStrong}`, color: C.text }}>
              LAN
            </span>
          </div>
        </Panel>

        {/* Middle: Animated LAN signal waves */}
        <svg width="82" height="180" viewBox="0 0 82 180" style={{ flex: "none" }}>
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx="0"
              cy="90"
              r={16 + wave(i) * 66}
              fill="none"
              stroke={C.text}
              strokeWidth="2.5"
              opacity={(jobStatus === "ready" ? 0.85 : 0.35) * (1 - wave(i))}
            />
          ))}
        </svg>

        {/* Right: Phone over LAN */}
        <div
          style={{
            width: 302,
            height: 580,
            borderRadius: 46,
            border: `3px solid ${C.borderStrong}`,
            background: "#050506",
            padding: 12,
            boxShadow: "0 40px 100px rgba(0,0,0,0.85)",
            flex: "none",
            position: "relative",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: 36,
              background: C.bg,
              overflow: "hidden",
              position: "relative",
              padding: "14px 16px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div className="mono" style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: C.text2 }}>
              <span>9:41</span>
              <span>Wi-Fi</span>
            </div>
            <div
              className="mono"
              style={{
                marginTop: 10,
                padding: "8px 10px",
                borderRadius: 10,
                background: C.surface,
                border: `1px solid ${C.border}`,
                fontSize: 14,
                color: C.text2,
                textAlign: "center",
              }}
            >
              192.168.1.42:8080
            </div>

            <div style={{ marginTop: 18, fontSize: 18, fontWeight: 600 }}>Queue &amp; recent</div>

            <div
              style={{
                marginTop: 12,
                padding: 14,
                borderRadius: 14,
                border: `1px solid ${jobStatus === "ready" ? C.borderStrong : C.border}`,
                background: C.surface,
              }}
            >
              <div style={{ fontSize: 17, fontWeight: 600, lineHeight: 1.25 }}>Frame — KV [1080p].mp4</div>
              <div className="mono" style={{ fontSize: 13, color: C.text2, marginTop: 6, whiteSpace: "nowrap" }}>
                {jobStatus === "ready"
                  ? "Ready · 18.2 MB · 6h TTL"
                  : jobStatus === "encoding"
                    ? "Encoding · ffmpeg"
                    : jobStatus === "downloading"
                      ? `Downloading · ${Math.round(jobPct)}%`
                      : "Waiting for job…"}
              </div>

              {jobStatus === "ready" ? (
                <>
                  <div
                    style={{
                      marginTop: 14,
                      height: 46,
                      borderRadius: 11,
                      background: C.text,
                      color: C.bg,
                      display: "grid",
                      placeItems: "center",
                      fontSize: 18,
                      fontWeight: 700,
                      transform: `scale(${pressed(f, phoneTapAt) ? 0.94 : 1})`,
                    }}
                  >
                    Download
                  </div>
                  {f >= phoneTapAt && (
                    <div style={{ marginTop: 12 }}>
                      <div style={{ height: 6, borderRadius: 3, background: "#222226", overflow: "hidden" }}>
                        <div style={{ width: `${phoneDlProg}%`, height: "100%", background: C.text }} />
                      </div>
                      <div className="mono" style={{ fontSize: 13.5, color: C.text2, marginTop: 6 }}>
                        {(phoneDlProg * 0.182).toFixed(1)} / 18.2 MB
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div style={{ marginTop: 14, height: 6, borderRadius: 3, background: "#222226", overflow: "hidden" }}>
                  <div style={{ width: `${jobPct}%`, height: "100%", background: C.text2 }} />
                </div>
              )}
            </div>

            <div
              style={{
                marginTop: 16,
                padding: "12px 14px",
                borderRadius: 12,
                background: C.elevated,
                border: `1.5px solid ${C.text}`,
                fontSize: 17,
                fontWeight: 600,
                opacity: savedPop,
                transform: `translateY(${(1 - savedPop) * 16}px)`,
              }}
            >
              ✓ Saved to Files
            </div>

            <TouchTap x={139} y={227} at={phoneTapAt} />
          </div>
        </div>
      </div>

      <Cursor
        x={cur.x}
        y={cur.y}
        ripple={rip(f, queueClick)}
        opacity={ease(f, at(0.02), at(0.06), 0, 1) * (1 - ease(f, at(0.44), at(0.5), 0, 1))}
      />
    </StepFrame>
  );
};

export const ReadmeTutorialV2: React.FC = () => {
  const { fps } = useVideoConfig();

  // Compute cumulative frame boundaries so all sequences sum exactly to TUTORIAL_FRAMES.
  let acc = 0;
  const timed = SEGMENTS.map((seg) => {
    const from = Math.round(acc * fps);
    acc += seg.sec;
    const dur = Math.round(acc * fps) - from;
    return { ...seg, from, dur };
  });

  const stepBounds: [number, number, number] = [timed[1].from, timed[2].from, timed[3].from];

  return (
    <AbsoluteFill style={{ background: C.bg, color: C.text, fontFamily: "var(--sans)", overflow: "hidden" }}>
      <LatticeBg />
      <ProgressRail totalFrames={TUTORIAL_FRAMES} stepBounds={stepBounds} />
      <Series>
        {timed.map((seg) => (
          <Series.Sequence key={seg.id} durationInFrames={seg.dur}>
            {/* Both enter and exit wipe through the center line so frame 0 and final frame loop seamlessly. */}
            <CollapseWipe dur={seg.id === "step3" ? seg.dur - 2 : seg.dur} enter exit>
              {seg.id === "intro" && <IntroScene dur={seg.dur} />}
              {seg.id === "step1" && <Step1Paste dur={seg.dur} />}
              {seg.id === "step2" && <Step2FormatTrim dur={seg.dur} />}
              {seg.id === "step3" && <Step3CollapseDownload dur={seg.dur} />}
            </CollapseWipe>
          </Series.Sequence>
        ))}
      </Series>
    </AbsoluteFill>
  );
};
