import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { CollapseMark } from "../../components/CollapseBrand";
import { ChapterFrame, type SceneProps } from "../kit";
import { C, ease, pop, pressed, rip } from "../theme";

const Tap: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame();
  const r = rip(f, at - 6, 26);
  if (r <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x - 30,
        top: y - 30,
        width: 60,
        height: 60,
        borderRadius: "50%",
        background: "rgba(250,250,250,0.35)",
        border: `2px solid ${C.text}`,
        transform: `scale(${r < 0.25 ? 0.6 + r * 1.6 : 1 + (r - 0.25) * 0.6})`,
        opacity: r < 0.25 ? 1 : 1 - (r - 0.25) / 0.75,
        zIndex: 20,
      }}
    />
  );
};

export const Phone: React.FC<SceneProps> = ({ dur, num }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (p: number) => dur * p;
  const unlockAt = at(0.27);
  const dlAt = at(0.5);
  const dots = Math.floor(ease(f, at(0.08), at(0.22), 0, 8));
  const slide = ease(f, at(0.3), at(0.38), 0, 1);
  const prog = ease(f, dlAt + 4, at(0.8), 0, 100);
  const saved = pop(f, fps, at(0.82), 12);
  const phoneIn = pop(f, fps, 0, 16);
  const wave = (i: number) => ((f / fps) * 1.4 + i / 3) % 1;

  return (
    <ChapterFrame num={num} label="Phone" title="Straight to your phone." sub="Open it over your Wi-Fi. Optional password. Resumable downloads.">
      <div style={{ height: 800, position: "relative", display: "flex", alignItems: "center" }}>
        <div style={{ width: 300, padding: 26, borderRadius: 22, border: `1.5px solid ${C.borderStrong}`, background: C.surface }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 26, fontWeight: 600 }}>
            <CollapseMark size={38} animate={false} /> collapse
          </div>
          <div className="mono" style={{ marginTop: 18, fontSize: 19, color: C.text2, lineHeight: 1.6 }}>
            Docker · your PC / NAS
            <br />
            <span style={{ color: C.text }}>192.168.1.42:8080</span>
          </div>
        </div>
        <svg width="200" height="200" viewBox="0 0 200 200" style={{ flex: "none" }}>
          {[0, 1, 2].map((i) => (
            <circle key={i} cx="0" cy="100" r={30 + wave(i) * 170} fill="none" stroke={C.text} strokeWidth="3" opacity={0.7 * (1 - wave(i))} />
          ))}
        </svg>
        <div
          style={{
            width: 380,
            height: 780,
            borderRadius: 58,
            border: `3px solid ${C.borderStrong}`,
            background: "#050506",
            padding: 14,
            boxShadow: "0 50px 120px rgba(0,0,0,0.9)",
            transform: `translateY(${(1 - phoneIn) * 120}px) rotate(${(1 - phoneIn) * 6}deg)`,
            position: "relative",
          }}
        >
          <div style={{ width: "100%", height: "100%", borderRadius: 46, background: C.bg, overflow: "hidden", position: "relative" }}>
            <div className="mono" style={{ display: "flex", justifyContent: "space-between", padding: "16px 28px 0", fontSize: 17, color: C.text2 }}>
              <span>9:41</span>
              <span>Wi-Fi</span>
            </div>
            <div className="mono" style={{ margin: "14px 18px 0", padding: "10px 14px", borderRadius: 12, background: C.surface, border: `1px solid ${C.border}`, fontSize: 17, color: C.text2, textAlign: "center" }}>
              http://192.168.1.42:8080
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 120, bottom: 0 }}>
              {/* Lock screen */}
              <div style={{ position: "absolute", inset: 0, padding: "70px 28px", display: "flex", flexDirection: "column", alignItems: "center", gap: 18, transform: `translateX(${-slide * 100}%)` }}>
                <CollapseMark size={64} animate={false} />
                <div style={{ fontSize: 28, fontWeight: 600 }}>Private instance</div>
                <div className="mono" style={{ width: "100%", height: 58, borderRadius: 12, border: `1.5px solid ${C.text}`, display: "flex", alignItems: "center", padding: "0 18px", fontSize: 26, letterSpacing: "0.2em" }}>
                  {dots ? "•".repeat(dots) : <span style={{ fontSize: 18, letterSpacing: 0, color: C.text3 }}>Access password</span>}
                </div>
                <div style={{ width: "100%", height: 58, borderRadius: 12, background: C.text, color: C.bg, display: "grid", placeItems: "center", fontSize: 22, fontWeight: 600, transform: `scale(${pressed(f, unlockAt) ? 0.95 : 1})` }}>
                  Unlock
                </div>
              </div>
              {/* App */}
              <div style={{ position: "absolute", inset: 0, padding: "24px 18px", transform: `translateX(${(1 - slide) * 100}%)` }}>
                <div style={{ fontSize: 22, fontWeight: 600, marginBottom: 14 }}>Queue</div>
                <div style={{ padding: 18, borderRadius: 16, border: `1px solid ${C.border}`, background: C.surface }}>
                  <div style={{ fontSize: 20, fontWeight: 600 }}>Frame — KV [1080p].mp4</div>
                  <div className="mono" style={{ fontSize: 15, color: C.text2, marginTop: 6 }}>Ready · 18.2 MB · Expires in 5h 59m</div>
                  <div style={{ marginTop: 16, height: 54, borderRadius: 12, background: C.text, color: C.bg, display: "grid", placeItems: "center", fontSize: 20, fontWeight: 600, transform: `scale(${pressed(f, dlAt) ? 0.95 : 1})` }}>
                    Download to phone
                  </div>
                  {f > dlAt && (
                    <div style={{ marginTop: 16 }}>
                      <div style={{ height: 6, borderRadius: 3, background: "#222226", overflow: "hidden" }}>
                        <div style={{ width: `${prog}%`, height: "100%", background: C.text }} />
                      </div>
                      <div className="mono" style={{ fontSize: 15, color: C.text2, marginTop: 8 }}>
                        {Math.round(prog * 0.182) / 10} / 18.2 MB · resumable
                      </div>
                    </div>
                  )}
                </div>
                <div
                  style={{
                    marginTop: 18,
                    padding: "14px 18px",
                    borderRadius: 14,
                    background: C.elevated,
                    border: `1.5px solid ${C.text}`,
                    fontSize: 19,
                    opacity: saved,
                    transform: `translateY(${(1 - saved) * 20}px)`,
                  }}
                >
                  ✓ Saved to Files
                </div>
              </div>
            </div>
            <Tap x={176} y={120 + 70 + 64 + 18 + 28 + 18 + 58 + 18 + 29} at={unlockAt} />
            <Tap x={176} y={120 + 24 + 22 + 14 + 18 + 26 + 6 + 20 + 16 + 27} at={dlAt} />
          </div>
        </div>
      </div>
    </ChapterFrame>
  );
};
