"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import AccountLoading from "@/components/AccountLoading";

function maskPhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "").slice(-10);
  if (digits.length !== 10) return phone || "";
  return `${digits.slice(0, 2)}******${digits.slice(-2)}`;
}

function formatWhen(value) {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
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

function statusLabel(status) {
  const key = String(status || "NEW").toUpperCase();
  if (key === "DONE") return "Completed";
  if (key === "CANCELLED") return "Cancelled";
  return "Open";
}

function orderTimeline(status) {
  const key = String(status || "NEW").toUpperCase();
  const steps = [
    { id: "placed", label: "Booked" },
    { id: "confirm", label: "Confirmed" },
    { id: "visit", label: "Visit" },
    { id: "done", label: "Done" }
  ];
  if (key === "CANCELLED") {
    return {
      steps,
      active: 0,
      cancelled: true,
      banner: "This booking was cancelled",
      next: "Need help? Call or WhatsApp support."
    };
  }
  if (key === "DONE") {
    return {
      steps,
      active: 3,
      cancelled: false,
      banner: "Visit completed",
      next: "Need the same service again? Tap Book again."
    };
  }
  return {
    steps,
    active: 1,
    cancelled: false,
    banner: "SKYPC received your booking",
    next: "Team will call / WhatsApp to confirm visit time."
  };
}

function serviceThumb(name) {
  return String(name || "S").trim().charAt(0).toUpperCase() || "S";
}

function shortOrderId(id) {
  return String(id || "").slice(-6).toUpperCase() || "——";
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

function readStoredCustomer() {
  try {
    const raw = localStorage.getItem("skypc-customer");
    if (!raw) return null;
    const data = JSON.parse(raw);
    return data?.phone ? data : null;
  } catch {
    return null;
  }
}

function readStoredBookings() {
  try {
    const raw = sessionStorage.getItem("skypc-bookings-cache");
    if (!raw) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function storeBookingsCache(items) {
  try {
    sessionStorage.setItem("skypc-bookings-cache", JSON.stringify(Array.isArray(items) ? items : []));
  } catch {
    // ignore
  }
}

function readStoredServices() {
  try {
    const raw = sessionStorage.getItem("skypc-services-cache");
    if (!raw) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function storeServicesCache(items) {
  try {
    sessionStorage.setItem("skypc-services-cache", JSON.stringify(Array.isArray(items) ? items : []));
  } catch {
    // ignore
  }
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

export default function CustomerAccount({ section = null }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const initialMode = ["signup", "forgot", "login"].includes(searchParams.get("mode") || "")
    ? searchParams.get("mode")
    : "login";
  const nextPath = String(searchParams.get("next") || "").startsWith("/account")
    ? searchParams.get("next")
    : null;

  const [boot, setBoot] = useState(true);
  const [mode, setMode] = useState(initialMode);
  const [signupStep, setSignupStep] = useState(1);
  const [bookingFilter, setBookingFilter] = useState("open");
  const activePage =
    section === "book" || section === "orders" || section === "profile"
      ? section
      : "orders";
  const [customer, setCustomer] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [loadingServices, setLoadingServices] = useState(false);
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
      const items = Array.isArray(data.items) ? data.items : [];
      setBookings(items);
      storeBookingsCache(items);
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

  const loadServices = useCallback(async () => {
    setLoadingServices(true);
    try {
      const response = await fetch("/api/catalog/services", {
        headers: { Accept: "application/json" }
      });
      const data = await response.json();
      const items = Array.isArray(data.items) ? data.items : [];
      setServices(items);
      storeServicesCache(items);
    } catch {
      setServices([]);
    } finally {
      setLoadingServices(false);
    }
  }, []);

  useEffect(() => {
    let alive = true;
    const cached = readStoredCustomer();
    const needsAuthUi = !section;
    const needsServices = activePage === "book";

    if (cached?.phone) {
      setCustomer(cached);
      setProfile({
        name: cached.name || "",
        address: cached.address || "",
        pincode: cached.pincode || ""
      });
      const cachedBooks = readStoredBookings();
      if (cachedBooks.length) setBookings(cachedBooks);
      else setLoadingBooks(true);
      if (needsServices) {
        const cachedServices = readStoredServices();
        if (cachedServices.length) setServices(cachedServices);
        else setLoadingServices(true);
      }
      setBoot(false);
    }

    (async () => {
      try {
        const mePromise = fetch("/api/customer/me", { headers: { Accept: "application/json" } }).then(
          (res) => res.json().then((data) => ({ ok: res.ok, data }))
        );
        const otpPromise = needsAuthUi
          ? fetch("/api/otp/status", { headers: { Accept: "application/json" } }).then((res) =>
              res.json()
            )
          : Promise.resolve(null);
        const booksPromise = cached?.phone
          ? fetch("/api/customer/bookings", { headers: { Accept: "application/json" } }).then(
              (res) => res.json().then((data) => ({ ok: res.ok, status: res.status, data }))
            )
          : Promise.resolve(null);
        const servicesPromise =
          cached?.phone && needsServices
            ? fetch("/api/catalog/services", { headers: { Accept: "application/json" } }).then(
                (res) => res.json()
              )
            : Promise.resolve(null);

        const [mePack, otp, booksPack, catalog] = await Promise.all([
          mePromise,
          otpPromise,
          booksPromise,
          servicesPromise
        ]);
        if (!alive) return;

        if (otp) {
          setSignup((prev) => ({ ...prev, otpRequired: Boolean(otp.configured) }));
        }

        if (mePack?.data?.customer?.phone) {
          const meCustomer = mePack.data.customer;
          setCustomer(meCustomer);
          setProfile({
            name: meCustomer.name || "",
            address: meCustomer.address || "",
            pincode: meCustomer.pincode || ""
          });
          storeCustomer(meCustomer);

          if (booksPack) {
            if (booksPack.status === 401) {
              setCustomer(null);
              setBookings([]);
              storeCustomer(null);
            } else if (booksPack.ok) {
              const items = Array.isArray(booksPack.data.items) ? booksPack.data.items : [];
              setBookings(items);
              storeBookingsCache(items);
              if (booksPack.data.customer?.phone) {
                setCustomer(booksPack.data.customer);
                setProfile({
                  name: booksPack.data.customer.name || "",
                  address: booksPack.data.customer.address || "",
                  pincode: booksPack.data.customer.pincode || ""
                });
                storeCustomer(booksPack.data.customer);
              }
            }
            setLoadingBooks(false);
          } else {
            await loadBookings();
          }

          if (catalog) {
            const items = Array.isArray(catalog.items) ? catalog.items : [];
            setServices(items);
            storeServicesCache(items);
            setLoadingServices(false);
          } else if (needsServices) {
            await loadServices();
          }
        } else {
          storeCustomer(null);
          setCustomer(null);
          setBookings([]);
          setLoadingBooks(false);
          setLoadingServices(false);
        }
      } catch {
        setLoadingBooks(false);
        setLoadingServices(false);
      } finally {
        if (alive) setBoot(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [section, activePage, loadBookings, loadServices]);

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

  const pastCount = useMemo(
    () => bookings.filter((item) => String(item.status || "NEW").toUpperCase() !== "NEW").length,
    [bookings]
  );

  useEffect(() => {
    if (boot || !customer?.phone) return;
    if (openCount > 0) setBookingFilter("open");
    else if (bookings.length) setBookingFilter("all");
  }, [boot, customer?.phone, openCount, bookings.length]);

  useEffect(() => {
    if (boot) return;
    if (!customer?.phone) {
      if (section) {
        router.replace(
          `/account?mode=login&next=${encodeURIComponent(`/account/${section}`)}`
        );
      }
      return;
    }
    const tab = searchParams.get("tab");
    if (pathname === "/account") {
      if (tab === "profile") {
        router.replace("/account/profile");
        return;
      }
      if (tab === "services" || tab === "book") {
        router.replace("/account/book");
        return;
      }
      if (tab === "orders") {
        router.replace("/account/orders");
        return;
      }
      if (!searchParams.get("mode")) {
        router.replace(nextPath || "/account/orders");
      }
    }
  }, [boot, customer?.phone, section, pathname, router, searchParams, nextPath]);

  useEffect(() => {
    if (!customer?.phone || activePage !== "book") return;
    if (!services.length && !loadingServices) loadServices();
  }, [customer?.phone, activePage, services.length, loadingServices, loadServices]);

  useEffect(() => {
    router.prefetch("/account/orders");
    router.prefetch("/account/book");
    router.prefetch("/account/profile");
  }, [router]);

  const filteredBookings = useMemo(() => {
    if (bookingFilter === "open") {
      return bookings.filter((item) => String(item.status || "NEW").toUpperCase() === "NEW");
    }
    if (bookingFilter === "past") {
      return bookings.filter((item) => String(item.status || "NEW").toUpperCase() !== "NEW");
    }
    return bookings;
  }, [bookings, bookingFilter]);

  const initials = useMemo(() => {
    const parts = String(customer?.name || "U").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "U";
    return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() || "").join("") || "U";
  }, [customer?.name]);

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
      router.push(nextPath || "/account/orders");
      await Promise.all([loadBookings(), loadServices()]);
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
      await Promise.all([loadBookings(), loadServices()]);
      router.push(nextPath || "/account/book");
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
      await Promise.all([loadBookings(), loadServices()]);
      router.push(nextPath || "/account/orders");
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
    router.push("/account");
  }

  if (boot) {
    return <AccountLoading />;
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
                  <span className="account-field-label-row">
                    Phone number
                    <em>User id</em>
                  </span>
                  <div className="account-phone-row">
                    <span>+91</span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder=""
                      autoComplete="tel"
                      aria-label="10-digit mobile number"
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
                    placeholder=""
                    aria-label="Password"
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
                            placeholder=""
                            autoComplete="tel"
                            aria-label="10-digit mobile number"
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
                      placeholder=""
                      autoComplete="tel"
                      aria-label="10-digit mobile number"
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

  function serviceHref(item) {
    const slug = String(item?.slug || "").trim();
    if (slug) return `/${encodeURIComponent(slug)}`;
    return `/book?service=${encodeURIComponent(item?.name || "")}`;
  }

  function rebookHref(item) {
    const match = services.find(
      (svc) =>
        String(svc.name || "").toLowerCase() === String(item.service || "").toLowerCase()
    );
    if (match?.slug) {
      const q = item.issue ? `?issue=${encodeURIComponent(item.issue)}` : "";
      return `/${encodeURIComponent(match.slug)}${q}`;
    }
    return `/book?service=${encodeURIComponent(item.service || "")}&issue=${encodeURIComponent(item.issue || "")}`;
  }

  if (section && !customer?.phone) {
    return <AccountLoading label="Opening login…" />;
  }

  if (!section) {
    return <AccountLoading label="Opening your account…" />;
  }

  const pageMeta =
    activePage === "book"
      ? {
          title: "Book",
          kicker: "Book service",
          heading: "Choose what you need",
          sub: "Laptop, PC, CCTV and more — doorstep in Jaipur."
        }
      : activePage === "profile"
        ? {
            title: "Profile",
            kicker: "Your account",
            heading: "Profile & address",
            sub: "Saved for faster booking and technician visits."
          }
        : {
            title: "Orders",
            kicker: "My orders",
            heading: "Track every visit",
            sub: openCount
              ? `${openCount} open · SKYPC will call / WhatsApp to confirm.`
              : "No open visits. Book anytime and track status here."
          };

  return (
    <main className={`account-page account-page-dash account-page-${activePage}`}>
      <header className="account-appbar">
        <div className="account-appbar-inner">
          <Link className="account-brand-mini" href="/">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logo.jpg" alt="" width="28" height="28" />
            <span>SKYPC</span>
          </Link>
          <nav className="account-appbar-nav" aria-label="Account pages">
            <Link
              href="/account/orders"
              className={activePage === "orders" ? "is-active" : ""}
            >
              Orders{openCount ? ` · ${openCount}` : ""}
            </Link>
            <Link href="/account/book" className={activePage === "book" ? "is-active" : ""}>
              Book
            </Link>
            <Link
              href="/account/profile"
              className={activePage === "profile" ? "is-active" : ""}
            >
              Profile
            </Link>
          </nav>
          <button type="button" className="account-appbar-logout" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <div className="account-shell account-shell-dash">
        <section className={`account-page-hero is-${activePage}`}>
          <div className="account-page-hero-copy">
            <p className="account-section-kicker">{pageMeta.kicker}</p>
            <h1>{pageMeta.heading}</h1>
            <p>{pageMeta.sub}</p>
            <div className="account-page-hero-meta">
              <span className="account-avatar is-sm" aria-hidden="true">
                {initials}
              </span>
              <div>
                <strong>{customer.name || "SKYPC customer"}</strong>
                <em>+91 {maskPhone(customer.phone)} · Logged in</em>
              </div>
            </div>
          </div>
          <div className="account-page-hero-side">
            <div className="account-hero-stats">
              <div>
                <strong>{bookings.length}</strong>
                <span>Orders</span>
              </div>
              <div>
                <strong>{openCount}</strong>
                <span>Open</span>
              </div>
              <div>
                <strong>{pastCount}</strong>
                <span>Past</span>
              </div>
            </div>
            {activePage === "orders" ? (
              <Link className="account-hero-book" href="/account/book">
                New booking
              </Link>
            ) : activePage === "book" ? (
              <Link className="account-hero-book is-ghost" href="/account/orders">
                View orders
              </Link>
            ) : (
              <Link className="account-hero-book" href="/account/book">
                Book a service
              </Link>
            )}
          </div>
        </section>

        {activePage === "orders" ? (
          <section className="account-section account-panel account-panel-page">
            {openCount > 0 && bookingFilter !== "open" ? (
              <div className="account-check-strip">
                <div>
                  <strong>
                    {openCount} open order{openCount === 1 ? "" : "s"}
                  </strong>
                  <p>SKYPC team confirm call / WhatsApp karegi</p>
                </div>
                <button
                  type="button"
                  className="account-check-strip-btn"
                  onClick={() => setBookingFilter("open")}
                >
                  Show open
                </button>
              </div>
            ) : null}

            <div className="account-filter-row" role="tablist" aria-label="Order filters">
              <button
                type="button"
                className={bookingFilter === "open" ? "is-on" : ""}
                onClick={() => setBookingFilter("open")}
              >
                Open <em>{openCount}</em>
              </button>
              <button
                type="button"
                className={bookingFilter === "all" ? "is-on" : ""}
                onClick={() => setBookingFilter("all")}
              >
                All <em>{bookings.length}</em>
              </button>
              <button
                type="button"
                className={bookingFilter === "past" ? "is-on" : ""}
                onClick={() => setBookingFilter("past")}
              >
                Past <em>{pastCount}</em>
              </button>
            </div>

            {notice ? <p className="account-status">{notice}</p> : null}
            {loadingBooks && !bookings.length ? (
              <div className="account-skel-cards" aria-busy="true" aria-label="Loading orders">
                <div className="account-skel-card">
                  <span className="account-skel account-skel-line w-40" />
                  <span className="account-skel account-skel-line w-70 mt-10" />
                  <span className="account-skel account-skel-block" />
                </div>
                <div className="account-skel-card">
                  <span className="account-skel account-skel-line w-36" />
                  <span className="account-skel account-skel-line w-66 mt-10" />
                  <span className="account-skel account-skel-block" />
                </div>
              </div>
            ) : null}

            {!loadingBooks && !filteredBookings.length ? (
              <div className="account-empty">
                <strong>
                  {bookingFilter === "open"
                    ? "No open orders"
                    : bookingFilter === "past"
                      ? "No past orders"
                      : "No orders yet"}
                </strong>
                <p>
                  {bookingFilter === "open"
                    ? "Nayi booking yahan Open me dikhegi."
                    : "Book a doorstep visit and check status here anytime."}
                </p>
                <Link className="account-primary" href="/account/book">
                  Book a service
                </Link>
              </div>
            ) : null}

            <ul className="account-order-list">
              {filteredBookings.map((item) => {
                const timeline = orderTimeline(item.status);
                const isOpen = String(item.status || "NEW").toUpperCase() === "NEW";
                return (
                  <li key={item.id} className={`account-order${isOpen ? " is-open" : ""}`}>
                    <div className="account-order-top">
                      <div className="account-order-identity">
                        <span className="account-order-thumb" aria-hidden="true">
                          {serviceThumb(item.service)}
                        </span>
                        <div>
                          <p className="account-order-id">#{shortOrderId(item.id)}</p>
                          <strong>{item.service}</strong>
                          <p className="account-order-issue">
                            {item.issue || item.device || "Doorstep visit"}
                          </p>
                        </div>
                      </div>
                      <span className={`account-pill ${statusTone(item.status)}`}>
                        {statusLabel(item.status)}
                      </span>
                    </div>

                    <div
                      className={`account-order-banner${timeline.cancelled ? " is-bad" : ""}${
                        String(item.status || "").toUpperCase() === "DONE" ? " is-ok" : ""
                      }`}
                    >
                      <strong>{timeline.banner}</strong>
                      <span>{timeline.next}</span>
                    </div>

                    <div className="account-order-facts">
                      <div>
                        <span>When</span>
                        <strong>{formatWhen(item.createdAt)}</strong>
                      </div>
                      <div>
                        <span>Where</span>
                        <strong>{item.area || "Jaipur"}</strong>
                      </div>
                      <div>
                        <span>Device</span>
                        <strong>{item.device || "—"}</strong>
                      </div>
                    </div>

                    <div className={`account-timeline${timeline.cancelled ? " is-cancelled" : ""}`}>
                      {timeline.steps.map((step, index) => (
                        <div
                          key={step.id}
                          className={
                            "account-timeline-step" +
                            (timeline.cancelled
                              ? ""
                              : index < timeline.active
                                ? " is-done"
                                : index === timeline.active
                                  ? " is-current"
                                  : "")
                          }
                        >
                          <i />
                          <span>{step.label}</span>
                        </div>
                      ))}
                    </div>

                    <div className="account-order-actions">
                      {isOpen ? (
                        <>
                          <a className="account-order-btn is-call" href="tel:+919024683436">
                            Call
                          </a>
                          <a
                            className="account-order-btn is-primary"
                            href="https://wa.me/919024683436"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            WhatsApp
                          </a>
                          <Link className="account-order-btn" href={rebookHref(item)}>
                            Book again
                          </Link>
                        </>
                      ) : (
                        <>
                          <Link className="account-order-btn is-primary" href={rebookHref(item)}>
                            Book again
                          </Link>
                          <a
                            className="account-order-btn"
                            href="https://wa.me/919024683436"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            WhatsApp
                          </a>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        {activePage === "book" ? (
          <section className="account-section account-panel account-panel-page" id="account-book">
            <div className="account-book-tools">
              <div>
                <strong>Doorstep catalogue</strong>
                <p>Laptop, PC, CCTV, printer, Wi-Fi and AMC — Jaipur only</p>
              </div>
              <div className="account-book-tools-actions">
                <Link className="account-section-cta" href="/book">
                  Full booking form
                </Link>
                <Link className="account-section-cta is-ghost" href="/">
                  Browse site
                </Link>
              </div>
            </div>
            {loadingServices ? <p className="account-muted">Loading services…</p> : null}
            <div className="account-service-grid is-catalogue is-page">
              {services.map((item) => (
                <Link key={item.id} className="account-service-card" href={serviceHref(item)}>
                  <div className="account-service-media">
                    {item.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.imageUrl} alt="" loading="lazy" />
                    ) : (
                      <span>{serviceThumb(item.name)}</span>
                    )}
                  </div>
                  <div className="account-service-copy">
                    <strong>{item.name}</strong>
                    <p>{item.shortDescription || item.category || "Doorstep service in Jaipur"}</p>
                    <div className="account-service-foot">
                      <em>{item.startingPrice ? `From ${item.startingPrice}` : "Get quote"}</em>
                      <span>Book</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            {!loadingServices && !services.length ? (
              <div className="account-empty">
                <strong>No services listed</strong>
                <p>Open the homepage to browse the catalogue.</p>
                <Link className="account-primary" href="/">
                  Go to home
                </Link>
              </div>
            ) : null}
          </section>
        ) : null}

        {activePage === "profile" ? (
          <section className="account-section account-panel account-panel-page account-panel-profile">
            <div className="account-profile-layout">
              <div className="account-profile-card">
                <div className="account-profile-card-head">
                  <span className="account-avatar" aria-hidden="true">
                    {initials}
                  </span>
                  <div>
                    <strong>{customer.name || "Your name"}</strong>
                    <p>+91 {maskPhone(customer.phone)}</p>
                    <em className="account-live-tag">Active account</em>
                  </div>
                </div>
                <dl className="account-profile-summary">
                  <div>
                    <dt>Address</dt>
                    <dd>{customer.address || "Not added yet"}</dd>
                  </div>
                  <div>
                    <dt>PIN</dt>
                    <dd>{customer.pincode || "—"}</dd>
                  </div>
                  <div>
                    <dt>Orders</dt>
                    <dd>
                      {bookings.length} total · {openCount} open
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="account-profile-form-wrap">
                <div className="account-section-head">
                  <div>
                    <p className="account-section-kicker">Edit details</p>
                    <h2>Contact & address</h2>
                    <p>Saved for faster booking and technician visits</p>
                  </div>
                </div>
                <div className="account-profile-form">
                  <label className="account-field">
                    Name
                    <input
                      type="text"
                      maxLength={80}
                      value={profile.name}
                      onChange={(event) =>
                        setProfile((prev) => ({ ...prev, name: event.target.value.slice(0, 80) }))
                      }
                    />
                  </label>
                  <label className="account-field">
                    Address
                    <input
                      type="text"
                      maxLength={200}
                      placeholder="House, street, area · Jaipur"
                      value={profile.address}
                      onChange={(event) =>
                        setProfile((prev) => ({
                          ...prev,
                          address: event.target.value.slice(0, 200)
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
                      placeholder=""
                      aria-label="6-digit PIN code"
                      value={profile.pincode}
                      onChange={(event) =>
                        setProfile((prev) => ({
                          ...prev,
                          pincode: event.target.value.replace(/\D/g, "").slice(0, 6)
                        }))
                      }
                    />
                  </label>
                  <div className="account-profile-actions">
                    <button
                      type="button"
                      className="account-primary"
                      disabled={savingProfile}
                      onClick={saveProfile}
                    >
                      {savingProfile ? "Saving…" : "Save profile"}
                    </button>
                    <button
                      type="button"
                      className="account-ghost"
                      onClick={async () => {
                        await fetch("/api/customer/logout", { method: "POST" });
                        storeCustomer(null);
                        setCustomer(null);
                        setBookings([]);
                        setMode("forgot");
                        setNotice("");
                        router.push("/account?mode=forgot");
                      }}
                    >
                      Change password
                    </button>
                  </div>
                  {notice ? <p className="account-status">{notice}</p> : null}
                </div>
              </div>
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
