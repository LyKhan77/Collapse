import { useState, FormEvent } from "react";
import { apiFetch, ApiError } from "../api/client";
import { CollapseLogo } from "./Icons";

export function LockScreen({ onUnlocked }: { onUnlocked: () => void }) {
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await apiFetch("/api/auth/login", { method: "POST", body: JSON.stringify({ password: pw }) });
      onUnlocked();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to unlock.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="lock">
      <form onSubmit={submit}>
        <CollapseLogo size={40} />
        <h2>Private instance</h2>
        <input
          type="password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          placeholder="Access password"
          aria-label="Access password"
          autoFocus
        />
        {error && <div className="err" role="alert">{error}</div>}
        <button className="btn primary" type="submit" disabled={busy}>
          {busy ? "Unlocking…" : "Unlock"}
        </button>
      </form>
    </div>
  );
}
