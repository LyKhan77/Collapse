import { useEffect, useState } from "react";
import { apiFetch, ApiError } from "./api/client";
import { BackgroundField } from "./components/BackgroundField";
import { Composer } from "./components/Composer";
import { Header } from "./components/Header";
import { Icon, IconSprite } from "./components/Icons";
import { LockScreen } from "./components/LockScreen";
import { QueueList } from "./components/QueueList";
import { SettingsDrawer } from "./components/SettingsDrawer";
import { UrlInput } from "./components/UrlInput";
import type { HealthResponse, InspectMedia, JobItem, StorageSummary } from "./types";
import { fmtBytes } from "./utils/format";

export function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [locked, setLocked] = useState(false);
  const [urlVal, setUrlVal] = useState("");
  const [inspecting, setInspecting] = useState(false);
  const [inspectErr, setInspectErr] = useState<{ title: string; message: string; isBotCheck?: boolean } | null>(null);
  const [media, setMedia] = useState<InspectMedia | null>(null);
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [storage, setStorage] = useState<StorageSummary>({
    used_bytes: 0,
    quota_bytes: 10 * 1024 * 1024 * 1024,
    ttl_hours: 6,
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const toast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((cur) => (cur === msg ? "" : cur)), 2400);
  };

  const loadWorkspace = async () => {
    const h = await apiFetch<HealthResponse>("/api/health");
    setHealth(h);
    const isLocked = Boolean(h.auth_required && !h.authenticated);
    setLocked(isLocked);
    if (!isLocked) {
      const data = await apiFetch<{ jobs: JobItem[]; storage: StorageSummary }>("/api/jobs");
      setJobs(data.jobs);
      setStorage(data.storage);
    }
  };

  useEffect(() => {
    loadWorkspace().catch(() => {});
  }, []);

  useEffect(() => {
    if (locked) return;
    const es = new EventSource("/api/events");
    es.addEventListener("job.updated", (ev) => {
      const item = JSON.parse((ev as MessageEvent).data) as JobItem;
      setJobs((prev) => {
        const idx = prev.findIndex((j) => j.id === item.id);
        if (idx === -1) return [item, ...prev];
        const next = [...prev];
        next[idx] = item;
        return next;
      });
    });
    es.addEventListener("job.deleted", (ev) => {
      const { id } = JSON.parse((ev as MessageEvent).data) as { id: string };
      setJobs((prev) => prev.filter((j) => j.id !== id));
    });
    es.addEventListener("storage.updated", (ev) => {
      setStorage(JSON.parse((ev as MessageEvent).data) as StorageSummary);
    });
    return () => es.close();
  }, [locked]);

  const inspect = async (rawUrl: string) => {
    if (!rawUrl) {
      setInspectErr({ title: "Enter a link first", message: "Paste a video URL above." });
      return;
    }
    setInspecting(true);
    setInspectErr(null);
    setMedia(null);
    try {
      const data = await apiFetch<InspectMedia>("/api/inspect", {
        method: "POST",
        body: JSON.stringify({ url: rawUrl }),
      });
      setMedia(data);
    } catch (err) {
      if (err instanceof ApiError) {
        setInspectErr({
          title: err.code === "BOT_CHECK" ? "YouTube asked to confirm you are not a bot" : "Inspection failed",
          message: err.message,
          isBotCheck: err.code === "BOT_CHECK",
        });
      } else {
        setInspectErr({ title: "Inspection failed", message: "Could not reach server." });
      }
    } finally {
      setInspecting(false);
    }
  };

  const enqueueJob = async (payload: Parameters<typeof Composer>[0]["onSubmit"] extends (p: infer P) => Promise<void> ? P : never) => {
    await apiFetch("/api/jobs", { method: "POST", body: JSON.stringify(payload) });
    toast("Added to queue");
  };

  const logout = async () => {
    await apiFetch("/api/auth/logout", { method: "POST" });
    setLocked(true);
  };

  const activeJobs = jobs.filter((j) => j.status === "downloading" || j.status === "encoding").length;
  const storageLabel = `${fmtBytes(storage.used_bytes)} / ${fmtBytes(storage.quota_bytes)}`;

  return (
    <>
      <IconSprite />
      <BackgroundField activeJobs={activeJobs} />
      {locked ? (
        <LockScreen onUnlocked={() => loadWorkspace()} />
      ) : (
        <>
          <Header
            ytdlpVersion={health?.ytdlp_version}
            storageLabel={storageLabel}
            degraded={health?.engine_status === "degraded"}
            updateAvailable={health?.update_available}
            authRequired={Boolean(health?.auth_required)}
            onOpenSettings={() => setSettingsOpen(true)}
            onLogout={logout}
          />
          <main>
            <h1>Drop a link. Collapse the stream.</h1>
            <p className="lede">
              Distill YouTube, TikTok and web media into clean MP4, MP3 or frame-exact clips,
              processed on your own machine. Zero ads. Zero cloud.
            </p>
            <UrlInput
              value={urlVal}
              loading={inspecting}
              error={inspectErr}
              onChange={setUrlVal}
              onInspect={inspect}
              onClear={() => {
                setUrlVal("");
                setInspectErr(null);
                setMedia(null);
              }}
              onOpenSettings={() => setSettingsOpen(true)}
              onToast={toast}
            />
            {media && (
              <Composer
                media={media}
                onSubmit={enqueueJob}
                onDismiss={() => {
                  setMedia(null);
                  setUrlVal("");
                }}
                onToast={toast}
              />
            )}
            <QueueList
              jobs={jobs}
              ttlHours={storage.ttl_hours}
              onCancelOrDelete={async (id) => {
                await apiFetch(`/api/jobs/${id}`, { method: "DELETE" });
                toast("Removed");
              }}
              onRetry={async (id) => {
                await apiFetch(`/api/jobs/${id}/retry`, { method: "POST" });
                toast("Retrying job");
              }}
              onClearFinished={async () => {
                await apiFetch("/api/jobs/completed", { method: "DELETE" });
                toast("Cleared finished");
              }}
              onToast={toast}
            />
            <footer>
              <span>Collapse. Heavy streams, distilled locally</span>
              <span className="mono">v{health?.version || "0.5.0"}</span>
            </footer>
          </main>
          <SettingsDrawer
            open={settingsOpen}
            onClose={() => setSettingsOpen(false)}
            onToast={toast}
            onChanged={() => {
              void loadWorkspace().catch(() => {});
            }}
          />
        </>
      )}
      <div className={`toast ${toastMsg ? "on" : ""}`} role="status" aria-live="polite">
        {toastMsg && (
          <>
            <Icon name="check" />
            <span>{toastMsg}</span>
          </>
        )}
      </div>
    </>
  );
}
