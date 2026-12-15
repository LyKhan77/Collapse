export type SceneId =
  | "hook" | "reveal" | "paste" | "video" | "audio" | "trim"
  | "thumb" | "queue" | "phone" | "engine" | "outro";

export type Cut = { id: SceneId; sec: number }[];
export type CutName = "master" | "cut30" | "gif";

// Cut points are snapped to the strongest music onset within ±0.3 s (first hit: 2.37 s).
export const CUTS: Record<CutName, { total: number; scenes: Cut }> = {
  master: {
    total: 60,
    scenes: [
      { id: "hook", sec: 2.37 },
      { id: "reveal", sec: 3.47 },
      { id: "paste", sec: 6.14 },
      { id: "video", sec: 6.76 },
      { id: "audio", sec: 6.28 },
      { id: "trim", sec: 8.72 },
      { id: "thumb", sec: 4.55 },
      { id: "queue", sec: 6.42 },
      { id: "phone", sec: 6.29 },
      { id: "engine", sec: 4.72 },
      { id: "outro", sec: 4.28 },
    ],
  },
  cut30: {
    total: 30,
    scenes: [
      { id: "hook", sec: 2.37 },
      { id: "reveal", sec: 2.82 },
      { id: "paste", sec: 3.15 },
      { id: "video", sec: 4.83 },
      { id: "audio", sec: 4.39 },
      { id: "trim", sec: 5.58 },
      { id: "phone", sec: 3.97 },
      { id: "outro", sec: 2.89 },
    ],
  },
  gif: {
    total: 12,
    scenes: [
      { id: "paste", sec: 3 },
      { id: "trim", sec: 4 },
      { id: "queue", sec: 3 },
      { id: "phone", sec: 2 },
    ],
  },
};

// Self-check: a cut that doesn't fill its composition leaves black frames or cuts music.
for (const [name, c] of Object.entries(CUTS)) {
  const sum = c.scenes.reduce((s, x) => s + x.sec, 0);
  if (Math.abs(sum - c.total) > 1e-9) throw new Error(`cut ${name}: scenes sum ${sum}s, expected ${c.total}s`);
}
