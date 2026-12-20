"use client";

import { useEffect, useState } from "react";

export default function AdminPasswordModal({ open, onClose, userEmail = "" }) {
  const [step, setStep] = useState("send"); // "send" | "verify" | "done"
  const [maskedPhone, setMaskedPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [debugOtp, setDebugOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    if (!open) return;
    setStep("send");
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setShowPass(false);
    setError("");
    setInfo("");
    setDebugOtp("");
  }, [open]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  useEffect(() => {
    if (!open) return undefined;
    function onKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  async function handleSendOtp(resend = false) {
    setBusy(true);
    setError("");
    setInfo("");
    try {
      const response = await fetch("/api/cms/password/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resend })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || "OTP nahi bheja ja saka.");
        return;
      }
      setMaskedPhone(data.maskedPhone || "");
      setCooldown(Number(data.cooldownSec) || 45);
      setDebugOtp(data.debugOtp || "");
      setInfo(data.message || "OTP bhej diya gaya hai.");
      setStep("verify");
    } catch {
      setError("Network error — dubara try karein.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setInfo("");
    if (otp.replace(/\D/g, "").length < 4) {
      setError("Sahi OTP daalein.");
      return;
    }
    if (newPassword.length < 6) {
      setError("Naya password kam se kam 6 characters ka hona chahiye.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Dono password match nahi kar rahe.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/cms/password/change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          otp: otp.replace(/\D/g, ""),
          newPassword,
          confirmPassword
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || "Password change nahi ho paya.");
        return;
      }
      setInfo(data.message || "Password change ho gaya hai.");
      setStep("done");
    } catch {
      setError("Network error — dubara try karein.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="cms-pw-backdrop" role="presentation" onClick={onClose}>
      <div
        className="cms-pw-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cmsPwTitle"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cms-pw-head">
          <div className="cms-pw-head-left">
            <span className="cms-pw-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
            </span>
            <div>
              <h2 id="cmsPwTitle">Change password</h2>
              {userEmail ? <p className="cms-pw-sub">{userEmail}</p> : null}
            </div>
          </div>
          <button type="button" className="cms-pw-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        {step !== "done" ? (
          <div className="cms-pw-steps" aria-label="Progress">
            <span className={`cms-pw-step${step === "send" ? " is-active" : " is-done"}`}>
              <i>1</i> Send OTP
            </span>
            <span className="cms-pw-step-line" aria-hidden="true" />
            <span className={`cms-pw-step${step === "verify" ? " is-active" : ""}`}>
              <i>2</i> New password
            </span>
          </div>
        ) : null}

        <div className="cms-pw-body">
          {error ? <div className="cms-pw-alert is-error">{error}</div> : null}
          {info && step !== "done" ? <div className="cms-pw-alert is-info">{info}</div> : null}
          {debugOtp ? (
            <div className="cms-pw-alert is-info">
              Dev OTP: <strong>{debugOtp}</strong>
            </div>
          ) : null}

          {step === "send" ? (
            <div className="cms-pw-stack">
              <div className="cms-pw-note">
                Security ke liye pehle aapke registered owner mobile number par ek 6-digit OTP bheja jayega.
              </div>
              <div className="cms-pw-actions">
                <button type="button" className="cms-btn cms-btn-ghost" onClick={onClose}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="cms-btn cms-btn-primary"
                  disabled={busy}
                  onClick={() => handleSendOtp(false)}
                >
                  {busy ? "Sending OTP…" : "Send OTP"}
                </button>
              </div>
            </div>
          ) : null}

          {step === "verify" ? (
            <form onSubmit={handleSubmit} className="cms-pw-stack">
              <div className="cms-pw-phone-pill">
                <span>OTP sent to</span>
                <strong>{maskedPhone || "registered mobile"}</strong>
              </div>

              <label className="cms-pw-field">
                <span>Enter OTP</span>
                <input
                  className="cms-pw-otp-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="• • • • • •"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 8))}
                  required
                />
              </label>

              <label className="cms-pw-field">
                <span>New password</span>
                <div className="cms-pw-input-wrap">
                  <input
                    type={showPass ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Minimum 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                  <button
                    type="button"
                    className="cms-pw-toggle"
                    onClick={() => setShowPass((v) => !v)}
                  >
                    {showPass ? "Hide" : "Show"}
                  </button>
                </div>
              </label>

              <label className="cms-pw-field">
                <span>Confirm new password</span>
                <input
                  type={showPass ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </label>

              <div className="cms-pw-actions">
                <button
                  type="button"
                  className="cms-btn cms-btn-ghost"
                  disabled={busy || cooldown > 0}
                  onClick={() => handleSendOtp(true)}
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
                </button>
                <button type="submit" className="cms-btn cms-btn-primary" disabled={busy}>
                  {busy ? "Updating…" : "Update password"}
                </button>
              </div>
            </form>
          ) : null}

          {step === "done" ? (
            <div className="cms-pw-done">
              <span className="cms-pw-done-ico" aria-hidden="true">✓</span>
              <h3>Password updated</h3>
              <p>Aapka admin password change ho gaya hai. Agli baar naye password se login karein.</p>
              <button type="button" className="cms-btn cms-btn-primary" onClick={onClose}>
                Done
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
