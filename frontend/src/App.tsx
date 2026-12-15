import { useEffect, useState } from "react";
import { apiFetch } from "./api/client";
import { BackgroundField } from "./components/BackgroundField";
import { Header } from "./components/Header";
import { IconSprite } from "./components/Icons";
import { LockScreen } from "./components/LockScreen";
import type { HealthResponse } from "./types";

export function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [locked, setLocked] = useState(false);

  const loadHealth = async () => {
    const h = await apiFetch<HealthResponse>("/api/health");
    setHealth(h);
    setLocked(Boolean(h.auth_required && !h.authenticated));
  };

  useEffect(() => {
    loadHealth().catch(() => {});
  }, []);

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
            onOpenSettings={() => {}}
            onLogout={logout}
          />
          <main>
            <h1>Drop a link. Collapse the stream.</h1>
            <p className="lede">
              Distill YouTube, TikTok and web media into clean MP4, MP3 or frame-exact clips,
              processed on your own machine. Zero ads. Zero cloud.
            </p>
            <footer>
              <span>Collapse. Heavy streams, distilled locally</span>
              <span className="mono">v{health?.version || "0.1.0"}</span>
            </footer>
          </main>
        </>
      )}
    </>
  );
}
