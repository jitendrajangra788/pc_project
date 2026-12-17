"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
/* Admin CSS: /css/cms-admin.css via app/admin/layout.js */

export default function AdminLoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function safeAdminCallback(raw) {
    const value = String(raw || "").trim() || "/admin";
    // Block protocol-relative //evil.com and non-admin absolute URLs.
    if (!value.startsWith("/") || value.startsWith("//")) return "/admin";
    if (!/^\/[A-Za-z0-9/_\-.?=&%]*$/.test(value)) return "/admin";
    return value;
  }

  async function onSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const callbackUrl = safeAdminCallback(params.get("callbackUrl"));
    const result = await signIn("credentials", {
      email: email.trim().toLowerCase(),
      password,
      redirect: false,
      callbackUrl
    });
    setLoading(false);
    if (result?.error) {
      setError("Invalid email or password.");
      return;
    }
    // Full navigation so the session cookie is picked up by middleware.
    window.location.assign(callbackUrl);
  }

  return (
    <div className="cms-login">
      <aside className="cms-login-visual" aria-hidden="true">
        <div className="cms-login-brand-mark">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.png?v=4" width="46" height="46" alt="SKYPC" />
          <span>
            <strong>SKYPC</strong>
            <small>Admin</small>
          </span>
        </div>
        <div className="cms-login-copy">
          <p className="cms-login-eyebrow">Partner desk</p>
          <h1>Manage Jaipur bookings &amp; site content.</h1>
          <p>One place for homepage, services, media and doorstep requests.</p>
          <ul className="cms-login-points">
            <li>Publish homepage live</li>
            <li>Update services fast</li>
            <li>Track new bookings</li>
          </ul>
        </div>
        <p className="cms-login-visual-foot">SKYPC · Durgapura, Jaipur</p>
      </aside>

      <div className="cms-login-panel">
        <form className="cms-login-card" onSubmit={onSubmit}>
          <div className="cms-login-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logo.png?v=4" width="42" height="42" alt="SKYPC" />
            <div>
              <p className="cms-login-eyebrow cms-login-eyebrow-dark">SKYPC CMS</p>
              <strong>Admin sign in</strong>
            </div>
          </div>

          <h1>Welcome back</h1>
          <p className="cms-login-lead">Sign in to publish content and manage bookings.</p>

          {error ? <p className="cms-error" role="alert">{error}</p> : null}

          <label className="cms-field">
            <span>Email</span>
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@skypc.in"
              required
            />
          </label>

          <label className="cms-field">
            <span>Password</span>
            <div className="cms-password-wrap">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter password"
                required
              />
              <button
                className="cms-password-toggle"
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </label>

          <button className="cms-btn cms-btn-primary cms-login-submit" type="submit" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>

          <div className="cms-login-footer">
            <a href="/">← Back to website</a>
            <span>Secure admin access</span>
          </div>
        </form>
      </div>
    </div>
  );
}
