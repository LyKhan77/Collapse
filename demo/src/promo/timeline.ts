export type SceneId =
  | "hook" | "reveal" | "paste" | "video" | "audio" | "trim"
  | "thumb" | "queue" | "phone" | "engine" | "outro";

export type Cut = { id: SceneId; sec: number }[];
export type CutName = "master" | "cut30" | "gif";

// Boundaries follow the music: the track's first hit lands at 2.0 s.
export const CUTS: Record<CutName, { total: number; scenes: Cut }> = {
  master: {
    total: 60,
    scenes: [
      { id: "hook", sec: 2 },
      { id: "reveal", sec: 4 },
      { id: "paste", sec: 6 },
      { id: "video", sec: 6.5 },
      { id: "audio", sec: 6.5 },
      { id: "trim", sec: 8.5 },
      { id: "thumb", sec: 4.5 },
      { id: "queue", sec: 7 },
      { id: "phone", sec: 6 },
      { id: "engine", sec: 4.5 },
      { id: "outro", sec: 4.5 },
    ],
  },
  cut30: {
    total: 30,
    scenes: [
      { id: "hook", sec: 2 },
      { id: "reveal", sec: 3 },
      { id: "paste", sec: 3.5 },
      { id: "video", sec: 4.5 },
      { id: "audio", sec: 4.5 },
      { id: "trim", sec: 5.5 },
      { id: "phone", sec: 4 },
      { id: "outro", sec: 3 },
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
