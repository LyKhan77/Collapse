import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Btn, ChapterFrame, Cursor, Panel, type SceneProps } from "../kit";
import { C, ease, pop, pressed, rip, track } from "../theme";

type Job = { name: string; size: string; enter: number; run: [number, number]; fail?: number; retry?: number; rerun?: [number, number] };

const JOBS: Job[] = [
  { name: "Frame — KV [1080p] [00m35s-01m15s].mp4", size: "18.2 MB", enter: 0.1, run: [0.12, 0.5] },
  { name: "Frame — KV.mp3", size: "7.4 MB", enter: 0.16, run: [0.18, 0.6], fail: 0.36, retry: 0.58, rerun: [0.6, 0.84] },
  { name: "Frame — KV.flac", size: "31.6 MB", enter: 0.22, run: [0.38, 0.8] },
];

export const Queue: React.FC<SceneProps> = ({ dur, num }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (p: number) => dur * p;
  const goAt = at(0.05);
  const retryAt = at(0.58);
  const cur = track(f, [[0, 500, 250], [goAt - 2, 780, 45], [at(0.3), 780, 45], [retryAt - 2, 830, 290], [at(0.7), 830, 290], [at(0.9), 880, 640]]);

  const state = (j: Job) => {
    const t = f / dur;
    if (j.fail !== undefined && j.rerun && t >= j.fail && t < j.rerun[0]) return { kind: "failed" as const, pct: 47 };
    const [a, b] = j.rerun && t >= j.rerun[0] ? j.rerun : j.run;
    if (t < a) return { kind: "queued" as const, pct: 0 };
    if (j.fail !== undefined && !(j.rerun && t >= j.rerun[0])) {
      return { kind: "downloading" as const, pct: ease(t, a, j.fail, 0, 47) };
    }
    if (t >= b) return { kind: "ready" as const, pct: 100 };
    const pct = ease(t, a, b, 0, 100);
    return { kind: pct > 82 ? ("encoding" as const) : ("downloading" as const), pct };
  };

  return (
    <ChapterFrame num={num} label="Queue" title="Queue it. Watch it live." sub="Parallel jobs, live progress, 1-click retry. Files auto-clean after 1, 6 or 24 h.">
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Panel style={{ padding: "14px 14px 14px 26px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span className="mono" style={{ fontSize: 21, color: C.text2 }}>MP4 · H.264/AAC · 1080p · 00:35–01:15</span>
          <Btn size={24} down={pressed(f, goAt)}>Collapse &amp; queue</Btn>
        </Panel>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 6px 0" }}>
          <span style={{ fontSize: 26, fontWeight: 600 }}>Queue</span>
          <span className="mono" style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 20, color: C.text2 }}>
            <span style={{ width: 12, height: 12, borderRadius: "50%", background: C.text, opacity: 0.4 + 0.6 * Math.abs(Math.sin(f / 9)) }} />
            Live · SSE · 2 parallel · Auto-cleans in 6h
          </span>
        </div>
        {JOBS.map((j, i) => {
          const p = pop(f, fps, at(j.enter), 14);
          const s = state(j);
          const sub =
            s.kind === "ready" ? `Ready · ${j.size} · Expires in 5h 59m`
            : s.kind === "failed" ? "Failed · network timeout"
            : s.kind === "queued" ? "Queued · waiting for a free slot"
            : s.kind === "encoding" ? "Encoding · ffmpeg"
            : `Downloading · ${Math.round(s.pct)}% · ${(6.2 + i * 1.7).toFixed(1)} MB/s`;
          return (
            <div
              key={j.name}
              style={{
                padding: "20px 24px",
                borderRadius: 18,
                border: `1.5px solid ${s.kind === "failed" ? C.text2 : C.border}`,
                background: C.bg,
                opacity: f < at(j.enter) ? 0 : p,
                transform: `translateY(${(1 - p) * -30}px)`,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 24, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{j.name}</div>
                  <div className="mono" style={{ fontSize: 19, color: s.kind === "failed" ? C.text : C.text2, marginTop: 6 }}>{sub}</div>
                </div>
                {s.kind === "ready" && (
                  <div style={{ display: "flex", gap: 10, transform: `scale(${pop(f, fps, at(j.rerun ? j.rerun[1] : j.run[1]), 10)})` }}>
                    <Btn size={20}>Download</Btn>
                    <Btn size={20} ghost>Copy link</Btn>
                  </div>
                )}
                {s.kind === "failed" && (
                  <Btn size={20} down={pressed(f, retryAt)}>↻ Retry</Btn>
                )}
              </div>
              {s.kind !== "ready" && s.kind !== "failed" && (
                <div style={{ height: 6, marginTop: 14, background: "#222226", borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ width: `${s.pct}%`, height: "100%", background: C.text }} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <Cursor x={cur.x} y={cur.y} ripple={Math.max(rip(f, goAt), rip(f, retryAt))} />
    </ChapterFrame>
  );
};
