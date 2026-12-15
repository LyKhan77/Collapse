import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Btn, ChapterFrame, Cursor, Panel, type SceneProps } from "../kit";
import { C, ease, pop, pressed, rip, track } from "../theme";

// Jobs per day (sum 145) and failures (sum 3) — matches the 142/145 label.
const OK = [18, 23, 21, 26, 13, 22, 19];
const FAIL = [0, 1, 0, 0, 2, 0, 0];
const MAX = 26;
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const Engine: React.FC<SceneProps> = ({ dur, num }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (p: number) => dur * p;
  const updAt = at(0.38);
  const doneAt = at(0.6);
  const updating = f >= updAt + 4 && f < doneAt;
  const done = f >= doneAt;
  const cur = track(f, [[0, 300, 300], [updAt - 3, 590, 640], [at(0.7), 590, 640], [at(0.9), 860, 720]]);
  const toast = pop(f, fps, doneAt, 13);

  const row = (k: string, v: React.ReactNode) => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: `1px solid ${C.border}`, fontSize: 24 }}>
      <span style={{ color: C.text2 }}>{k}</span>
      {v}
    </div>
  );

  return (
    <ChapterFrame num={num} label="Engine" title="Keeps itself working." sub="Local 7-day engine health. 1-click yt-dlp update & rollback.">
      <Panel style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 30, fontWeight: 600 }}>Engine</span>
          <span className="mono" style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 20, padding: "6px 14px", borderRadius: 999, border: `1.5px solid ${C.borderStrong}` }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: C.text }} /> healthy
          </span>
        </div>
        {row("yt-dlp installed", <span className="mono">{done ? "2026.12.08" : "2026.11.30"}</span>)}
        {row(
          "Latest on PyPI",
          <span className="mono" style={{ display: "flex", gap: 12, alignItems: "center" }}>
            2026.12.08
            <span style={{ fontSize: 17, padding: "3px 10px", borderRadius: 6, background: done ? "transparent" : C.text, color: done ? C.text2 : C.bg, border: `1px solid ${C.borderStrong}` }}>
              {done ? "Up to date ✓" : "Update available"}
            </span>
          </span>,
        )}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 14 }}>
          <span style={{ fontSize: 22, color: C.text2 }}>Extraction health · 7 days</span>
          <span className="mono" style={{ fontSize: 22 }}>142/145 ok · 98%</span>
        </div>
        <div style={{ display: "flex", gap: 14, height: 150, alignItems: "flex-end", padding: "10px 0" }}>
          {OK.map((ok, i) => {
            const p = ease(f, at(0.06) + i * 3, at(0.22) + i * 3, 0, 1);
            return (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, height: "100%", justifyContent: "flex-end" }}>
                {FAIL[i] > 0 && <div style={{ width: "100%", height: `${(FAIL[i] / MAX) * p * 80}%`, borderRadius: 4, background: "repeating-linear-gradient(45deg, #84848E 0 4px, #3A3A42 4px 8px)" }} />}
                <div style={{ width: "100%", height: `${(ok / MAX) * p * 80}%`, borderRadius: 6, background: C.text }} />
                <span className="mono" style={{ fontSize: 15, color: C.text3, marginTop: 5 }}>{DAYS[i]}</span>
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 10, alignItems: "center" }}>
          <Btn size={22} ghost>Check updates</Btn>
          <Btn size={22} down={pressed(f, updAt)} style={{ width: 230 }}>
            {updating ? "Updating…" : "Update yt-dlp"}
          </Btn>
          {done && (
            <Btn size={22} ghost style={{ transform: `scale(${pop(f, fps, doneAt + 4, 12)})` }}>↶ Rollback</Btn>
          )}
        </div>
        <div className="mono" style={{ fontSize: 17, color: C.text3, marginTop: 8 }}>Persisted in /data/pydeps · survives restarts</div>
        {f >= doneAt && (
          <div style={{ position: "absolute", right: 24, top: -86, padding: "14px 22px", borderRadius: 14, background: C.elevated, border: `1.5px solid ${C.text}`, fontSize: 22, boxShadow: "0 20px 50px rgba(0,0,0,0.7)", opacity: toast, transform: `translateY(${(1 - toast) * -20}px)` }}>
            ✓ Updated yt-dlp to 2026.12.08
          </div>
        )}
      </Panel>
      <Cursor x={cur.x} y={cur.y} ripple={rip(f, updAt)} />
    </ChapterFrame>
  );
};
