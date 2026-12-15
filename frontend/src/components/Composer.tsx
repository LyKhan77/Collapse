import { useEffect, useState } from "react";
import type { InspectMedia, Mode } from "../types";
import { buildSpecSummary, fmtTime } from "../utils/format";
import { Icon } from "./Icons";
import { TrimPlayer } from "./TrimPlayer";

const CONTAINERS: Array<[string, string, string, string?]> = [
  ["mp4_universal", "MP4 Universal", "H.264 + AAC. Plays on iPhone, Android, WhatsApp and editors.", "Compatible"],
  ["mp4_original", "MP4 Original", "Keeps source codec. Fastest, but VP9/AV1 may not play everywhere."],
  ["mkv", "MKV", "Any codec, no re-encode. Best for archiving 4K."],
  ["webm", "WebM", "VP9 + Opus. Good for browsers, limited elsewhere."],
];

const AUDIO_FORMATS: Record<string, string[]> = {
  mp3: ["320", "192", "128"],
  m4a: ["256", "160", "128"],
  opus: ["256", "160", "128"],
  flac: ["lossless"],
  wav: ["lossless"],
};

interface ComposerProps {
  media: InspectMedia;
  onSubmit: (payload: {
    url: string;
    title: string;
    site: string;
    mode: "video" | "audio" | "video_only";
    format: string;
    quality: string;
    trim_start: number | null;
    trim_end: number | null;
    embed_metadata: boolean;
  }) => Promise<void>;
  onDismiss: () => void;
  onToast: (msg: string) => void;
}

