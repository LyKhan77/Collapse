import React from "react";
import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Btn, ChapterFrame, Chip, Cursor, Panel, type SceneProps } from "../kit";
import { C, ease, pop, pressed, rip, track } from "../theme";

const URL = "https://youtu.be/KkfvLLUtfhI";

export const Paste: React.FC<SceneProps> = ({ dur, num }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (p: number) => dur * p;
  const fly = ease(f, at(0.1), at(0.2), 0, 1);
  const typed = Math.floor(ease(f, at(0.18), at(0.34), 0, URL.length));
  const clickAt = at(0.38);
  const loading = f >= clickAt + 4 && f < at(0.5);
  const card = pop(f, fps, at(0.5), 15);
  const cur = track(f, [[0, 640, 420], [at(0.2), 640, 420], [at(0.36), 826, 56], [at(0.6), 826, 56], [at(0.75), 900, 470]]);
  const meta = ["1920×1080", "60 fps", "H.264 / AAC", "03:10"];
  const sources = ["YouTube", "TikTok", "Instagram", "X", "+ any yt-dlp site"];

  return (
    <ChapterFrame num={num} label="Paste" title="Paste any link." sub="YouTube, TikTok, Instagram, X — anything yt-dlp supports.">
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div
          style={{
            height: 96,
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "0 12px 0 28px",
            background: C.bg,
            border: `2px solid ${f > at(0.12) && f < clickAt ? C.text : C.borderStrong}`,
            boxShadow: f > at(0.12) && f < clickAt ? "0 0 0 6px rgba(250,250,250,0.08)" : "none",
            borderRadius: 20,
          }}
        >
          <div className="mono" style={{ flex: 1, fontSize: 30, color: typed ? C.text : C.text3, whiteSpace: "nowrap", overflow: "hidden" }}>
            {typed ? URL.slice(0, typed) : "Paste a YouTube, TikTok or X link"}
          </div>
          <Btn down={pressed(f, clickAt)} size={26} style={{ width: 176 }}>
            {loading ? "Inspecting…" : "Inspect"}
          </Btn>
        </div>

        <div style={{ height: 230, position: "relative" }}>
          {loading && (
            <Panel style={{ display: "flex", gap: 24, padding: 24 }}>
              <div style={{ width: 300, height: 169, borderRadius: 12, background: `linear-gradient(90deg, #1b1b20 ${(f * 3) % 100 - 30}%, #26262c ${(f * 3) % 100}%, #1b1b20 ${(f * 3) % 100 + 30}%)` }} />
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16, justifyContent: "center" }}>
                {[82, 46, 60].map((w) => (
                  <div key={w} style={{ height: 22, width: `${w}%`, borderRadius: 8, background: "#222228" }} />
                ))}
              </div>
            </Panel>
          )}
          {f >= at(0.5) && (
            <Panel style={{ display: "flex", gap: 24, padding: 24, alignItems: "center", opacity: card, transform: `translateY(${(1 - card) * 30}px)` }}>
              <div style={{ width: 300, height: 169, borderRadius: 12, overflow: "hidden", flex: "none", position: "relative", transform: `translateX(${(1 - card) * -40}px)` }}>
                <Img src={staticFile("lofi_thumb.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.2 }}>Frame — KV | Free Background Music</div>
                <div style={{ fontSize: 22, color: C.text2, marginTop: 6 }}>Audio Library Plus · YouTube</div>
                <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
                  {meta.map((m, i) => {
                    const p = pop(f, fps, at(0.58) + i * 5, 12);
                    return (
                      <Chip key={m} mono size={19} style={{ opacity: p, transform: `scale(${0.7 + 0.3 * p})` }}>
                        {m}
                      </Chip>
                    );
                  })}
                </div>
              </div>
            </Panel>
          )}
        </div>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {sources.map((s, i) => {
            const p = pop(f, fps, at(0.72) + i * 4, 12);
            return (
              <Chip key={s} size={22} on={i === 0 ? 1 : 0} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
                {s}
              </Chip>
            );
          })}
        </div>
      </div>

      {f > at(0.08) && f < at(0.24) && (
        <div
          className="mono"
          style={{
            position: "absolute",
            left: 560 - 520 * fly,
            top: 380 - 350 * fly,
            opacity: 1 - ease(f, at(0.19), at(0.22), 0, 1),
            transform: `scale(${1 - 0.25 * fly})`,
            padding: "14px 20px",
            borderRadius: 12,
            background: C.elevated,
            border: `1.5px solid ${C.text}`,
            fontSize: 24,
            boxShadow: "0 20px 50px rgba(0,0,0,0.7)",
            zIndex: 30,
          }}
        >
          📋 youtu.be/KkfvLLUtfhI
        </div>
      )}
      <Cursor x={cur.x} y={cur.y} ripple={rip(f, clickAt)} opacity={ease(f, at(0.18), at(0.22), 0, 1)} />
    </ChapterFrame>
  );
};
