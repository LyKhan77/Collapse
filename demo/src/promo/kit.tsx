import React, { createContext, useContext } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, ease, pop } from "./theme";

export type SceneProps = { dur: number; num: string };

export const OrientationContext = createContext(false);
/** True when rendering the 9:16 vertical cut. */
export const useIsV = () => useContext(OrientationContext);

/** Per-word masked slide-up reveal. */
export const KineticTitle: React.FC<{
  text: string;
  size: number;
  delay?: number;
  stagger?: number;
  weight?: number;
  color?: string;
  align?: "left" | "center";
}> = ({ text, size, delay = 0, stagger = 3, weight = 700, color = C.text, align = "left" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        fontSize: size,
        fontWeight: weight,
        letterSpacing: "-0.045em",
        lineHeight: 1.04,
        color,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        columnGap: size * 0.26,
      }}
    >
      {text.split(" ").map((w, i) => {
        const p = pop(f, fps, delay + i * stagger, 16);
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: size * 0.08 }}>
            <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 105}%)` }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

/** Feature chapter: number + kinetic title + subline, with the UI stage beside (16:9) or below (9:16). */
export const ChapterFrame: React.FC<{
  num: string;
  label: string;
  title: string;
  sub: string;
  children: React.ReactNode;
}> = ({ num, label, title, sub, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isV = useIsV();
  const line = ease(f, 4, 30, 0, 1);
  const subIn = pop(f, fps, 16, 20);
  const stageIn = pop(f, fps, 6, 18);

  const text = (
    <div style={{ width: isV ? "100%" : 600, flex: "none" }}>
      <div className="mono" style={{ display: "flex", alignItems: "center", gap: 16, fontSize: isV ? 26 : 22, color: C.text2 }}>
        <span style={{ color: C.text }}>{num}</span>
        <span style={{ height: 2, width: 90 * line, background: C.text }} />
        <span style={{ letterSpacing: "0.16em", opacity: line }}>{label.toUpperCase()}</span>
      </div>
      <div style={{ marginTop: isV ? 22 : 26 }}>
        <KineticTitle text={title} size={isV ? 86 : 84} delay={6} />
      </div>
      <div
        style={{
          marginTop: isV ? 18 : 24,
          fontSize: isV ? 34 : 29,
          lineHeight: 1.38,
          color: C.text2,
          maxWidth: isV ? 920 : 580,
          opacity: subIn,
          transform: `translateY(${(1 - subIn) * 18}px)`,
        }}
      >
        {sub}
      </div>
    </div>
  );

  const stage = (
    <div
      style={{
        flex: 1,
        minHeight: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: stageIn,
        transform: `translateY(${(1 - stageIn) * 40}px) scale(${0.96 + stageIn * 0.04})`,
      }}
    >
      {/* 16:9 stage is scaled up so UI text stays legible on phones. */}
      <div style={{ width: 920, position: "relative", transform: isV ? undefined : "scale(1.12)" }}>{children}</div>
    </div>
  );

  return isV ? (
    <AbsoluteFill style={{ flexDirection: "column", padding: "230px 70px 400px", gap: 46 }}>
      {text}
      {stage}
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", padding: "0 90px 0 120px", gap: 60 }}>
      {text}
      {stage}
    </AbsoluteFill>
  );
};

export const Panel: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div
    style={{
      background: "rgba(17,17,19,0.96)",
      border: `1px solid ${C.borderStrong}`,
      borderRadius: 24,
      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08), 0 50px 120px -30px rgba(0,0,0,0.95)",
      padding: 28,
      position: "relative",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Selectable chip; `on` 0..1 blends from idle to selected. */
export const Chip: React.FC<{
  children: React.ReactNode;
  on?: number;
  mono?: boolean;
  size?: number;
  style?: React.CSSProperties;
}> = ({ children, on = 0, mono = false, size = 24, style }) => (
  <div
    className={mono ? "mono" : undefined}
    style={{
      padding: `${size * 0.42}px ${size * 0.75}px`,
      borderRadius: size * 0.45,
      fontSize: size,
      border: `1.5px solid ${on > 0.5 ? C.text : C.border}`,
      background: on > 0.5 ? C.elevated : "transparent",
      color: on > 0.5 ? C.text : C.text2,
      boxShadow: on > 0.5 ? `0 0 0 ${4 * on}px rgba(250,250,250,0.08)` : "none",
      display: "flex",
      alignItems: "center",
      gap: 10,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

export const Btn: React.FC<{
  children: React.ReactNode;
  down?: boolean;
  ghost?: boolean;
  size?: number;
  style?: React.CSSProperties;
}> = ({ children, down = false, ghost = false, size = 24, style }) => (
  <div
    style={{
      height: size * 2.3,
      padding: `0 ${size * 1.05}px`,
      borderRadius: size * 0.5,
      background: ghost ? "transparent" : C.text,
      border: ghost ? `1.5px solid ${C.borderStrong}` : "none",
      color: ghost ? C.text : C.bg,
      fontWeight: 600,
      fontSize: size,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      whiteSpace: "nowrap",
      transform: `scale(${down ? 0.93 : 1})`,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Toggle: React.FC<{ on: number; size?: number }> = ({ on, size = 30 }) => (
  <div
    style={{
      width: size * 1.8,
      height: size,
      borderRadius: 999,
      background: on > 0.5 ? C.text : "#222226",
      border: `1px solid ${C.borderStrong}`,
      position: "relative",
      flex: "none",
    }}
  >
    <div
      style={{
        width: size - 8,
        height: size - 8,
        borderRadius: "50%",
        background: on > 0.5 ? C.bg : C.text2,
        position: "absolute",
        top: 3,
        left: 3 + on * size * 0.8,
      }}
    />
  </div>
);

/** Segmented tabs with a sliding pill; `index` may be fractional while sliding. */
export const Tabs: React.FC<{ items: string[]; index: number; size?: number }> = ({ items, index, size = 22 }) => {
  const w = 100 / items.length;
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        padding: 6,
        background: C.bg,
        border: `1px solid ${C.border}`,
        borderRadius: 14,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 6,
          bottom: 6,
          left: `calc(${index * w}% + 6px)`,
          width: `calc(${w}% - 12px)`,
          background: C.text,
          borderRadius: 10,
        }}
      />
      {items.map((it, i) => {
        const active = Math.abs(index - i) < 0.5;
        return (
          <div
            key={it}
            style={{
              flex: 1,
              height: size * 2.1,
              display: "grid",
              placeItems: "center",
              position: "relative",
              fontSize: size,
              fontWeight: active ? 600 : 400,
              color: active ? C.bg : C.text2,
            }}
          >
            {it}
          </div>
        );
      })}
    </div>
  );
};

/** Pointer with click ripple (ripple 0..1). Positioned in stage coordinates. */
export const Cursor: React.FC<{ x: number; y: number; ripple?: number; opacity?: number }> = ({
  x,
  y,
  ripple = 0,
  opacity = 1,
}) => (
  <div style={{ position: "absolute", left: x, top: y, zIndex: 60, pointerEvents: "none", opacity }}>
    {ripple > 0 && ripple < 1 && (
      <div
        style={{
          position: "absolute",
          left: -26,
          top: -26,
          width: 52,
          height: 52,
          borderRadius: "50%",
          border: `3px solid ${C.text}`,
          transform: `scale(${0.3 + ripple * 1.5})`,
          opacity: 0.85 * (1 - ripple),
        }}
      />
    )}
    <svg
      width="40"
      height="40"
      viewBox="0 0 24 24"
      style={{ transform: `scale(${ripple > 0 && ripple < 0.35 ? 0.85 : 1})`, filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.7))" }}
    >
      <path d="M4 3L11 20L14 13L21 10L4 3Z" fill={C.text} stroke={C.bg} strokeWidth="1.5" />
    </svg>
  </div>
);

/** Keyboard key that bounces in at `at`. */
export const KeyCap: React.FC<{ k: string; at: number; style?: React.CSSProperties }> = ({ k, at, style }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(f, fps, at, 9);
  if (f < at) return null;
  const fade = 1 - ease(f, at + fps * 1.1, at + fps * 1.35, 0, 1);
  const press = f - at < 10 ? 6 : 0;
  return (
    <div
      className="mono"
      style={{
        position: "absolute",
        width: 74,
        height: 74,
        borderRadius: 14,
        background: C.elevated,
        border: `2px solid ${C.text}`,
        boxShadow: `0 ${8 - press}px 0 ${C.borderStrong}, 0 20px 40px rgba(0,0,0,0.6)`,
        display: "grid",
        placeItems: "center",
        fontSize: 34,
        fontWeight: 600,
        transform: `translateY(${press}px) scale(${p})`,
        opacity: fade,
        zIndex: 40,
        ...style,
      }}
    >
      {k}
    </div>
  );
};

/** Brand transition: content expands out of / collapses into a glowing horizontal line. */
export const CollapseWipe: React.FC<{ dur: number; enter?: boolean; exit?: boolean; children: React.ReactNode }> = ({
  dur,
  enter = true,
  exit = true,
  children,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inLen = Math.round(fps * 0.32);
  const outLen = Math.round(fps * 0.26);
  const pin = enter ? interpolate(f, [0, inLen], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - Math.pow(1 - t, 4) }) : 1;
  const pout = exit ? interpolate(f, [dur - outLen, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => t * t * t }) : 0;
  const sy = Math.max(0.003, Math.min(pin, 1 - pout));
  const lineAlpha = 1 - sy;
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: `scaleY(${sy}) scaleX(${1 - 0.08 * (1 - sy)})`,
          opacity: Math.min(1, sy * 3),
          filter: sy < 0.98 ? `brightness(${1 + (1 - sy) * 1.5})` : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
      {lineAlpha > 0.02 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: `${(enter && f < inLen ? 30 + 70 * pin : 100 - 70 * pout).toFixed(2)}%`,
            height: 3,
            transform: "translate(-50%, -50%)",
            background: C.text,
            boxShadow: "0 0 24px 6px rgba(250,250,250,0.55)",
            opacity: lineAlpha,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
