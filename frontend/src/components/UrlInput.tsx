import { FormEvent, useRef } from "react";
import { readClipboardText } from "../api/client";
import { Icon } from "./Icons";

interface UrlInputProps {
  value: string;
  loading: boolean;
  error: { title: string; message: string; isBotCheck?: boolean } | null;
  onChange: (val: string) => void;
  onInspect: (url: string) => void;
  onClear: () => void;
  onOpenSettings: () => void;
  onToast: (msg: string) => void;
}

export function UrlInput({
  value,
  loading,
  error,
  onChange,
  onInspect,
  onClear,
  onOpenSettings,
  onToast,
}: UrlInputProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handlePaste = async () => {
    const clip = await readClipboardText();
    if (clip) {
      onChange(clip);
    } else {
      inputRef.current?.focus();
      onToast("Paste directly in the field (HTTP LAN mode)");
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onInspect(value.trim());
  };

  return (
    <>
      <form className="urlbox" onSubmit={handleSubmit} autoComplete="off">
        <input
          ref={inputRef}
          id="url"
          type="text"
          inputMode="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste a YouTube, TikTok or X link"
          aria-label="Media URL"
          spellCheck={false}
        />
        {!value ? (
          <button type="button" className="btn quiet" onClick={handlePaste}>
            <Icon name="paste" />
            Paste
          </button>
        ) : (
          <button
            type="button"
            className="btn quiet"
            onClick={() => {
              onClear();
              inputRef.current?.focus();
            }}
            aria-label="Clear"
          >
            <Icon name="x" />
          </button>
        )}
        <button type="submit" className="btn primary" disabled={loading}>
          <Icon name="search" />
          {loading ? "Inspecting…" : "Inspect"}
        </button>
      </form>

      {error && (
        <div className="alert" role="alert">
          <Icon name="alert" />
          <div>
            <b>{error.title}</b>
            <p>{error.message}</p>
            {error.isBotCheck && (
              <div className="acts">
                <button type="button" className="btn primary sm" onClick={onOpenSettings}>
                  Open settings
                </button>
                <button type="button" className="btn ghost sm" onClick={() => onInspect(value.trim())}>
                  Retry
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {loading && (
        <div className="skel" aria-hidden="true">
          <div className="sk" style={{ width: 176, aspectRatio: "16/9" }} />
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
            <div className="sk" style={{ height: 20, width: "80%" }} />
            <div className="sk" style={{ height: 14, width: "40%" }} />
            <div className="sk" style={{ height: 14, width: "60%" }} />
          </div>
        </div>
      )}
    </>
  );
}
