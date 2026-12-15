import { useEffect, useRef, useState } from "react";
import { apiFetch, ApiError } from "../api/client";
import type { EngineStatus, ServerSettings } from "../types";
import { fmtBytes } from "../utils/format";
import { Icon } from "./Icons";

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  onToast: (msg: string) => void;
  onChanged: () => void;
}

export function SettingsDrawer({ open, onClose, onToast, onChanged }: SettingsDrawerProps) {
  const [settings, setSettings] = useState<ServerSettings | null>(null);
  const [engine, setEngine] = useState<EngineStatus | null>(null);
  const [busy, setBusy] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);

  const load = async () => {
    const [s, e] = await Promise.all([
      apiFetch<ServerSettings>("/api/settings"),
      apiFetch<EngineStatus>("/api/engine/status"),
    ]);
    setSettings(s);
    setEngine(e);
  };

  useEffect(() => {
    if (open) void load().catch(() => {});
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const checkUpdate = async () => {
    setBusy("check");
    try {
      const e = await apiFetch<EngineStatus>("/api/engine/check-update", { method: "POST" });
      setEngine(e);
      onChanged();
      onToast(e.update_available ? `Update available: ${e.latest_version}` : "yt-dlp is up to date");
    } finally {
      setBusy("");
    }
  };

  const applyUpdate = async () => {
    setBusy("update");
    try {
      const e = await apiFetch<EngineStatus>("/api/engine/update", { method: "POST" });
      setEngine(e);
      onChanged();
      onToast(`Updated yt-dlp to ${e.installed_version}`);
    } catch (err) {
      onToast(err instanceof ApiError ? err.message : "Update failed");
    } finally {
      setBusy("");
    }
  };

  const rollback = async () => {
    setBusy("rollback");
    try {
      const e = await apiFetch<EngineStatus>("/api/engine/update", { method: "DELETE" });
      setEngine(e);
      onChanged();
      onToast("Rolled back to bundled yt-dlp");
    } finally {
      setBusy("");
    }
  };

  const uploadCookies = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    await apiFetch("/api/settings/cookies", { method: "POST", body: fd });
    await load();
    onToast("Cookies uploaded");
  };

  const pct =
    settings && settings.storage_quota_bytes > 0
      ? Math.min(100, (settings.storage_used_bytes / settings.storage_quota_bytes) * 100)
      : 0;

  return (
    <>
      <div className={`scrim ${open ? "on" : ""}`} onClick={onClose} />
      <aside className={`drawer ${open ? "on" : ""}`} role="dialog" aria-modal="true" aria-labelledby="dt">
        <div className="dh">
          <h2 id="dt">Server settings</h2>
          <button type="button" className="ibtn" onClick={onClose} aria-label="Close settings">
            <Icon name="x" />
          </button>
        </div>

        <div className="db">
          <div className="sec">
            <h4>Engine &amp; local health</h4>
            <p>
              {engine?.engine_status === "degraded"
                ? "Repeated extraction failures detected. Check for a yt-dlp update or verify cookies.txt."
                : "yt-dlp runs in an isolated worker. Stats below stay 100% local."}
            </p>
            <div className="kv" style={{ marginBottom: 8 }}>
              <span className="mono">
                yt-dlp {engine?.installed_version || "—"}
                {engine?.latest_version && engine.update_available ? ` → ${engine.latest_version}` : ""}
              </span>
              <button type="button" className="btn ghost sm" disabled={busy !== ""} onClick={checkUpdate}>
                {busy === "check" ? "Checking…" : "Check for update"}
              </button>
            </div>
            {engine && (
              <div className="kv" style={{ marginBottom: 10 }}>
                <span>
                  7d: {engine.stats_7d.succeeded}/{engine.stats_7d.total} ok ·{" "}
                  <strong style={{ color: engine.engine_status === "degraded" ? "var(--danger)" : "var(--text-primary)" }}>
                    {engine.engine_status}
                  </strong>
                </span>
                {engine.overlay_active && <span className="mono">overlay</span>}
              </div>
            )}
            {engine?.self_update_enabled ? (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button type="button" className="btn primary sm" disabled={busy !== ""} onClick={applyUpdate}>
                  {busy === "update" ? "Updating…" : "Update yt-dlp"}
                </button>
                {engine.overlay_active && (
                  <button type="button" className="btn ghost sm" disabled={busy !== ""} onClick={rollback}>
                    Rollback
                  </button>
                )}
              </div>
            ) : (
              <p style={{ margin: 0, fontSize: 12, color: "var(--text-muted)" }}>
                Set <span className="mono">ENABLE_SELF_UPDATE=true</span> or pull a newer image to update yt-dlp from UI.
              </p>
            )}
          </div>

          <div className="sec">
            <h4>YouTube cookies</h4>
            <p>Datacenter IPs often hit bot-check. Upload a Netscape cookies.txt exported from your browser.</p>
            <input
              ref={fileRef}
              type="file"
              accept=".txt,text/plain"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void uploadCookies(f);
                e.target.value = "";
              }}
            />
            <div className="kv">
              <span>{settings?.cookies_configured ? "Active · cookies.txt" : "Not configured"}</span>
              {settings?.cookies_configured ? (
                <button
                  type="button"
                  className="btn ghost sm"
                  onClick={async () => {
                    await apiFetch("/api/settings/cookies", { method: "DELETE" });
                    await load();
                    onToast("Cookies removed");
                  }}
                >
                  Remove
                </button>
              ) : (
                <button type="button" className="btn ghost sm" onClick={() => fileRef.current?.click()}>
                  Upload cookies.txt
                </button>
              )}
            </div>
          </div>

          <div className="sec">
            <h4>Storage &amp; auto-cleanup</h4>
            <div className="stor">
              <i style={{ width: `${pct}%` }} />
            </div>
            <div className="kv" style={{ marginBottom: 14 }}>
              <span className="mono">
                {settings ? `${fmtBytes(settings.storage_used_bytes)} of ${fmtBytes(settings.storage_quota_bytes)}` : "—"}
              </span>
              <button
                type="button"
                className="btn ghost sm"
                onClick={async () => {
                  await apiFetch("/api/settings/purge", { method: "POST" });
                  await load();
                  onChanged();
                  onToast("Cache purged");
                }}
              >
                Purge cache
              </button>
            </div>
            <div className="lbl" style={{ marginBottom: 8 }}>
              Keep files for
            </div>
            <div className="opts">
              {[1, 6, 24].map((h) => (
                <button
                  key={h}
                  type="button"
                  className="opt"
                  aria-pressed={settings?.ttl_hours === h}
                  onClick={async () => {
                    await apiFetch("/api/settings", {
                      method: "PATCH",
                      body: JSON.stringify({ ttl_hours: h }),
                    });
                    await load();
                    onChanged();
                    onToast(`Files kept for ${h}h`);
                  }}
                >
                  {h}h
                </button>
              ))}
            </div>
          </div>

          <div className="sec">
            <h4>Concurrency</h4>
            <p>
              Limits CPU and RAM use during transcodes. Set in <span className="mono">MAX_JOBS</span>.
            </p>
            <div className="kv">
              <span>Parallel jobs</span>
              <span className="mono">{settings?.max_jobs ?? 2}</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
