import { CollapseLogo, Icon } from "./Icons";

interface HeaderProps {
  ytdlpVersion?: string;
  storageLabel: string;
  degraded?: boolean;
  updateAvailable?: boolean;
  authRequired: boolean;
  onOpenSettings: () => void;
  onLogout: () => void;
}

export function Header({
  ytdlpVersion,
  storageLabel,
  degraded,
  updateAvailable,
  authRequired,
  onOpenSettings,
  onLogout,
}: HeaderProps) {
  return (
    <header className="top">
      <div className="brand">
        <CollapseLogo size={26} />
        collapse
      </div>
      <div className="top-r">
        <button className="pill" onClick={onOpenSettings} aria-label="Open server settings">
          <span className={`dot ${degraded ? "warn" : ""}`} />
          <span className="mono hide-s">
            yt-dlp {ytdlpVersion || "—"}
            {updateAvailable ? " · update" : ""}
          </span>
          <span className="sep hide-s">/</span>
          <span className="mono">{storageLabel}</span>
        </button>
        {authRequired && (
          <button className="ibtn" onClick={onLogout} aria-label="Lock instance" title="Lock instance">
            <Icon name="lock" />
          </button>
        )}
      </div>
    </header>
  );
}
