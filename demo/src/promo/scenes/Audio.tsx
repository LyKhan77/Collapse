import React from "react";
import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ChapterFrame, Chip, Cursor, Panel, Tabs, Toggle, type SceneProps } from "../kit";
import { C, ease, pop, rip, track } from "../theme";

export const Audio: React.FC<SceneProps> = ({ dur, num }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (p: number) => dur * p;
  const tabClick = at(0.06);
  const rateClick = at(0.36);
  const tagClick = at(0.5);
  const tab = ease(f, tabClick, tabClick + 14, 0, 1);
  const rate = f < at(0.28) ? 0 : f < rateClick ? 1 : 2;
  const tagOn = ease(f, tagClick, tagClick + 8, 0, 1);
  const cur = track(f, [
    [0, 600, 300], [tabClick - 4, 352, 58], [at(0.2), 352, 58], [rateClick - 4, 420, 222],
    [at(0.42), 420, 222], [tagClick - 4, 836, 400], [at(0.56), 836, 400], [at(0.7), 900, 640],
  ]);
  const rip1 = Math.max(rip(f, tabClick), rip(f, rateClick), rip(f, tagClick));
  const amp = ease(f, at(0.16), at(0.3), 0.1, 1);
  const file = pop(f, fps, at(0.58), 14);
  const cover = ease(f, at(0.6), at(0.68), 0, 1);

  return (
    <ChapterFrame num={num} label="Audio" title="Audio, your way." sub="MP3 up to 320 kbps, M4A, OPUS, FLAC, WAV — with title, artist & cover art.">
      <Panel style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <Tabs items={["Video", "Audio", "Video only", "Thumbnail"]} index={tab} />
        <div style={{ display: "flex", gap: 12 }}>
          {["MP3", "M4A", "OPUS", "FLAC", "WAV"].map((l, i) => {
            const p = pop(f, fps, at(0.12) + i * 4, 12);
            return (
              <Chip key={l} mono size={24} on={i === 0 && f > at(0.14) ? 1 : 0} style={{ opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>
                {l}
              </Chip>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center", opacity: ease(f, at(0.2), at(0.26), 0, 1) }}>
          {["128", "192", "320 kbps"].map((l, i) => (
            <Chip key={l} mono size={22} on={rate === i ? 1 : 0}>{l}</Chip>
          ))}
        </div>
        <div style={{ height: 96, display: "flex", alignItems: "center", gap: 5, padding: "0 6px", borderRadius: 14, background: C.bg, border: `1px solid ${C.border}` }}>
          {Array.from({ length: 64 }, (_, i) => {
            const h = (0.25 + 0.75 * Math.abs(Math.sin(i * 0.61 + f * 0.13) * Math.cos(i * 0.23 - f * 0.07))) * amp;
            return <div key={i} style={{ flex: 1, height: `${h * 80}%`, borderRadius: 3, background: i / 64 < f / dur ? C.text : C.borderStrong }} />;
          })}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 24, color: C.text2 }}>
          <span>Embed title, artist &amp; cover art</span>
          <Toggle on={tagOn} size={34} />
        </div>
        <div
          style={{
            display: "flex",
            gap: 20,
            alignItems: "center",
            padding: 18,
            borderRadius: 16,
            border: `1.5px solid ${C.borderStrong}`,
            background: C.bg,
            opacity: file,
            transform: `translateY(${(1 - file) * 24}px)`,
          }}
        >
          <div style={{ width: 96, height: 96, borderRadius: 10, overflow: "hidden", flex: "none", transform: `translateY(${(1 - cover) * -160}px) rotate(${(1 - cover) * -14}deg)`, opacity: cover }}>
            <Img src={staticFile("lofi_thumb.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="mono" style={{ fontSize: 26 }}>Frame — KV.mp3</div>
            <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
              {["Title ✓", "Artist ✓", "Cover ✓"].map((t, i) => {
                const p = pop(f, fps, at(0.68) + i * 5, 10);
                return (
                  <span key={t} className="mono" style={{ fontSize: 19, padding: "4px 12px", borderRadius: 8, background: C.elevated, border: `1px solid ${C.borderStrong}`, transform: `scale(${p})` }}>
                    {t}
                  </span>
                );
              })}
            </div>
          </div>
          <span className="mono" style={{ fontSize: 20, color: C.text3, opacity: ease(f, at(0.8), at(0.86), 0, 1) }}>320 kbps</span>
        </div>
      </Panel>
      <Cursor x={cur.x} y={cur.y} ripple={rip1} opacity={1 - ease(f, at(0.6), at(0.66), 0, 1)} />
    </ChapterFrame>
  );
};
