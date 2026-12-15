import type { Mode } from "../types";

export function fmtTime(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`;
}

export function fmtTimeTenth(sec: number): string {
  const tenth = Math.floor((Math.max(0, sec) % 1) * 10);
  return `${fmtTime(Math.floor(sec))}.${tenth}`;
}

export function parseTime(text: string): number {
  const t = text.trim();
  if (!t) return NaN;
  const parts = t.split(":").map(Number);
  if (parts.length > 3 || parts.some((n) => Number.isNaN(n) || n < 0)) return NaN;
  return parts.reduce((acc, n) => acc * 60 + n, 0);
}

export function fmtBytes(bytes: number): string {
  const gb = bytes / (1024 * 1024 * 1024);
  if (gb >= 1) return `${gb.toFixed(1)} GB`;
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(mb < 10 ? 1 : 0)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function buildSpecSummary(opts: {
  mode: Mode;
  format: string;
  quality: string;
  embedMetadata: boolean;
  trim: boolean;
  start: number;
  end: number;
  duration: number;
}): string {
  if (opts.mode === "thumb") {
    return `${opts.format.toUpperCase()} · MaxRes`;
  }
  const tr = opts.trim ? `${fmtTime(opts.start)}–${fmtTime(opts.end)}` : "Full";
  if (opts.mode === "audio") {
    const q = opts.quality === "lossless" ? "Lossless" : `${opts.quality} kbps`;
    const tags = opts.embedMetadata && opts.format !== "wav" ? " · tags" : "";
    return `${opts.format.toUpperCase()} · ${q}${tags} · ${tr}`;
  }
  const contMap: Record<string, string> = {
    mp4_universal: "MP4 · H.264/AAC",
    mp4_original: "MP4 · native",
    mkv: "MKV",
    webm: "WebM",
  };
  const base = contMap[opts.format] || opts.format.toUpperCase();
  return `${base}${opts.mode === "video_only" ? " · no audio" : ""} · ${opts.quality} · ${tr}`;
}