export function Composer({ media, onSubmit, onDismiss, onToast }: ComposerProps) {
  const [mode, setMode] = useState<Mode>("video");
  const [cont, setCont] = useState("mp4_universal");
  const [res, setRes] = useState(media.resolutions.includes("1080p") ? "1080p" : media.resolutions[0] || "1080p");
  const [afmt, setAfmt] = useState("mp3");
  const [abr, setAbr] = useState("192");
  const [embedMeta, setEmbedMeta] = useState(true);
  const [thf, setThf] = useState("jpg");
  const [trimEnabled, setTrimEnabled] = useState(false);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(media.duration || 60);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setTrimEnabled(false);
    setTrimStart(0);
    setTrimEnd(media.duration || 60);
  }, [media.inspect_id, media.duration]);

  const currentFormat = mode === "thumb" ? thf : mode === "audio" ? afmt : cont;
  const currentQuality = mode === "audio" ? abr : res;
  const isWav = afmt === "wav";

  const handleAction = async () => {
    if (mode === "thumb") {
      window.location.href = `/api/thumbnail/${media.inspect_id}?format=${thf}`;
      onToast(`Downloading thumbnail.${thf}`);
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        url: media.url,
        title: media.title,
        site: media.site,
        mode,
        format: currentFormat,
        quality: currentQuality,
        trim_start: trimEnabled ? trimStart : null,
        trim_end: trimEnabled ? trimEnd : null,
        embed_metadata: mode === "audio" ? embedMeta && !isWav : true,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const containerMeta = CONTAINERS.find(([k]) => k === cont) || CONTAINERS[0];

  return (
    <section className="composer" aria-label="Conversion options">
      <div className="meta">
        <div className="thumb">
          {media.thumbnail_url && <img src={media.thumbnail_url} alt={media.title} />}
          <span className="dur mono">{fmtTime(media.duration)}</span>
        </div>
        <div className="minfo">
          <h2>{media.title}</h2>
          <div className="by">
            {media.uploader} · {media.site}
          </div>
          <div className="spec mono">{media.source_spec}</div>
        </div>
        <button className="ibtn" type="button" onClick={onDismiss} aria-label="Dismiss">
          <Icon name="x" />
        </button>
      </div>

      <div className="seg" role="tablist" aria-label="Output type">
        {([
          ["video", "Video"],
          ["audio", "Audio"],
          ["video_only", "Video only"],
          ["thumb", "Thumbnail"],
        ] as Array<[Mode, string]>).map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={mode === k} onClick={() => setMode(k)}>
            {label}
          </button>
        ))}
      </div>

      <div className="rows">
        {(mode === "video" || mode === "video_only") && (
          <>
            <div className="row">
              <div className="lbl">
                Format<small>{containerMeta[2]}</small>
              </div>
              <div className="opts">
                {CONTAINERS.map(([k, label, , tag]) => (
                  <button
                    key={k}
                    type="button"
                    className="opt"
                    aria-pressed={cont === k}
                    onClick={() => setCont(k)}
                  >
                    {label}
                    {tag && <span className="tag">{tag}</span>}
                  </button>
                ))}
              </div>
            </div>
            <div className="row">
              <div className="lbl">
                Resolution<small>{media.resolutions.length} available</small>
              </div>
              <div className="opts">
                {media.resolutions.map((r) => (
                  <button
                    key={r}
                    type="button"
                    className="opt"
                    aria-pressed={res === r}
                    onClick={() => setRes(r)}
                  >
                    {r}
                    {r === "2160p" && <span className="tag">4K</span>}
                  </button>
                ))}
              </div>
              <div className="hint">
                <Icon name="info" />
                <span>
                  {cont === "mp4_universal"
                    ? "Ensures H.264 + AAC playback across iPhone, Android, WhatsApp & editors."
                    : "Fast remux when source streams match container."}
                </span>
              </div>
            </div>
          </>
        )}

        {mode === "audio" && (
          <>
            <div className="row">
              <div className="lbl">Format</div>
              <div className="opts">
                {Object.keys(AUDIO_FORMATS).map((f) => (
                  <button
                    key={f}
                    type="button"
                    className="opt"
                    aria-pressed={afmt === f}
                    onClick={() => {
                      setAfmt(f);
                      const list = AUDIO_FORMATS[f];
                      if (!list.includes(abr)) setAbr(list[Math.min(1, list.length - 1)]);
                    }}
                  >
                    {f.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <div className="row">
              <div className="lbl">
                Quality
                <small>{AUDIO_FORMATS[afmt].length > 1 ? "Higher is bigger" : "Original quality, larger file"}</small>
              </div>
              <div className="opts">
                {AUDIO_FORMATS[afmt].map((q) => (
                  <button key={q} type="button" className="opt" aria-pressed={abr === q} onClick={() => setAbr(q)}>
                    {q === "lossless" ? "Lossless" : `${q} kbps`}
                  </button>
                ))}
              </div>
            </div>
            <div className="row">
              <div
                className="switch"
                role="switch"
                tabIndex={0}
                aria-label="Embed title, artist and cover art"
                aria-checked={embedMeta && !isWav}
                aria-disabled={isWav}
                onClick={() => !isWav && setEmbedMeta((v) => !v)}
                onKeyDown={(e) => {
                  if (!isWav && (e.key === " " || e.key === "Enter")) {
                    e.preventDefault();
                    setEmbedMeta((v) => !v);
                  }
                }}
              >
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 500 }}>Embed title, artist and cover art</div>
                  <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
                    {isWav ? "WAV does not support cover art." : "Written into the file tags."}
                  </div>
                </div>
                <span className="sw" />
              </div>
            </div>
          </>
        )}

        {mode === "thumb" && (
          <div className="row">
            <div className="thumbprev">
              <div className="thumb">
                {media.thumbnail_url && <img src={media.thumbnail_url} alt={media.title} />}
              </div>
              <div>
                <div className="lbl" style={{ marginBottom: 10 }}>
                  Image format
                </div>
                <div className="opts">
                  {([
                    ["jpg", "JPG · MaxRes"],
                    ["png", "PNG · lossless"],
                    ["webp", "WebP"],
                  ] as const).map(([f, lbl]) => (
                    <button key={f} type="button" className="opt" aria-pressed={thf === f} onClick={() => setThf(f)}>
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {mode !== "thumb" && (
          <div className="row">
            <div
              className="switch"
              role="switch"
              tabIndex={0}
              aria-label="Trim clip"
              aria-checked={trimEnabled}
              onClick={() => setTrimEnabled((v) => !v)}
              onKeyDown={(e) => {
                if (e.key === " " || e.key === "Enter") {
                  e.preventDefault();
                  setTrimEnabled((v) => !v);
                }
              }}
            >
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <span style={{ color: "var(--text-secondary)" }}>
                  <Icon name="cut" />
                </span>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 500 }}>Trim clip</div>
                  <div className="mono" style={{ fontSize: 12, color: "var(--text-muted)" }}>
                    {trimEnabled
                      ? `${fmtTime(trimStart)} – ${fmtTime(trimEnd)} · ${fmtTime(trimEnd - trimStart)}`
                      : `Full · ${fmtTime(media.duration)}`}
                  </div>
                </div>
              </div>
              <span className="sw" />
            </div>
            {trimEnabled && (
              <TrimPlayer
                media={media}
                start={trimStart}
                end={trimEnd}
                onChangeRange={(a, b) => {
                  setTrimStart(a);
                  setTrimEnd(b);
                }}
                onToast={onToast}
              />
            )}
          </div>
        )}
      </div>

      <div className="foot">
        <div className="sum mono">
          {buildSpecSummary({
            mode,
            format: currentFormat,
            quality: currentQuality,
            embedMetadata: embedMeta,
            trim: trimEnabled,
            start: trimStart,
            end: trimEnd,
            duration: media.duration,
          })}
        </div>
        <button type="button" className="btn primary" disabled={submitting} onClick={handleAction}>
          {mode === "thumb" ? (
            <>
              <Icon name="dl" />
              Download thumbnail
            </>
          ) : submitting ? (
            "Queueing…"
          ) : (
            "Collapse & queue"
          )}
        </button>
      </div>
    </section>
  );
}
