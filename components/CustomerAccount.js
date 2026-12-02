"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function maskPhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "").slice(-10);
  if (digits.length !== 10) return phone || "";
  return `${digits.slice(0, 2)}******${digits.slice(-2)}`;
}

function formatWhen(value) {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date(value));
  } catch {
    return String(value || "");
  }
}

function statusTone(status) {
  const key = String(status || "NEW").toUpperCase();
  if (key === "DONE") return "ok";
  if (key === "CANCELLED") return "bad";
  return "new";
}

function storeCustomer(customer) {
  if (!customer?.phone) {
    localStorage.removeItem("skypc-customer");
    return;
  }
  localStorage.setItem(
    "skypc-customer",
    JSON.stringify({
      id: customer.id || null,
      phone: customer.phone,
      name: customer.name || "",
      address: customer.address || "",
      pincode: customer.pincode || ""
    })
  );
}

const emptyLogin = { phone: "", password: "", busy: false, error: "", status: "" };
const emptySignup = {
  name: "",
  phone: "",
  address: "",
  pincode: "",
  password: "",
  confirm: "",
  otp: "",
  otpSent: false,
  otpRequired: true,
  cooldown: 0,
  busy: false,
  error: "",
  status: ""
};
const emptyForgot = {
  phase: "phone",
  phone: "",
  otp: "",
  password: "",
  confirm: "",
  cooldown: 0,
  busy: false,
  error: "",
  status: ""
};

