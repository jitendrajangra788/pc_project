"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { notifyLabelForStatus, playNotifySound, unlockNotifySound } from "@/lib/notify-sound";

function Icon({ name }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true
  };
  if (name === "check") {
    return (
      <svg {...common}>
        <path d="M20 6 9 17l-5-5" />
      </svg>
    );
  }
  if (name === "reopen") {
    return (
      <svg {...common}>
        <path d="M3 12a9 9 0 1 0 3-6.7" />
        <path d="M3 4v5h5" />
      </svg>
    );
  }
  if (name === "cancel") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="m9 9 6 6M15 9l-6 6" />
      </svg>
    );
  }
  if (name === "assign") {
    return (
      <svg {...common}>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 19c1.5-3 10.5-3 12 0" />
        <path d="M16 11h5M18.5 8.5v5" />
      </svg>
    );
  }
  if (name === "confirm") {
    return (
      <svg {...common}>
        <path d="M20 6 9 17l-5-5" />
        <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

export default function BookingActions({ id, status, compact = false }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function update(next) {
    setBusy(true);
    setError("");
    await unlockNotifySound();
    const response = await fetch("/api/cms/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: next })
    });
    setBusy(false);
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setError(data?.error || "Could not update booking. Try again.");
      return;
    }
    playNotifySound(notifyLabelForStatus(next).kind);
    router.refresh();
  }

  async function remove() {
    if (!window.confirm("Delete this booking permanently?")) return;
    setBusy(true);
    setError("");
    const response = await fetch(`/api/cms/bookings?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    setBusy(false);
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setError(data?.error || "Could not delete booking. Try again.");
      return;
    }
    router.refresh();
  }

  return (
    <div className={`bk-actions ${compact ? "is-compact" : ""}`}>
      {error ? <p className="bk-actions-error" role="alert">{error}</p> : null}
      {status === "NEW" ? (
        <button className="bk-btn bk-btn-done" type="button" disabled={busy} onClick={() => update("CONFIRMED")}>
          <Icon name="confirm" />
          <span>Confirm</span>
        </button>
      ) : null}
      {status !== "DONE" && status !== "CANCELLED" && status !== "ASSIGNED" ? (
        <button className="bk-btn bk-btn-soft" type="button" disabled={busy} onClick={() => update("ASSIGNED")}>
          <Icon name="assign" />
          <span>Assign tech</span>
        </button>
      ) : null}
      {status !== "DONE" ? (
        <button className="bk-btn bk-btn-done" type="button" disabled={busy} onClick={() => update("DONE")}>
          <Icon name="check" />
          <span>Done</span>
        </button>
      ) : (
        <button className="bk-btn bk-btn-soft" type="button" disabled={busy} onClick={() => update("NEW")}>
          <Icon name="reopen" />
          <span>Reopen</span>
        </button>
      )}
      {status !== "CANCELLED" ? (
        <button className="bk-btn bk-btn-soft" type="button" disabled={busy} onClick={() => update("CANCELLED")}>
          <Icon name="cancel" />
          <span>Cancel</span>
        </button>
      ) : null}
      <button className="bk-btn bk-btn-delete" type="button" disabled={busy} onClick={remove} aria-label="Delete booking">
        <Icon name="delete" />
        <span>Delete</span>
      </button>
    </div>
  );
}
