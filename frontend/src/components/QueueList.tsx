import { copyTextWithFallback } from "../api/client";
import type { JobItem } from "../types";
import { fmtBytes, fmtTime } from "../utils/format";
import { Icon } from "./Icons";

interface QueueListProps {
  jobs: JobItem[];
  ttlHours: number;
  onCancelOrDelete: (id: string) => void;
  onRetry: (id: string) => void;
  onClearFinished: () => void;
  onToast: (msg: string) => void;
}

function fmtExpiry(expiresAt: number | null): string {
  if (!expiresAt) return "";
  const rem = Math.max(0, expiresAt - Math.floor(Date.now() / 1000));
  const h = Math.floor(rem / 3600);
  const m = Math.floor((rem % 3600) / 60);
  return `Expires in ${h}h ${String(m).padStart(2, "0")}m`;
}

export function QueueList({
  jobs,
  ttlHours,
  onCancelOrDelete,
  onRetry,
  onClearFinished,
  onToast,
}: QueueListProps) {
  const hasFinished = jobs.some((j) => ["ready", "failed", "cancelled"].includes(j.status));

  return (
    <>
      <div className="qh">
        <h3>Queue &amp; recent</h3>
        <div className="r">
          <span className="mono" id="ttlNote">
            Auto-cleans in {ttlHours}h
          </span>
          {hasFinished && (
            <button type="button" className="btn quiet sm" onClick={onClearFinished}>
              Clear finished
            </button>
          )}
        </div>
      </div>

      {!jobs.length ? (
        <div className="empty">
          <b>Nothing here yet</b>
          Finished files stay on the server for {ttlHours}h so you can download them again, then they are deleted.
        </div>
      ) : (
        <div>
          {jobs.map((j) => {
            const active = j.status === "downloading" || j.status === "encoding";
            const ind = j.status === "encoding";
            const trimTag =
              j.trim_start !== null && j.trim_end !== null
                ? `${fmtTime(j.trim_start)}–${fmtTime(j.trim_end)}`
                : null;
            return (
              <div className="job" key={j.id}>
                <div className="jicon">
                  <Icon name={j.mode === "audio" ? "music" : "video"} />
                </div>
                <div className="jb">
                  <div className="jt">{j.title}</div>
                  <div className="jm">
                    <span className="t mono">
                      {j.format.replace("_", " ").toUpperCase()}
                      {j.mode === "video_only" ? " · no audio" : ""}
                    </span>
                    <span className="t mono">{j.quality}</span>
                    {trimTag && <span className="t mono">{trimTag}</span>}
                    {j.status === "ready" && (
                      <>
                        {j.file_size ? <span className="mono">{fmtBytes(j.file_size)}</span> : null}
                        <span className="mono">{fmtExpiry(j.expires_at)}</span>
                      </>
                    )}
                    {j.status === "downloading" && (
                      <>
                        <span className="mono">{Math.round(j.progress)}%</span>
                        {j.speed && <span className="mono">{j.speed}</span>}
                        {j.eta !== null && <span className="mono">ETA {j.eta}s</span>}
                      </>
                    )}
                    {j.status === "queued" && <span>Queued · waiting for slot</span>}
                    {j.status === "encoding" && <span>Encoding · ffmpeg</span>}
                    {j.status === "failed" && <span className="err">{j.error_message || "Failed"}</span>}
                  </div>
                  {(active || j.status === "queued") && (
                    <div className={`bar ${ind ? "ind" : ""}`}>
                      <i style={{ width: `${j.status === "queued" ? 0 : j.progress}%` }} />
                    </div>
                  )}
                </div>
                <div className="ja">
                  {j.status === "ready" ? (
                    <>
                      <a className="btn primary sm" href={`/files/${j.id}`} download={j.file_name || undefined}>
                        <Icon name="dl" />
                        Download
                      </a>
                      <button
                        type="button"
                        className="ibtn"
                        aria-label="Copy link"
                        title="Copy link"
                        onClick={async () => {
                          await copyTextWithFallback(`${window.location.origin}/files/${j.id}`);
                          onToast("Link copied");
                        }}
                      >
                        <Icon name="link" />
                      </button>
                      <button
                        type="button"
                        className="ibtn"
                        aria-label="Delete"
                        title="Delete"
                        onClick={() => onCancelOrDelete(j.id)}
                      >
                        <Icon name="trash" />
                      </button>
                    </>
                  ) : j.status === "failed" || j.status === "cancelled" ? (
                    <>
                      <button type="button" className="btn ghost sm" onClick={() => onRetry(j.id)}>
                        <Icon name="refresh" />
                        Retry
                      </button>
                      <button
                        type="button"
                        className="ibtn"
                        aria-label="Delete"
                        title="Delete"
                        onClick={() => onCancelOrDelete(j.id)}
                      >
                        <Icon name="trash" />
                      </button>
                    </>
                  ) : (
                    <button type="button" className="btn ghost sm" onClick={() => onCancelOrDelete(j.id)}>
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
