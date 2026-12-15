import { useEffect, useState } from "react";
import { apiFetch, ApiError } from "./api/client";
import { BackgroundField } from "./components/BackgroundField";
import { Composer } from "./components/Composer";
import { Header } from "./components/Header";
import { Icon, IconSprite } from "./components/Icons";
import { LockScreen } from "./components/LockScreen";
import { UrlInput } from "./components/UrlInput";
import type { HealthResponse, InspectMedia } from "./types";

export function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [locked, setLocked] = useState(false);
  const [urlVal, setUrlVal] = useState("");
  const [inspecting, setInspecting] = useState(false);
  const [inspectErr, setInspectErr] = useState<{ title: string; message: string; isBotCheck?: boolean } | null>(null);
  const [media, setMedia] = useState<InspectMedia | null>(null);
  const [toastMsg, setToastMsg] = useState("");

  const toast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((cur) => (cur === msg ? "" : cur)), 2400);
  };

  const loadHealth = async () => {
    const h = await apiFetch<HealthResponse>("/api/health");
    setHealth(h);
    setLocked(Boolean(h.auth_required && !h.authenticated));
  };

  useEffect(() => {
    loadHealth().catch(() => {});
  }, []);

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

  const logout = async () => {
    await apiFetch("/api/auth/logout", { method: "POST" });
    setLocked(true);
  };

  return (
    <>
      <IconSprite />
      <BackgroundField activeJobs={0} />
      {locked ? (
        <LockScreen onUnlocked={() => loadHealth()} />
      ) : (
        <>
          <Header
            ytdlpVersion={health?.ytdlp_version}
            storageLabel="0.0 / 10 GB"
            degraded={health?.engine_status === "degraded"}
            updateAvailable={health?.update_available}
            authRequired={Boolean(health?.auth_required)}
            onOpenSettings={() => toast("Settings drawer coming in Slice 5")}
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
              onOpenSettings={() => toast("Settings drawer coming in Slice 5")}
              onToast={toast}
            />
            {media && (
              <Composer
                media={media}
                onSubmit={async () => {
                  toast("Queue coming in Slice 3");
                }}
                onDismiss={() => {
                  setMedia(null);
                  setUrlVal("");
                }}
                onToast={toast}
              />
            )}
            <footer>
              <span>Collapse. Heavy streams, distilled locally</span>
              <span className="mono">v{health?.version || "0.2.0"}</span>
            </footer>
          </main>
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
