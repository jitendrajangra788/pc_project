"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import "../css/cms-admin.css";

export default function AdminLoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("admin@skypc.in");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const callbackUrl = params.get("callbackUrl") || "/admin";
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
    window.location.assign(callbackUrl.startsWith("/") ? callbackUrl : "/admin");
  }

  return (
    <div className="cms-login">
      <aside className="cms-login-visual" aria-hidden="true">
        <div className="cms-login-hero">
          <img className="cms-login-hero-laptop" src="/images/laptop-repair.jpg" alt="" />
          <span className="cms-login-orb cms-login-orb-a" />
          <span className="cms-login-orb cms-login-orb-b" />
          <span className="cms-login-orb cms-login-orb-c" />
          <div className="cms-login-chip cms-login-chip-a">Signed</div>
          <div className="cms-login-chip cms-login-chip-b">Secure</div>
          <div className="cms-login-chip cms-login-chip-c">Team access</div>
        </div>
      </aside>

      <div className="cms-login-panel">
        <form className="cms-login-card" onSubmit={onSubmit}>
          <div className="cms-login-brand">
            <img src="/images/logo.png" alt="" />
            <div>
              <strong>SKYPC CMS</strong>
            </div>
          </div>

          <h1>Sign in</h1>

          <button type="button" className="cms-login-oauth" disabled>
            <span>G</span>
            Sign in with Google
          </button>
          <button type="button" className="cms-login-oauth" disabled>
            <span>S</span>
            Sign in with SSO
          </button>

          <div className="cms-login-divider"><span>Use email</span></div>

          {error ? <p className="cms-error" role="alert">{error}</p> : null}

          <label className="cms-field">
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="E-mail"
              required
            />
          </label>

          <label className="cms-field">
            <div className="cms-password-wrap">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Password"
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
            {loading ? "Signing in…" : "Continue"}
          </button>

          <div className="cms-login-footer">
            <a href="/">Back to website</a>
            <span>Secure admin access</span>
          </div>
        </form>
      </div>
    </div>
  );
}
