import { useEffect, useRef, useState } from "react";
import type { InspectMedia } from "../types";
import { fmtTime, fmtTimeTenth, parseTime } from "../utils/format";
import { Icon } from "./Icons";

interface YTPlayer {
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  getCurrentTime: () => number;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement,
        opts: {
          videoId: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: () => void;
            onStateChange?: (e: { data: number }) => void;
            onError?: () => void;
          };
        }
      ) => YTPlayer;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface TrimPlayerProps {
  media: InspectMedia;
  start: number;
  end: number;
  onChangeRange: (start: number, end: number) => void;
  onToast: (msg: string) => void;
}

const MIN_CLIP = 2;

export function TrimPlayer({ media, start, end, onChangeRange, onToast }: TrimPlayerProps) {
  const dur = Math.max(MIN_CLIP, media.duration || 60);
  const [playhead, setPlayhead] = useState(start);
  const [playing, setPlaying] = useState(false);
  const [loop, setLoop] = useState(true);
  const [fallback, setFallback] = useState(media.preview_kind === "none");
  const [iaText, setIaText] = useState(fmtTime(start));
  const [ibText, setIbText] = useState(fmtTime(end));
  const [iaBad, setIaBad] = useState(false);
  const [ibBad, setIbBad] = useState(false);

  const scrubRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const ytHostRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayer | null>(null);
  const stateRef = useRef({ start, end, loop, playing, playhead });
  stateRef.current = { start, end, loop, playing, playhead };

  useEffect(() => {
    setIaText(fmtTime(start));
    setIaBad(false);
  }, [start]);

  useEffect(() => {
    setIbText(fmtTime(end));
    setIbBad(false);
  }, [end]);

  // YouTube IFrame Player API integration
  useEffect(() => {
    if (media.preview_kind !== "youtube" || !media.video_id || fallback) return;
    let cancelled = false;

    const mount = () => {
      if (cancelled || !ytHostRef.current || !window.YT?.Player) return;
      ytPlayerRef.current = new window.YT.Player(ytHostRef.current, {
        videoId: media.video_id,
        playerVars: { playsinline: 1, controls: 0, rel: 0, modestbranding: 1 },
        events: {
          onStateChange: (e) => {
            if (e.data === 1) setPlaying(true);
            else if (e.data === 2 || e.data === 0) setPlaying(false);
          },
          onError: () => setFallback(true),
        },
      });
    };

    if (window.YT?.Player) {
      mount();
    } else {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        mount();
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const s = document.createElement("script");
        s.src = "https://www.youtube.com/iframe_api";
        s.async = true;
        document.head.appendChild(s);
      }
    }
    return () => {
      cancelled = true;
      ytPlayerRef.current?.destroy();
      ytPlayerRef.current = null;
    };
  }, [media.preview_kind, media.video_id, fallback]);

  const seekTo = (t: number) => {
    const clamped = Math.max(0, Math.min(dur, t));
    setPlayhead(clamped);
    if (videoRef.current) videoRef.current.currentTime = clamped;
    ytPlayerRef.current?.seekTo(clamped, true);
  };

  const togglePlay = () => {
    const next = !playing;
    if (next && (playhead < start || playhead >= end)) {
      seekTo(start);
    }
    if (videoRef.current) {
      if (next) void videoRef.current.play().catch(() => setFallback(true));
      else videoRef.current.pause();
    } else if (ytPlayerRef.current) {
      if (next) ytPlayerRef.current.playVideo();
      else ytPlayerRef.current.pauseVideo();
    }
    setPlaying(next);
  };

  // Sync playhead while playing (YouTube / fallback timer)
  useEffect(() => {
    if (!playing) return;
    if (media.preview_kind === "proxy" && !fallback && videoRef.current) return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - last) / 1000;
      last = now;
      const curT = ytPlayerRef.current ? ytPlayerRef.current.getCurrentTime() : stateRef.current.playhead + dt;
      if (curT >= stateRef.current.end) {
        if (stateRef.current.loop) seekTo(stateRef.current.start);
        else {
          seekTo(stateRef.current.end);
          ytPlayerRef.current?.pauseVideo();
          setPlaying(false);
        }
      } else {
        setPlayhead(curT);
      }
    }, 100);
    return () => clearInterval(id);
  }, [playing, media.preview_kind, fallback]);

  // Keyboard shortcuts: Space, I, O
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const a = document.activeElement as HTMLElement | null;
      if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
      if (e.key === " " && a && (a.tagName === "BUTTON" || a.getAttribute("role"))) return;
      if (e.key === " ") {
        e.preventDefault();
        togglePlay();
      } else if (e.key === "i" || e.key === "I") {
        const nextA = Math.max(0, Math.min(Math.round(stateRef.current.playhead), stateRef.current.end - MIN_CLIP));
        onChangeRange(nextA, stateRef.current.end);
      } else if (e.key === "o" || e.key === "O") {
        const nextB = Math.min(dur, Math.max(Math.round(stateRef.current.playhead), stateRef.current.start + MIN_CLIP));
        onChangeRange(stateRef.current.start, nextB);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const dragHandle = (which: "a" | "b") => (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const mv = (ev: PointerEvent) => {
      const r = scrubRef.current?.getBoundingClientRect();
      if (!r) return;
      const t = Math.round(Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)) * dur);
      if (which === "a") {
        const next = Math.min(t, end - MIN_CLIP);
        onChangeRange(next, end);
        seekTo(next);
      } else {
        const next = Math.max(t, start + MIN_CLIP);
        onChangeRange(start, next);
        seekTo(next);
      }
    };
    el.onpointermove = mv;
    el.onpointerup = () => {
      el.onpointermove = null;
    };
  };

  const pct = (x: number) => `${(x / dur) * 100}%`;

  return (
    <div className="range">
      <div className="tstage">
        {!fallback && media.preview_kind === "youtube" ? (
          <div ref={ytHostRef} style={{ width: "100%", height: "100%" }} />
        ) : !fallback && media.preview_kind === "proxy" ? (
          <video
            ref={videoRef}
            playsInline
            preload="metadata"
            src={`/api/preview/${media.inspect_id}`}
            onError={() => setFallback(true)}
            onTimeUpdate={() => {
              const v = videoRef.current;
              if (!v) return;
              if (v.currentTime >= end) {
                if (loop) seekTo(start);
                else {
                  v.pause();
                  setPlaying(false);
                }
              } else {
                setPlayhead(v.currentTime);
              }
            }}
          />
        ) : (
          <div className="tfallback">
            <span>Preview stream unavailable for this source — timeline scrubber remains frame-accurate on export.</span>
          </div>
        )}
      </div>

      <div className="tbar">
        <div className="g">
          <button type="button" className="btn primary sm" onClick={togglePlay}>
            <Icon name={playing ? "pause" : "play"} />
            {playing ? "Pause" : "Play"}
          </button>
          <button type="button" className="btn ghost sm mono" onClick={() => seekTo(playhead - 5)}>
            -5s
          </button>
          <button type="button" className="btn ghost sm mono" onClick={() => seekTo(playhead + 5)}>
            +5s
          </button>
          <span className="mono" style={{ fontSize: 12, color: "var(--text-secondary)", minWidth: 118 }}>
            {fmtTimeTenth(playhead)} / {fmtTime(dur)}
          </span>
        </div>
        <div className="g">
          <button
            type="button"
            className="btn ghost sm"
            title="Shortcut: I"
            onClick={() => onChangeRange(Math.max(0, Math.min(Math.round(playhead), end - MIN_CLIP)), end)}
          >
            Set in
          </button>
          <button
            type="button"
            className="btn ghost sm"
            title="Shortcut: O"
            onClick={() => onChangeRange(start, Math.min(dur, Math.max(Math.round(playhead), start + MIN_CLIP)))}
          >
            Set out
          </button>
          <button type="button" className="opt" aria-pressed={loop} onClick={() => setLoop((v) => !v)}>
            <Icon name="repeat" />
            Loop
          </button>
        </div>
      </div>

      <div
        className="scrub"
        ref={scrubRef}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest(".hd")) return;
          const r = scrubRef.current?.getBoundingClientRect();
          if (r) seekTo(((e.clientX - r.left) / r.width) * dur);
        }}
      >
        <div className="tr" />
        <div className="fill" style={{ left: pct(start), width: pct(end - start) }} />
        <div className="ticks" />
        <div className="ph" style={{ left: pct(playhead) }} />
        <div
          className="hd"
          role="slider"
          tabIndex={0}
          aria-label="Trim start"
          aria-valuenow={start}
          style={{ left: pct(start) }}
          onPointerDown={dragHandle("a")}
        />
        <div
          className="hd"
          role="slider"
          tabIndex={0}
          aria-label="Trim end"
          aria-valuenow={end}
          style={{ left: pct(end) }}
          onPointerDown={dragHandle("b")}
        />
      </div>

      <div className="times">
        <label className="tf">
          Start
          <input
            className={`mono ${iaBad ? "bad" : ""}`}
            value={iaText}
            onChange={(e) => setIaText(e.target.value)}
            onBlur={() => {
              const t = parseTime(iaText);
              if (Number.isNaN(t) || t < 0 || t > end - MIN_CLIP) {
                setIaBad(true);
                setIaText(fmtTime(start));
                onToast("Time out of range");
              } else {
                setIaBad(false);
                onChangeRange(t, end);
                seekTo(t);
              }
            }}
          />
        </label>
        <label className="tf">
          End
          <input
            className={`mono ${ibBad ? "bad" : ""}`}
            value={ibText}
            onChange={(e) => setIbText(e.target.value)}
            onBlur={() => {
              const t = parseTime(ibText);
              if (Number.isNaN(t) || t < start + MIN_CLIP || t > dur) {
                setIbBad(true);
                setIbText(fmtTime(end));
                onToast("Time out of range");
              } else {
                setIbBad(false);
                onChangeRange(start, t);
                seekTo(t);
              }
            }}
          />
        </label>
        <button
          type="button"
          className="btn quiet sm"
          onClick={() => {
            onChangeRange(0, dur);
            seekTo(0);
          }}
        >
          Reset
        </button>
        <div className="clip">
          Clip length
          <b className="mono">{fmtTime(end - start)}</b>
        </div>
      </div>
    </div>
  );
}
