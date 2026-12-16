"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PaymentSettingsForm({ initial }) {
  const router = useRouter();
  const [form, setForm] = useState({
    provider: initial?.provider || "razorpay",
    keyId: initial?.keyId || "",
    keySecret: initial?.keySecret || "",
    webhookSecret: initial?.webhookSecret || "",
    enabled: Boolean(initial?.enabled),
    testMode: initial?.testMode !== false
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const response = await fetch("/api/cms/payment-settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Save failed");
      return;
    }
    setMessage("Payment settings saved");
    router.refresh();
  }

  return (
    <form className="cms-card" onSubmit={save}>
      <div className="cms-form-grid">
        <div className="cms-form-section cms-span-2">
          <p className="cms-form-section-title">Gateway</p>
          <p className="cms-form-hint">
            Razorpay Key ID + secret power the booking Pay step. Tick &quot;Enable online payments&quot;, save, then
            customers can pay UPI/card via Razorpay. You can also set <code>RAZORPAY_KEY_ID</code> /
            <code>RAZORPAY_KEY_SECRET</code> in env (env wins when both are set).
          </p>
          <div className="cms-form-grid" style={{ marginTop: 2 }}>
            <label>
              <span>Provider</span>
              <select value={form.provider} onChange={(e) => setField("provider", e.target.value)}>
                <option value="razorpay">Razorpay</option>
                <option value="cash">Cash / COD</option>
                <option value="upi">UPI manual</option>
              </select>
            </label>
            <label>
              <span>Key ID</span>
              <input
                value={form.keyId}
                onChange={(e) => setField("keyId", e.target.value)}
                placeholder="rzp_test_…"
                autoComplete="off"
              />
            </label>
            <label>
              <span>Key secret</span>
              <input
                type="password"
                value={form.keySecret}
                onChange={(e) => setField("keySecret", e.target.value)}
                placeholder="••••••••"
                autoComplete="new-password"
              />
            </label>
            <label>
              <span>Webhook secret</span>
              <input
                type="password"
                value={form.webhookSecret}
                onChange={(e) => setField("webhookSecret", e.target.value)}
                placeholder="••••••••"
                autoComplete="new-password"
              />
            </label>
          </div>
        </div>

        <div className="cms-form-section cms-span-2">
          <p className="cms-form-section-title">Modes</p>
          <label className="cms-check-row">
            <input type="checkbox" checked={form.enabled} onChange={(e) => setField("enabled", e.target.checked)} />
            <span>Enable online payments</span>
          </label>
          <label className="cms-check-row">
            <input type="checkbox" checked={form.testMode} onChange={(e) => setField("testMode", e.target.checked)} />
            <span>Test mode (sandbox keys)</span>
          </label>
        </div>
      </div>

      {message ? <p className="cms-success" style={{ marginTop: 16 }}>{message}</p> : null}
      {error ? <p className="cms-error" style={{ marginTop: 16 }}>{error}</p> : null}

      <div className="cms-actions" style={{ justifyContent: "flex-start", marginTop: 16 }}>
        <button type="submit" className="cms-btn cms-btn-primary" disabled={busy}>
          {busy ? "Saving…" : "Save settings"}
        </button>
      </div>
    </form>
  );
}
