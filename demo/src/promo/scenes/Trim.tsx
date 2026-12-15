import React from "react";
import { Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ChapterFrame, Cursor, KeyCap, Panel, type SceneProps } from "../kit";
import { C, ease, fmtClock, pressed, rip, track } from "../theme";

const DUR = 190;
const TW = 872; // track width inside 24px panel padding
const sx = (s: number) => 24 + (s / DUR) * TW;

// Layout rows (panel-relative y): player 24..404, readout 420..460, track 476..556, controls 572..632.
const CTRL: [string, number][] = [["Set in  [I]", 170], ["Set out  [O]", 180], ["Loop", 110], ["−0.5s", 110], ["+0.5s", 110]];
const ctrlX = (i: number) => 24 + CTRL.slice(0, i).reduce((s, c) => s + c[1] + 12, 0) + CTRL[i][1] / 2;

export const Trim: React.FC<SceneProps> = ({ dur, num }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (p: number) => dur * p;
  const inDrag = [at(0.12), at(0.28)];
  const outDrag = [at(0.38), at(0.54)];
  const setIn = at(0.31);
  const setOut = at(0.57);
  const loopAt = at(0.64);
  const nudgeAt = at(0.75);
  const tIn = ease(f, inDrag[0], inDrag[1], 0, 35) + (f >= nudgeAt ? 0.5 : 0);
  const tOut = ease(f, outDrag[0], outDrag[1], DUR, 75);
  const looping = f >= loopAt;
  const play = ((f - at(0.06)) / fps) * 6;
  const head = looping ? tIn + (((f - loopAt) / fps) * 6) % (tOut - tIn) : Math.min(DUR, Math.max(0, tIn + Math.max(0, play) % 20));

  const cur = track(f, [
    // Fractions only: fixed frame offsets break monotonic keys when the scene is shortened.
    [0, 700, 300], [at(0.11), sx(0), 516], [inDrag[1], sx(35), 516], [at(0.3), ctrlX(0), 602],
    [at(0.37), sx(DUR), 516], [outDrag[1], sx(75), 516], [at(0.56), ctrlX(1), 602],
    [at(0.63), ctrlX(2), 602], [at(0.74), ctrlX(4), 602], [at(0.86), ctrlX(4), 602], [at(0.96), 880, 700],
  ]);
  const ripple = Math.max(rip(f, setIn), rip(f, setOut), rip(f, loopAt), rip(f, nudgeAt));
  const btnOn = [pressed(f, setIn, 10), pressed(f, setOut, 10), looping, false, pressed(f, nudgeAt, 10)];

  return (
    <ChapterFrame num={num} label="Trim" title="Cut exactly what you need." sub="Synced preview. Set in [I], set out [O]. ±0.5s precision.">
      <Panel style={{ padding: 24, height: 656 }}>
        <div style={{ height: 380, borderRadius: 14, overflow: "hidden", position: "relative", background: C.bg, border: `1px solid ${C.border}` }}>
          <OffthreadVideo src={staticFile("lofi_clip.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <div className="mono" style={{ position: "absolute", left: 16, top: 14, fontSize: 20, padding: "5px 12px", borderRadius: 8, background: "rgba(9,9,11,0.8)" }}>
            ▶ {fmtClock(head)} / {fmtClock(DUR)}
          </div>
          {looping && (
            <div className="mono" style={{ position: "absolute", right: 16, top: 14, fontSize: 20, padding: "5px 12px", borderRadius: 8, background: C.text, color: C.bg, fontWeight: 600 }}>
              ↻ LOOP
            </div>
          )}
        </div>
        <div className="mono" style={{ height: 40, marginTop: 16, display: "flex", gap: 28, alignItems: "center", fontSize: 24 }}>
          <span><span style={{ color: C.text3 }}>IN </span>{fmtClock(tIn, true)}</span>
          <span><span style={{ color: C.text3 }}>OUT </span>{fmtClock(tOut, true)}</span>
          <span><span style={{ color: C.text3 }}>LENGTH </span>{(tOut - tIn).toFixed(1)}s</span>
        </div>
        <div style={{ position: "absolute", left: 24, top: 476, width: TW, height: 80 }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 12, height: 56, borderRadius: 10, overflow: "hidden", display: "flex", opacity: 0.35 }}>
            {Array.from({ length: 8 }, (_, i) => (
              <Img key={i} src={staticFile("lofi_thumb.jpg")} style={{ flex: 1, height: "100%", objectFit: "cover", filter: `brightness(${0.6 + (i % 3) * 0.2})` }} />
            ))}
          </div>
          <div style={{ position: "absolute", left: sx(tIn) - 24, width: sx(tOut) - sx(tIn), top: 12, height: 56, border: `3px solid ${C.text}`, borderRadius: 10, background: "rgba(250,250,250,0.10)" }} />
          <div style={{ position: "absolute", left: sx(head) - 24 - 1.5, top: 4, width: 3, height: 72, background: C.text, boxShadow: "0 0 12px rgba(250,250,250,0.7)" }} />
          {[tIn, tOut].map((t, i) => (
            <div key={i} style={{ position: "absolute", left: sx(t) - 24 - 11, top: 12, width: 22, height: 56, borderRadius: 6, background: C.text, display: "grid", placeItems: "center" }}>
              <div style={{ width: 3, height: 22, background: C.bg, borderRadius: 2 }} />
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 24, top: 572, display: "flex", gap: 12 }}>
          {CTRL.map(([l, w], i) => (
            <div
              key={l}
              className="mono"
              style={{
                width: w,
                height: 60,
                borderRadius: 12,
                display: "grid",
                placeItems: "center",
                fontSize: 21,
                border: `1.5px solid ${btnOn[i] ? C.text : C.borderStrong}`,
                background: btnOn[i] ? C.text : "transparent",
                color: btnOn[i] ? C.bg : C.text,
                whiteSpace: "pre",
              }}
            >
              {l}
            </div>
          ))}
        </div>
      </Panel>
      <KeyCap k="I" at={setIn} style={{ left: ctrlX(0) - 37, top: 670 }} />
      <KeyCap k="O" at={setOut} style={{ left: ctrlX(1) - 37, top: 670 }} />
      <Cursor x={cur.x} y={cur.y} ripple={ripple} opacity={1 - ease(f, at(0.9), at(0.95), 0, 1)} />
    </ChapterFrame>
  );
};
