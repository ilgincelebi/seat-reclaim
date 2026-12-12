"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function BulkNudgeButton({ count }: { count: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function nudgeAll() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/actions/bulk", { method: "POST" });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "We couldn't nudge those seats — nothing was changed. Please try again.");
        return;
      }
      router.refresh();
    } catch {
      setError("We couldn't nudge those seats — nothing was changed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" className="btn btn-light" disabled={busy || count === 0} onClick={nudgeAll}>
        {busy ? "Nudging…" : `Nudge all idle (${count})`}
      </button>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
