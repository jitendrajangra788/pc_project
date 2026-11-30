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
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false
    });
    setLoading(false);
    if (result?.error) {
      setError("Invalid email or password.");
      return;
    }
    router.replace(params.get("callbackUrl") || "/admin");
    router.refresh();
  }

  return (
    <div className="cms-login">
      <aside className="cms-login-visual" aria-hidden="true">
        <p className="cms-kicker" style={{ color: "rgba(255,255,255,0.7)" }}>
          SKYPC partner desk
        </p>
        <h1>Run the Jaipur site like a product team.</h1>
        <p>Homepage, services, media and bookings — one clean admin built for doorstep IT work.</p>
      </aside>

      <div className="cms-login-panel">
        <form className="cms-login-card" onSubmit={onSubmit}>
          <div className="cms-login-brand">
            <img src="/images/logo.jpg" alt="" />
            <div>
              <p className="cms-kicker" style={{ margin: 0 }}>
                SKYPC CMS
              </p>
              <strong style={{ fontFamily: "Outfit, Manrope, sans-serif", letterSpacing: "-0.02em" }}>
                Sign in
              </strong>
            </div>
          </div>
          <h1>Welcome back</h1>
          <p>Use your admin account to publish content and track bookings.</p>
          {error ? <p className="cms-error">{error}</p> : null}
          <label className="cms-field">
            Email
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label className="cms-field">
            Password
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <button className="cms-btn cms-btn-primary" type="submit" disabled={loading} style={{ width: "100%" }}>
            {loading ? "Signing in…" : "Continue to dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
}
