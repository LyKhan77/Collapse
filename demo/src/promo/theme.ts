import { Easing, interpolate, spring } from "remotion";

export const C = {
  bg: "#09090B",
  surface: "#111113",
  elevated: "#18181B",
  border: "#242429",
  borderStrong: "#3A3A42",
  text: "#FAFAFA",
  text2: "#A1A1AA",
  text3: "#84848E",
} as const;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Clamped cubic in-out tween of frame f from [a,b] to [from,to]. */
export const ease = (f: number, a: number, b: number, from: number, to: number) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: Easing.inOut(Easing.cubic) });

/** Springy 0..1 entrance starting at frame `delay`. */
export const pop = (f: number, fps: number, delay = 0, damping = 14) =>
  spring({ frame: f - delay, fps, config: { damping, stiffness: 150, mass: 0.7 } });

/** Click ripple progress 0..1 during `len` frames after `at`, else 0. */
export const rip = (f: number, at: number, len = 18) => (f >= at && f <= at + len ? (f - at) / len : 0);

/** True for a short "pressed" window after `at`. */
export const pressed = (f: number, at: number, len = 8) => f >= at && f <= at + len;

/** Piecewise eased path through [frame, x, y] keys. */
export const track = (f: number, keys: [number, number, number][]) => {
  const fr = keys.map((k) => k[0]);
  const o = { ...clamp, easing: Easing.inOut(Easing.cubic) };
  return { x: interpolate(f, fr, keys.map((k) => k[1]), o), y: interpolate(f, fr, keys.map((k) => k[2]), o) };
};

export const fmtClock = (s: number, tenth = false) => {
  const m = Math.floor(s / 60);
  const r = s - m * 60;
  const sec = tenth ? r.toFixed(1).padStart(4, "0") : String(Math.floor(r)).padStart(2, "0");
  return `${String(m).padStart(2, "0")}:${sec}`;
};
