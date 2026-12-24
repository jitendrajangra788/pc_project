"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const METHODS = [
  { key: "UPI", label: "UPI" },
  { key: "CASH", label: "Cash" },
  { key: "CARD", label: "Card" },
  { key: "ONLINE", label: "Online" }
];

const STATUSES = [
  { key: "SUCCESS", label: "Paid (Complete)" },
  { key: "PENDING", label: "Pending" },
  { key: "REFUNDED", label: "Refunded" },
  { key: "FAILED", label: "Failed" }
];

function extractDefaultAmount(issue, plan) {
  const m = String(`${issue || ""} ${plan || ""}`).match(/₹\s?([0-9,]+(?:\.[0-9]+)?)/);
  return m ? m[1].replace(/,/g, "") : "";
}

function formatRupees(value) {
  const num = Number(String(value ?? "").replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(num) || num <= 0) return String(value || "");
  return `₹${num.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

function methodLabel(method) {
  const key = String(method || "UPI").toUpperCase();
  if (key === "CASH") return "Cash";
  if (key === "CARD") return "Card";
  if (key === "ONLINE") return "Online";
  return "UPI";
}

function statusPillInfo(status) {
  const key = String(status || "PENDING").toUpperCase();
  if (key === "SUCCESS" || key === "PAID") return { cls: "is-paid", label: "PAID" };
  if (key === "REFUNDED") return { cls: "is-refunded", label: "REFUNDED" };
  if (key === "FAILED") return { cls: "is-failed", label: "FAILED" };
  return { cls: "is-pending", label: "PENDING" };
}

export default function BookingPaymentControl({ booking, initialPayment }) {
  const router = useRouter();
  const [payment, setPayment] = useState(initialPayment || null);
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(
    initialPayment?.amount
      ? String(initialPayment.amount).replace(/[^0-9.]/g, "")
      : extractDefaultAmount(booking.issue, booking.plan)
  );
  const [method, setMethod] = useState(String(initialPayment?.method || "UPI").toUpperCase());
  const [status, setStatus] = useState(String(initialPayment?.status || "SUCCESS").toUpperCase());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSave(e) {
    e.preventDefault();
    const clean = String(amount || "").replace(/[^0-9.]/g, "").trim();
    if (!clean || Number(clean) <= 0) {
      setError("Enter a valid amount in ₹");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/cms/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          bookingId: booking.id,
          amount: clean,
          method,
          status
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not save payment");
      if (data.item) setPayment(data.item);
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(err.message || "Could not save payment");
    } finally {
      setBusy(false);
    }
  }

  const pill = payment ? statusPillInfo(payment.status) : null;

  return (
    <>
      <button
        type="button"
        className={`bk-btn bk-btn-pay ${pill ? pill.cls : ""}`}
        onClick={() => {
          setError("");
          setOpen(true);
        }}
      >
        {payment ? (
          <>
            <span className={`bk-pay-dot ${pill.cls}`} aria-hidden="true" />
            {pill.label === "PAID" ? "Paid" : pill.label.charAt(0) + pill.label.slice(1).toLowerCase()} ·{" "}
            {methodLabel(payment.method)} · {formatRupees(payment.amount)}
          </>
        ) : (
          "₹ Record payment"
        )}
      </button>

      {open ? (
        <div
          className="bk-pay-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Record booking payment"
          onClick={(e) => {
            if (e.target === e.currentTarget && !busy) setOpen(false);
          }}
        >
          <form className="bk-pay-modal" onSubmit={handleSave}>
            <div className="bk-pay-modal-head">
              <div>
                <strong>{payment ? "Update payment" : "Record payment"}</strong>
                <p>
                  {booking.name} · {[booking.service, booking.device].filter(Boolean).join(" · ")}
                </p>
              </div>
              <button
                type="button"
                className="bk-pay-close"
                aria-label="Close"
                disabled={busy}
                onClick={() => setOpen(false)}
              >
                ×
              </button>
            </div>

            <label className="bk-pay-field">
              <span>Amount (₹)</span>
              <input
                type="number"
                min="1"
                step="1"
                required
                placeholder="e.g. 1499"
                value={amount}
                disabled={busy}
                onChange={(e) => setAmount(e.target.value)}
              />
            </label>

            <div className="bk-pay-field">
              <span>Payment method</span>
              <div className="bk-pay-pills">
                {METHODS.map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    disabled={busy}
                    className={method === m.key ? "is-on" : ""}
                    onClick={() => setMethod(m.key)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bk-pay-field">
              <span>Payment status</span>
              <div className="bk-pay-pills">
                {STATUSES.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    disabled={busy}
                    className={status === s.key ? "is-on" : ""}
                    onClick={() => setStatus(s.key)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {error ? <p className="bk-pay-err">{error}</p> : null}

            <div className="bk-pay-foot">
              <button
                type="button"
                className="bk-btn"
                disabled={busy}
                onClick={() => setOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="bk-pay-save" disabled={busy}>
                {busy ? "Saving…" : "Save payment"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}
