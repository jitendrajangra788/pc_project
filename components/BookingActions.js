"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function BookingActions({ id, status }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function update(next) {
    setBusy(true);
    const response = await fetch("/api/cms/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: next })
    });
    setBusy(false);
    if (!response.ok) return;
    router.refresh();
  }

  async function remove() {
    if (!window.confirm("Delete this booking permanently?")) return;
    setBusy(true);
    const response = await fetch(`/api/cms/bookings?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    setBusy(false);
    if (!response.ok) return;
    router.refresh();
  }

  return (
    <div className="cms-actions">
      {status !== "DONE" ? (
        <button className="cms-btn cms-btn-primary" type="button" disabled={busy} onClick={() => update("DONE")} style={{ minHeight: 34, padding: "0 12px" }}>
          Done
        </button>
      ) : (
        <button className="cms-btn cms-btn-ghost" type="button" disabled={busy} onClick={() => update("NEW")} style={{ minHeight: 34, padding: "0 12px" }}>
          Reopen
        </button>
      )}
      {status !== "CANCELLED" ? (
        <button className="cms-btn cms-btn-ghost" type="button" disabled={busy} onClick={() => update("CANCELLED")} style={{ minHeight: 34, padding: "0 12px" }}>
          Cancel
        </button>
      ) : null}
      <button className="cms-btn cms-btn-danger" type="button" disabled={busy} onClick={remove} style={{ minHeight: 34, padding: "0 12px" }}>
        Delete
      </button>
    </div>
  );
}
