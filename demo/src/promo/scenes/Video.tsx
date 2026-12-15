import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ChapterFrame, Chip, Cursor, Panel, Tabs, type SceneProps } from "../kit";
import { C, ease, pop, rip, track } from "../theme";

const Glyph: React.FC<{ kind: "phone" | "android" | "chat" | "editor" }> = ({ kind }) => (
  <svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke={C.text} strokeWidth="1.5" strokeLinejoin="round">
    {kind === "phone" && (<><rect x="6.5" y="2.5" width="11" height="19" rx="2.5" /><path d="M10.5 5h3" /></>)}
    {kind === "android" && (<><rect x="6" y="2.5" width="12" height="19" rx="1.5" /><circle cx="12" cy="18.5" r="0.8" fill={C.text} /></>)}
    {kind === "chat" && (<><path d="M4 18.5l1.3-3.6A8 8 0 1 1 8.6 18z" /><path d="M9 11.5h6M9 9h4" /></>)}
    {kind === "editor" && (<><rect x="2.5" y="5" width="19" height="14" rx="1.5" /><path d="M2.5 15h19M7 15v4M12 15v4M17 15v4" /></>)}
  </svg>
);

export const Video: React.FC<SceneProps> = ({ dur, num }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (p: number) => dur * p;
  const clickAt = at(0.14);
  const sel = pop(f, fps, clickAt, 12);
  const cur = track(f, [[0, 520, 360], [at(0.12), 160, 140], [at(0.3), 160, 140], [at(0.45), 720, 640]]);
  const resIdx = Math.round(ease(f, at(0.66), at(0.84), 0, 5));
  const devices: [React.ComponentProps<typeof Glyph>["kind"], string][] = [["phone", "iPhone"], ["android", "Android"], ["chat", "WhatsApp"], ["editor", "Editors"]];

  return (
    <ChapterFrame num={num} label="Video" title="Plays everywhere." sub="MP4 Universal: H.264 + AAC for iPhone, Android, WhatsApp and editors. Up to 4K.">
      <Panel style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <Tabs items={["Video", "Audio", "Video only", "Thumbnail"]} index={0} />
        <div style={{ display: "flex", gap: 12 }}>
          <Chip size={24} on={f >= clickAt ? 1 : 0} style={{ transform: `scale(${f >= clickAt ? 0.94 + 0.06 * sel : 1})` }}>
            MP4 Universal
            <span style={{ fontSize: 16, border: `1px solid ${C.borderStrong}`, borderRadius: 6, padding: "1px 8px", color: C.text2 }}>Compatible</span>
          </Chip>
          {["MP4 Original", "MKV", "WebM"].map((l) => (
            <Chip key={l} size={24}>{l}</Chip>
          ))}
        </div>
        <div className="mono" style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 32 }}>
          {["H.264", "+", "AAC", "+", "faststart"].map((t, i) => {
            const p = pop(f, fps, at(0.24) + i * 4, 12);
            const op = t === "+";
            return (
              <div
                key={i}
                style={{
                  padding: op ? 0 : "12px 22px",
                  borderRadius: 12,
                  border: op ? "none" : `1.5px solid ${C.borderStrong}`,
                  background: op ? "transparent" : C.bg,
                  color: op ? C.text3 : C.text,
                  opacity: p,
                  transform: `translateY(${(1 - p) * 20}px)`,
                }}
              >
                {t}
              </div>
            );
          })}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
          {devices.map(([k, l], i) => {
            const p = pop(f, fps, at(0.4) + i * 6, 12);
            const ok = pop(f, fps, at(0.44) + i * 6, 9);
            return (
              <div
                key={l}
                style={{
                  height: 150,
                  borderRadius: 16,
                  border: `1.5px solid ${C.border}`,
                  background: C.bg,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 12,
                  position: "relative",
                  opacity: p,
                  transform: `scale(${0.85 + 0.15 * p})`,
                }}
              >
                <Glyph kind={k} />
                <span style={{ fontSize: 22, color: C.text2 }}>{l}</span>
                <div style={{ position: "absolute", top: 12, right: 12, width: 30, height: 30, borderRadius: "50%", background: C.text, color: C.bg, display: "grid", placeItems: "center", fontSize: 18, fontWeight: 700, transform: `scale(${ok})` }}>
                  ✓
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center", opacity: ease(f, at(0.6), at(0.66), 0, 1) }}>
          {["360p", "480p", "720p", "1080p", "1440p", "2160p"].map((r, i) => (
            <Chip key={r} mono size={21} on={i <= resIdx ? (i === resIdx ? 1 : 0.4) : 0} style={{ color: i <= resIdx ? C.text : C.text3 }}>
              {r}
            </Chip>
          ))}
          <span
            className="mono"
            style={{ marginLeft: 6, fontSize: 24, fontWeight: 700, background: C.text, color: C.bg, borderRadius: 8, padding: "6px 12px", transform: `scale(${pop(f, fps, at(0.85), 9)})` }}
          >
            4K
          </span>
        </div>
      </Panel>
      <Cursor x={cur.x} y={cur.y} ripple={rip(f, clickAt)} opacity={1 - ease(f, at(0.42), at(0.46), 0, 1)} />
    </ChapterFrame>
  );
};