export default function CustomerAccount() {
  const searchParams = useSearchParams();
  const initialMode = ["signup", "forgot", "login"].includes(searchParams.get("mode") || "")
    ? searchParams.get("mode")
    : "login";

  const [boot, setBoot] = useState(true);
  const [mode, setMode] = useState(initialMode);
  const [signupStep, setSignupStep] = useState(1);
  const [customer, setCustomer] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [login, setLogin] = useState(emptyLogin);
  const [signup, setSignup] = useState(emptySignup);
  const [forgot, setForgot] = useState(emptyForgot);
  const [profile, setProfile] = useState({ name: "", address: "", pincode: "" });
  const [savingProfile, setSavingProfile] = useState(false);
  const [notice, setNotice] = useState("");

  const loadBookings = useCallback(async () => {
    setLoadingBooks(true);
    try {
      const response = await fetch("/api/customer/bookings", {
        headers: { Accept: "application/json" }
      });
      const data = await response.json();
      if (response.status === 401) {
        setCustomer(null);
        setBookings([]);
        return;
      }
      if (!response.ok) throw new Error(data.error || "Could not load bookings");
      setCustomer(data.customer || null);
      setBookings(Array.isArray(data.items) ? data.items : []);
      setProfile({
        name: data.customer?.name || "",
        address: data.customer?.address || "",
        pincode: data.customer?.pincode || ""
      });
      storeCustomer(data.customer);
    } catch (error) {
      setNotice(error.message || "Could not load bookings");
    } finally {
      setLoadingBooks(false);
    }
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [meRes, otpRes] = await Promise.all([
          fetch("/api/customer/me", { headers: { Accept: "application/json" } }),
          fetch("/api/otp/status", { headers: { Accept: "application/json" } })
        ]);
        const me = await meRes.json();
        const otp = await otpRes.json();
        if (!alive) return;
        const otpRequired = Boolean(otp.configured);
        setSignup((prev) => ({ ...prev, otpRequired }));
        if (me.customer?.phone) {
          setCustomer(me.customer);
          setProfile({
            name: me.customer.name || "",
            address: me.customer.address || "",
            pincode: me.customer.pincode || ""
          });
          storeCustomer(me.customer);
          await loadBookings();
        }
      } catch {
        // guest
      } finally {
        if (alive) setBoot(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [loadBookings]);

  useEffect(() => {
    if (!(signup.cooldown > 0 || forgot.cooldown > 0)) return undefined;
    const timer = setInterval(() => {
      setSignup((prev) => ({ ...prev, cooldown: Math.max(0, (prev.cooldown || 0) - 1) }));
      setForgot((prev) => ({ ...prev, cooldown: Math.max(0, (prev.cooldown || 0) - 1) }));
    }, 1000);
    return () => clearInterval(timer);
  }, [signup.cooldown > 0, forgot.cooldown > 0]);

  const openCount = useMemo(
    () => bookings.filter((item) => String(item.status || "NEW").toUpperCase() === "NEW").length,
    [bookings]
  );

  async function submitLogin(event) {
    event.preventDefault();
    const phone = login.phone.replace(/\D/g, "").slice(-10);
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setLogin((prev) => ({ ...prev, error: "Enter your 10-digit phone (user id)." }));
      return;
    }
    if (String(login.password || "").length < 6) {
      setLogin((prev) => ({ ...prev, error: "Enter your password." }));
      return;
    }
    setLogin((prev) => ({ ...prev, busy: true, error: "", status: "" }));
    try {
      const response = await fetch("/api/customer/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ phone, password: login.password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Login failed.");
      setCustomer(data.customer);
      storeCustomer(data.customer);
      setNotice(data.message || "Logged in");
      setLogin(emptyLogin);
      await loadBookings();
    } catch (error) {
      setLogin((prev) => ({ ...prev, busy: false, error: error.message || "Login failed." }));
    }
  }

  async function sendSignupOtp(resend) {
    const phone = signup.phone.replace(/\D/g, "").slice(-10);
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setSignup((prev) => ({ ...prev, error: "Enter a valid 10-digit mobile number." }));
      return;
    }
    setSignup((prev) => ({ ...prev, busy: true, error: "", status: "" }));
    try {
      const response = await fetch("/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ phone, resend: Boolean(resend) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not send OTP.");
      setSignup((prev) => ({
        ...prev,
        busy: false,
        otpSent: true,
        status: data.message || "OTP sent.",
        cooldown: Number(data.cooldownSec) || 45
      }));
    } catch (error) {
      setSignup((prev) => ({ ...prev, busy: false, error: error.message || "Could not send OTP." }));
    }
  }

  function goMode(next) {
    setMode(next);
    setSignupStep(1);
    setSignup((prev) => ({ ...prev, error: "", status: "" }));
    setLogin((prev) => ({ ...prev, error: "", status: "" }));
    setForgot((prev) => ({ ...prev, error: "", status: "" }));
  }

  function continueSignupStep(event) {
    event.preventDefault();
    const phone = signup.phone.replace(/\D/g, "").slice(-10);
    const pincode = signup.pincode.replace(/\D/g, "").slice(0, 6);
    if (signup.name.trim().length < 2) {
      setSignup((prev) => ({ ...prev, error: "Enter your name." }));
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setSignup((prev) => ({ ...prev, error: "Phone number will be your user id." }));
      return;
    }
    if (signup.address.trim().length < 5) {
      setSignup((prev) => ({ ...prev, error: "Enter your address." }));
      return;
    }
    if (!/^\d{6}$/.test(pincode)) {
      setSignup((prev) => ({ ...prev, error: "Enter a valid 6-digit PIN code." }));
      return;
    }
    setSignup((prev) => ({ ...prev, error: "" }));
    setSignupStep(2);
  }

  async function submitSignup(event) {
    event.preventDefault();
    if (signupStep === 1) {
      continueSignupStep(event);
      return;
    }
    const phone = signup.phone.replace(/\D/g, "").slice(-10);
    const pincode = signup.pincode.replace(/\D/g, "").slice(0, 6);
    if (String(signup.password || "").length < 6) {
      setSignup((prev) => ({ ...prev, error: "Password must be at least 6 characters." }));
      return;
    }
    if (signup.password !== signup.confirm) {
      setSignup((prev) => ({ ...prev, error: "Passwords do not match." }));
      return;
    }
    if (signup.otpRequired && !/^\d{4,6}$/.test(String(signup.otp || "").replace(/\D/g, ""))) {
      setSignup((prev) => ({ ...prev, error: "Verify phone with OTP first." }));
      return;
    }
    setSignup((prev) => ({ ...prev, busy: true, error: "", status: "" }));
    try {
      const response = await fetch("/api/customer/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: signup.name.trim(),
          phone,
          address: signup.address.trim(),
          pincode,
          password: signup.password,
          otp: signup.otpRequired ? signup.otp : undefined
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Signup failed.");
      setCustomer(data.customer);
      storeCustomer(data.customer);
      setNotice(data.message || "Account created");
      setSignupStep(1);
      setSignup((prev) => ({ ...emptySignup, otpRequired: prev.otpRequired }));
      await loadBookings();
    } catch (error) {
      setSignup((prev) => ({ ...prev, busy: false, error: error.message || "Signup failed." }));
    }
  }

  async function sendForgotOtp(resend) {
    const phone = forgot.phone.replace(/\D/g, "").slice(-10);
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setForgot((prev) => ({ ...prev, error: "Enter registered phone number." }));
      return;
    }
    setForgot((prev) => ({ ...prev, busy: true, error: "", status: "" }));
    try {
      const response = await fetch("/api/customer/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ phone, resend: Boolean(resend) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not send OTP.");
      setForgot((prev) => ({
        ...prev,
        busy: false,
        phase: "reset",
        status: data.message || "OTP sent.",
        cooldown: Number(data.cooldownSec) || 45
      }));
    } catch (error) {
      setForgot((prev) => ({ ...prev, busy: false, error: error.message || "Could not send OTP." }));
    }
  }

  async function submitForgot(event) {
    event.preventDefault();
    if (forgot.phase === "phone") {
      await sendForgotOtp(false);
      return;
    }
    const phone = forgot.phone.replace(/\D/g, "").slice(-10);
    if (!/^\d{4,6}$/.test(String(forgot.otp || "").replace(/\D/g, ""))) {
      setForgot((prev) => ({ ...prev, error: "Enter the OTP." }));
      return;
    }
    if (String(forgot.password || "").length < 6) {
      setForgot((prev) => ({ ...prev, error: "New password must be at least 6 characters." }));
      return;
    }
    if (forgot.password !== forgot.confirm) {
      setForgot((prev) => ({ ...prev, error: "Passwords do not match." }));
      return;
    }
    setForgot((prev) => ({ ...prev, busy: true, error: "", status: "" }));
    try {
      const response = await fetch("/api/customer/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          phone,
          otp: forgot.otp,
          password: forgot.password
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not reset password.");
      setCustomer(data.customer);
      storeCustomer(data.customer);
      setNotice(data.message || "Password updated");
      setForgot(emptyForgot);
      await loadBookings();
    } catch (error) {
      setForgot((prev) => ({ ...prev, busy: false, error: error.message || "Reset failed." }));
    }
  }

  async function saveProfile() {
    if (profile.name.trim().length < 2) {
      setNotice("Enter your name");
      return;
    }
    if (profile.address.trim().length < 5) {
      setNotice("Enter your address");
      return;
    }
    if (!/^\d{6}$/.test(profile.pincode.replace(/\D/g, ""))) {
      setNotice("Enter a valid 6-digit PIN");
      return;
    }
    setSavingProfile(true);
    try {
      const response = await fetch("/api/customer/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: profile.name.trim(),
          address: profile.address.trim(),
          pincode: profile.pincode.replace(/\D/g, "").slice(0, 6)
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save profile");
      setCustomer(data.customer);
      storeCustomer(data.customer);
      setNotice("Profile updated");
    } catch (error) {
      setNotice(error.message || "Could not save profile");
    } finally {
      setSavingProfile(false);
    }
  }

  async function logout() {
    await fetch("/api/customer/logout", { method: "POST" });
    storeCustomer(null);
    setCustomer(null);
    setBookings([]);
    setMode("login");
    setNotice("");
  }

  if (boot) {
    return (
      <main className="account-page">
        <div className="account-shell">
          <p className="account-muted">Loading your account…</p>
        </div>
      </main>
    );
  }

  if (!customer?.phone) {
    return (
      <main className="account-page account-page-auth">
        <div className="account-auth-bg" aria-hidden="true">
          <span className="account-orb account-orb-a" />
          <span className="account-orb account-orb-b" />
          <span className="account-orb account-orb-c" />
        </div>
        <div className="account-shell account-shell-auth">
          <section className="account-auth-card">
            <div className="account-auth-top">
              <Link className="account-back" href="/">
                ← Home
              </Link>
              <div className="account-trust-mini" aria-hidden="true">
                <span>Jaipur</span>
                <span>·</span>
                <span>Doorstep</span>
              </div>
            </div>

            <header className="account-auth-head">
              <div className="account-brand-mark">
                <img src="/images/logo.jpg" alt="" width="40" height="40" />
                <div>
                  <strong>SKYPC</strong>
                  <small>Book · Track · Rebook</small>
                </div>
              </div>
              <h1>
                {mode === "signup"
                  ? signupStep === 2
                    ? "Set password"
                    : "Create account"
                  : mode === "forgot"
                    ? "Forgot password"
                    : "Welcome back"}
              </h1>
              <p className="account-lead">
                {mode === "signup"
                  ? signupStep === 2
                    ? `Almost done for +91 ${signup.phone || "••••••••••"}`
                    : "Sign up once — phone number is your user id"
                  : mode === "forgot"
                    ? "OTP se naya password set karein"
                    : "Phone + password se login karein"}
              </p>
            </header>

            <div className="account-tabs account-tabs-pill" role="tablist">
              <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "is-active" : ""} onClick={() => goMode("login")}>
                Login
              </button>
              <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "is-active" : ""} onClick={() => goMode("signup")}>
                Sign up
              </button>
              <button type="button" role="tab" aria-selected={mode === "forgot"} className={mode === "forgot" ? "is-active" : ""} onClick={() => goMode("forgot")}>
                Forgot
              </button>
            </div>

            {mode === "signup" ? (
              <div className="account-steps" aria-label={`Step ${signupStep} of 2`}>
                <button type="button" className={signupStep === 1 ? "is-on" : ""} onClick={() => setSignupStep(1)}>
                  <em>1</em>
                  <span>Details</span>
                </button>
                <span className="account-steps-line" aria-hidden="true" />
                <button
                  type="button"
                  className={signupStep === 2 ? "is-on" : ""}
                  onClick={() => {
                    if (signupStep === 2) return;
                    continueSignupStep({ preventDefault() {} });
                  }}
                >
                  <em>2</em>
                  <span>Password</span>
                </button>
              </div>
            ) : null}

            {mode === "login" ? (
              <form className="account-form" onSubmit={submitLogin}>
                <label className="account-field">
                  Phone / User id
                  <div className="account-phone-row">
                    <span>+91</span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="9876543210"
                      value={login.phone}
                      onChange={(event) =>
                        setLogin((prev) => ({
                          ...prev,
                          phone: event.target.value.replace(/\D/g, "").slice(0, 10),
                          error: ""
                        }))
                      }
                    />
                  </div>
                </label>
                <label className="account-field">
                  Password
                  <input
                    type="password"
                    autoComplete="current-password"
                    placeholder="Password"
                    value={login.password}
                    onChange={(event) =>
                      setLogin((prev) => ({ ...prev, password: event.target.value, error: "" }))
                    }
                  />
                </label>
                <button type="submit" className="account-primary" disabled={login.busy}>
                  {login.busy ? "Logging in…" : "Login"}
                </button>
                <button type="button" className="account-text" onClick={() => goMode("forgot")}>
                  Forgot password?
                </button>
                {login.error ? <p className="account-error">{login.error}</p> : null}
              </form>
            ) : null}

            {mode === "signup" ? (
              <form className="account-form" onSubmit={submitSignup}>
                {signupStep === 1 ? (
                  <>
                    <div className="account-field-panel">
                      <div className="account-grid-2">
                        <label className="account-field">
                          Full name
                          <input
                            type="text"
                            maxLength={80}
                            placeholder="Rahul Sharma"
                            value={signup.name}
                            onChange={(event) =>
                              setSignup((prev) => ({
                                ...prev,
                                name: event.target.value.slice(0, 80),
                                error: ""
                              }))
                            }
                          />
                        </label>
                        <label className="account-field">
                          PIN code
                          <input
                            type="tel"
                            inputMode="numeric"
                            maxLength={6}
                            placeholder="302018"
                            value={signup.pincode}
                            onChange={(event) =>
                              setSignup((prev) => ({
                                ...prev,
                                pincode: event.target.value.replace(/\D/g, "").slice(0, 6),
                                error: ""
                              }))
                            }
                          />
                        </label>
                      </div>
                      <label className="account-field account-field-phone">
                        <span className="account-field-label-row">
                          Phone / User id
                          <em>Login id</em>
                        </span>
                        <div className="account-phone-row">
                          <span>+91</span>
                          <input
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            placeholder="9876543210"
                            value={signup.phone}
                            onChange={(event) =>
                              setSignup((prev) => ({
                                ...prev,
                                phone: event.target.value.replace(/\D/g, "").slice(0, 10),
                                error: ""
                              }))
                            }
                          />
                        </div>
                      </label>
                      <label className="account-field">
                        Address
                        <input
                          type="text"
                          maxLength={200}
                          placeholder="House, street, area · Jaipur"
                          value={signup.address}
                          onChange={(event) =>
                            setSignup((prev) => ({
                              ...prev,
                              address: event.target.value.slice(0, 200),
                              error: ""
                            }))
                          }
                        />
                      </label>
                    </div>
                    <button type="submit" className="account-primary">
                      Continue to password <span aria-hidden="true">→</span>
                    </button>
                  </>
                ) : (
                  <>
                    <div className="account-field-panel">
                      <div className="account-grid-2">
                        <label className="account-field">
                          Password
                          <input
                            type="password"
                            autoComplete="new-password"
                            placeholder="Min 6 chars"
                            value={signup.password}
                            onChange={(event) =>
                              setSignup((prev) => ({ ...prev, password: event.target.value, error: "" }))
                            }
                          />
                        </label>
                        <label className="account-field">
                          Confirm
                          <input
                            type="password"
                            autoComplete="new-password"
                            placeholder="Re-enter"
                            value={signup.confirm}
                            onChange={(event) =>
                              setSignup((prev) => ({ ...prev, confirm: event.target.value, error: "" }))
                            }
                          />
                        </label>
                      </div>
                      {signup.otpRequired ? (
                        <div className="account-otp-row">
                          <label className="account-field">
                            Phone OTP
                            <input
                              type="tel"
                              inputMode="numeric"
                              maxLength={6}
                              placeholder="4-digit"
                              value={signup.otp}
                              onChange={(event) =>
                                setSignup((prev) => ({
                                  ...prev,
                                  otp: event.target.value.replace(/\D/g, "").slice(0, 6),
                                  error: ""
                                }))
                              }
                            />
                          </label>
                          <button
                            type="button"
                            className="account-ghost"
                            disabled={signup.busy || signup.cooldown > 0}
                            onClick={() => sendSignupOtp(signup.otpSent)}
                          >
                            {signup.cooldown > 0
                              ? `${signup.cooldown}s`
                              : signup.otpSent
                                ? "Resend"
                                : "Send OTP"}
                          </button>
                        </div>
                      ) : (
                        <p className="account-fine">OTP offline — continue without SMS.</p>
                      )}
                    </div>
                    <div className="account-actions-row">
                      <button type="button" className="account-ghost" onClick={() => setSignupStep(1)}>
                        Back
                      </button>
                      <button type="submit" className="account-primary" disabled={signup.busy}>
                        {signup.busy ? "Creating…" : "Create account"}
                      </button>
                    </div>
                  </>
                )}
                {signup.status ? <p className="account-status">{signup.status}</p> : null}
                {signup.error ? <p className="account-error">{signup.error}</p> : null}
              </form>
            ) : null}

            {mode === "forgot" ? (
              <form className="account-form" onSubmit={submitForgot}>
                <label className="account-field">
                  Registered phone
                  <div className="account-phone-row">
                    <span>+91</span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="9876543210"
                      value={forgot.phone}
                      onChange={(event) =>
                        setForgot((prev) => ({
                          ...prev,
                          phone: event.target.value.replace(/\D/g, "").slice(0, 10),
                          error: ""
                        }))
                      }
                    />
                  </div>
                </label>
                {forgot.phase === "reset" ? (
                  <>
                    <div className="account-otp-row">
                      <label className="account-field">
                        OTP
                        <input
                          type="tel"
                          inputMode="numeric"
                          maxLength={6}
                          placeholder="4-digit"
                          value={forgot.otp}
                          onChange={(event) =>
                            setForgot((prev) => ({
                              ...prev,
                              otp: event.target.value.replace(/\D/g, "").slice(0, 6),
                              error: ""
                            }))
                          }
                        />
                      </label>
                      <button
                        type="button"
                        className="account-ghost"
                        disabled={forgot.busy || forgot.cooldown > 0}
                        onClick={() => sendForgotOtp(true)}
                      >
                        {forgot.cooldown > 0 ? `${forgot.cooldown}s` : "Resend"}
                      </button>
                    </div>
                    <div className="account-grid-2">
                      <label className="account-field">
                        New password
                        <input
                          type="password"
                          autoComplete="new-password"
                          placeholder="Min 6 chars"
                          value={forgot.password}
                          onChange={(event) =>
                            setForgot((prev) => ({ ...prev, password: event.target.value, error: "" }))
                          }
                        />
                      </label>
                      <label className="account-field">
                        Confirm
                        <input
                          type="password"
                          autoComplete="new-password"
                          placeholder="Re-enter"
                          value={forgot.confirm}
                          onChange={(event) =>
                            setForgot((prev) => ({ ...prev, confirm: event.target.value, error: "" }))
                          }
                        />
                      </label>
                    </div>
                  </>
                ) : null}
                <button type="submit" className="account-primary" disabled={forgot.busy}>
                  {forgot.busy
                    ? "Please wait…"
                    : forgot.phase === "reset"
                      ? "Reset password"
                      : "Send OTP"}
                </button>
                {forgot.status ? <p className="account-status">{forgot.status}</p> : null}
                {forgot.error ? <p className="account-error">{forgot.error}</p> : null}
              </form>
            ) : null}
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="account-page">
      <div className="account-shell">
        <div className="account-top">
          <Link className="account-back" href="/">
            ← Home
          </Link>
          <button type="button" className="account-ghost account-logout" onClick={logout}>
            Logout
          </button>
        </div>

        <section className="account-hero">
          <div>
            <p className="account-kicker">My SKYPC</p>
            <h1>{customer.name || "Welcome back"}</h1>
            <p className="account-lead">User id · +91 {maskPhone(customer.phone)}</p>
          </div>
          <Link className="account-primary account-book-link" href="/book">
            Book again
          </Link>
        </section>

        <section className="account-card">
          <h2>Profile</h2>
          <label className="account-field">
            Name
            <input
              type="text"
              maxLength={80}
              value={profile.name}
              onChange={(event) => setProfile((prev) => ({ ...prev, name: event.target.value.slice(0, 80) }))}
            />
          </label>
          <label className="account-field">
            Address
            <input
              type="text"
              maxLength={200}
              value={profile.address}
              onChange={(event) =>
                setProfile((prev) => ({ ...prev, address: event.target.value.slice(0, 200) }))
              }
            />
          </label>
          <label className="account-field">
            PIN code
            <input
              type="tel"
              inputMode="numeric"
              maxLength={6}
              value={profile.pincode}
              onChange={(event) =>
                setProfile((prev) => ({
                  ...prev,
                  pincode: event.target.value.replace(/\D/g, "").slice(0, 6)
                }))
              }
            />
          </label>
          <button type="button" className="account-ghost" disabled={savingProfile} onClick={saveProfile}>
            {savingProfile ? "Saving…" : "Save profile"}
          </button>
          <button
            type="button"
            className="account-text"
            onClick={async () => {
              await fetch("/api/customer/logout", { method: "POST" });
              storeCustomer(null);
              setCustomer(null);
              setBookings([]);
              setMode("forgot");
              setNotice("");
            }}
          >
            Forgot / change password
          </button>
        </section>

        <section className="account-card">
          <div className="account-card-head">
            <h2>Your bookings</h2>
            <span className="account-chip">{openCount} open</span>
          </div>
          {notice ? <p className="account-status">{notice}</p> : null}
          {loadingBooks ? <p className="account-muted">Loading bookings…</p> : null}
          {!loadingBooks && !bookings.length ? (
            <div className="account-empty">
              <strong>No bookings yet</strong>
              <p>When you book a visit, it will show up here with status updates.</p>
              <Link className="account-primary" href="/">
                Browse services
              </Link>
            </div>
          ) : null}
          <ul className="account-booking-list">
            {bookings.map((item) => (
              <li key={item.id} className="account-booking">
                <div className="account-booking-top">
                  <strong>{item.service}</strong>
                  <span className={`account-pill ${statusTone(item.status)}`}>
                    {item.status || "NEW"}
                  </span>
                </div>
                <p>{item.issue || item.device || "Doorstep visit"}</p>
                <div className="account-booking-meta">
                  <span>{formatWhen(item.createdAt)}</span>
                  {item.area ? <span>{item.area}</span> : null}
                </div>
                <Link
                  className="account-text"
                  href={`/book?service=${encodeURIComponent(item.service || "")}&issue=${encodeURIComponent(item.issue || "")}`}
                >
                  Book similar →
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
