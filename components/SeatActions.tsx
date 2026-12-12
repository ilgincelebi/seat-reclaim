"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ActionType } from "@/lib/seats";

export default function SeatActions({
  seatId,
  reclaimEnabled = false,
}: {
  seatId: string;
  reclaimEnabled?: boolean;
}) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<ActionType | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(action: ActionType) {
    setBusy(action);
    setError(null);
    try {
      const res = await fetch("/api/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seatId, action, note }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "We couldn't save that — nothing was changed. Please try again.");
        return;
      }
      setNote("");
      router.refresh();
    } catch {
      setError("We couldn't save that — nothing was changed. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="actions-cell">
      <input
        type="text"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Optional note"
        aria-label="Optional note"
        maxLength={500}
        className="note-input"
      />
      <div className="actions-buttons">
        <button type="button" className="btn btn-secondary" disabled={busy !== null} onClick={() => submit("nudge")}>
          {busy === "nudge" ? "Saving…" : "Nudge"}
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={busy !== null || !reclaimEnabled}
          title={reclaimEnabled ? undefined : "Nudge first. Reclaim unlocks after a nudge with no activity since."}
          onClick={() => submit("reclaim")}
        >
          {busy === "reclaim" ? "Saving…" : "Reclaim seat"}
        </button>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
