import React from "react";
import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Btn, ChapterFrame, Chip, Cursor, Panel, Tabs, type SceneProps } from "../kit";
import { C, ease, pop, pressed, rip, track } from "../theme";

const FMT: [string, string][] = [["JPG", "182 KB"], ["PNG", "1.1 MB"], ["WebP", "96 KB"]];

export const Thumb: React.FC<SceneProps> = ({ dur, num }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (p: number) => dur * p;
  const tabClick = at(0.05);
  const dlAt = at(0.86);
  const tab = ease(f, tabClick, tabClick + 12, 0, 3);
  const grow = ease(f, at(0.18), at(0.36), 0, 1);
  const w = 300 + (872 - 300) * grow;
  const fmt = f < at(0.56) ? 0 : f < at(0.72) ? 1 : 2;
  const fmtClicks = [at(0.56), at(0.72)];
  const cur = track(f, [[0, 500, 300], [tabClick - 2, 790, 58], [at(0.4), 790, 58], [at(0.54), 330, 650], [at(0.7), 440, 650], [at(0.84), 800, 650], [at(0.96), 860, 720]]);
  const ripple = Math.max(rip(f, tabClick), ...fmtClicks.map((c) => rip(f, c)), rip(f, dlAt));
  const label = pop(f, fps, at(0.36), 12);

  return (
    <ChapterFrame num={num} label="Thumbnail" title="Thumbnails in HD." sub="JPG, PNG or WebP — instantly.">
      <Panel style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <Tabs items={["Video", "Audio", "Video only", "Thumbnail"]} index={tab} />
        <div style={{ height: 490, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: w, height: (w * 9) / 16, borderRadius: 16, overflow: "hidden", position: "relative", border: `1px solid ${C.borderStrong}`, boxShadow: `0 ${30 * grow}px ${80 * grow}px rgba(0,0,0,0.8)` }}>
            <Img src={staticFile("lofi_thumb.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <div className="mono" style={{ position: "absolute", left: 18, bottom: 16, fontSize: 22, padding: "6px 14px", borderRadius: 8, background: "rgba(9,9,11,0.85)", transform: `scale(${label})` }}>
              1280×720 · HD
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {FMT.map(([l], i) => (
            <Chip key={l} mono size={24} on={fmt === i ? 1 : 0} style={{ width: 110, justifyContent: "center" }}>{l}</Chip>
          ))}
          <span className="mono" style={{ fontSize: 24, color: C.text2, marginLeft: 10 }}>{FMT[fmt][1]}</span>
          <Btn size={22} down={pressed(f, dlAt)} style={{ marginLeft: "auto" }}>Download</Btn>
        </div>
      </Panel>
      <Cursor x={cur.x} y={cur.y} ripple={ripple} />
    </ChapterFrame>
  );
};
