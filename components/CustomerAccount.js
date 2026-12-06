"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import AccountLoading from "@/components/AccountLoading";
import { formatFullAddress } from "@/lib/geo-format";
import { notifyLabelForStatus, playNotifySound, unlockNotifySound } from "@/lib/notify-sound";

const LocationMapPicker = dynamic(() => import("@/components/LocationMapPicker"), {
  ssr: false,
  loading: () => (
    <div className="map-picker" role="dialog" aria-modal="true" aria-label="Loading map">
      <div className="map-picker-loading">Opening map…</div>
    </div>
  )
});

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
  if (key === "ASSIGNED" || key === "CONFIRMED") return "assigned";
  return "new";
}

function statusLabel(status) {
  const key = String(status || "NEW").toUpperCase();
  if (key === "DONE") return "Completed";
  if (key === "CANCELLED") return "Cancelled";
  if (key === "ASSIGNED") return "Technician assigned";
  if (key === "CONFIRMED") return "Confirmed";
  return "Open";
}

function orderTimeline(status) {
  const key = String(status || "NEW").toUpperCase();
  const steps = [
    { id: "placed", label: "Booked" },
    { id: "confirmed", label: "Confirmed" },
    { id: "assigned", label: "Assigned" },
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
      active: 4,
      cancelled: false,
      banner: "Visit completed",
      next: "Share a quick review of this visit."
    };
  }
  if (key === "ASSIGNED") {
    return {
      steps,
      active: 3,
      cancelled: false,
      banner: "Technician assigned",
      next: "Your technician will visit at the confirmed time."
    };
  }
  if (key === "CONFIRMED") {
    return {
      steps,
      active: 2,
      cancelled: false,
      banner: "Order confirmed",
      next: "SKYPC confirmed your booking. Technician assignment is next."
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
      email: customer.email || "",
      address: customer.address || "",
      pincode: customer.pincode || ""
    })
  );
}

function detectCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (typeof window !== "undefined" && !window.isSecureContext) {
      reject(new Error("Location needs HTTPS. Open map to pin address."));
      return;
    }
    if (!navigator.geolocation) {
      reject(new Error("Location not supported on this device."));
      return;
    }
    const ask = (accurate) => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            const response = await fetch(
              `/api/geo/reverse?lat=${encodeURIComponent(String(lat))}&lng=${encodeURIComponent(String(lng))}`,
              { headers: { Accept: "application/json" } }
            );
            const data = await response.json().catch(() => null);
            if (!response.ok) {
              throw new Error(data?.error || "Could not read current location.");
            }
            const plotNo = String(data?.plotNo || "").trim();
            const streetAddress = String(data?.streetAddress || data?.label || "").trim() || "Jaipur";
            resolve({
              plotNo,
              streetAddress,
              address: formatFullAddress(plotNo, streetAddress) || "Jaipur",
              pincode: String(data?.pincode || data?.address?.postcode || "").replace(/\D/g, "").slice(0, 6),
              lat,
              lng
            });
          } catch (error) {
            reject(error);
          }
        },
        (error) => {
          if (!accurate && error && error.code !== 1) {
            ask(true);
            return;
          }
          reject(new Error("Allow location permission, or pick on map."));
        },
        {
          enableHighAccuracy: accurate,
          timeout: accurate ? 14000 : 9000,
          maximumAge: accurate ? 0 : 60000
        }
      );
    };
    ask(false);
  });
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
  email: "",
  plotNo: "",
  streetAddress: "",
  address: "",
  pincode: "",
  lat: null,
  lng: null,
  password: "",
  confirm: "",
  otp: "",
  otpSent: false,
  otpRequired: true,
  cooldown: 0,
  locating: false,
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

  const cachedStart = typeof window !== "undefined" ? readStoredCustomer() : null;
  // Guests see login immediately; cached sessions hydrate without a blocking boot screen.
  const [boot, setBoot] = useState(false);
  const [mode, setMode] = useState(initialMode);
  const [signupStep, setSignupStep] = useState(1);
  const [bookingFilter, setBookingFilter] = useState("open");
  const activePage =
    section === "book" || section === "orders" || section === "profile"
      ? section
      : "orders";
  const [customer, setCustomer] = useState(() =>
    cachedStart?.phone ? cachedStart : null
  );
  const [bookings, setBookings] = useState(() =>
    cachedStart?.phone ? readStoredBookings() : []
  );
  const [services, setServices] = useState(() =>
    cachedStart?.phone && activePage === "book" ? readStoredServices() : []
  );
  const [loadingBooks, setLoadingBooks] = useState(
    () => Boolean(cachedStart?.phone) && !readStoredBookings().length
  );
  const [loadingServices, setLoadingServices] = useState(
    () =>
      Boolean(cachedStart?.phone) &&
      activePage === "book" &&
      !readStoredServices().length
  );
  const [login, setLogin] = useState(emptyLogin);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [signup, setSignup] = useState(emptySignup);
  const [forgot, setForgot] = useState(emptyForgot);
  const [profile, setProfile] = useState(() => ({
    name: cachedStart?.name || "",
    email: cachedStart?.email || "",
    plotNo: "",
    streetAddress: cachedStart?.address || "",
    address: cachedStart?.address || "",
    pincode: cachedStart?.pincode || "",
    lat: null,
    lng: null
  }));
  const [savingProfile, setSavingProfile] = useState(false);
  const [mapPicker, setMapPicker] = useState({ open: false, target: "signup" });
  const [notice, setNotice] = useState("");
  const [statusToast, setStatusToast] = useState(null);
  const [reviewFor, setReviewFor] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "", busy: false, error: "" });
  const [reviewedIds, setReviewedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("skypc-reviewed-bookings") || "[]");
    } catch {
      return [];
    }
  });
  const statusMapRef = useRef({});
  const statusPrimedRef = useRef(false);

  const applyBookingItems = useCallback((items, { announce = false } = {}) => {
    const list = Array.isArray(items) ? items : [];
    if (announce && statusPrimedRef.current) {
      for (const item of list) {
        const id = String(item.id || "");
        const status = String(item.status || "NEW").toUpperCase();
        const prev = statusMapRef.current[id];
        if (prev && prev !== status && ["CONFIRMED", "ASSIGNED", "DONE", "CANCELLED"].includes(status)) {
          const label = notifyLabelForStatus(status);
          playNotifySound(label.kind);
          setStatusToast({
            id: `${id}-${status}`,
            title: label.title,
            detail: item.service || "Your booking"
          });
          window.setTimeout(
            () => setStatusToast((cur) => (cur?.id === `${id}-${status}` ? null : cur)),
            5000
          );
        }
        statusMapRef.current[id] = status;
      }
    } else {
      for (const item of list) {
        statusMapRef.current[String(item.id || "")] = String(item.status || "NEW").toUpperCase();
      }
      statusPrimedRef.current = true;
    }
    setBookings(list);
    storeBookingsCache(list);
  }, []);

  const loadBookings = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoadingBooks(true);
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
      applyBookingItems(Array.isArray(data.items) ? data.items : [], { announce: silent });
      setProfile({
        name: data.customer?.name || "",
        email: data.customer?.email || "",
        plotNo: "",
        streetAddress: data.customer?.address || "",
        address: data.customer?.address || "",
        pincode: data.customer?.pincode || "",
        lat: null,
        lng: null
      });
      storeCustomer(data.customer);
    } catch (error) {
      if (!silent) setNotice(error.message || "Could not load bookings");
    } finally {
      if (!silent) setLoadingBooks(false);
    }
  }, [applyBookingItems]);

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
        email: cached.email || "",
        plotNo: "",
        streetAddress: cached.address || "",
        address: cached.address || "",
        pincode: cached.pincode || "",
        lat: null,
        lng: null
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
    } else {
      // Login/signup must paint immediately — never wait on Neon/session APIs.
      setBoot(false);
      setLoadingBooks(false);
      setLoadingServices(false);
    }

    (async () => {
      try {
        // Auth screen: only need a light session check. Defer OTP + heavy data.
        const mePack = await fetch("/api/customer/me", {
          headers: { Accept: "application/json" }
        }).then((res) => res.json().then((data) => ({ ok: res.ok, data })));
        if (!alive) return;

        if (!mePack?.data?.customer?.phone) {
          storeCustomer(null);
          setCustomer(null);
          setBookings([]);
          setLoadingBooks(false);
          setLoadingServices(false);
          if (needsAuthUi) {
            fetch("/api/otp/status", { headers: { Accept: "application/json" } })
              .then((res) => res.json())
              .then((otp) => {
                if (!alive || !otp) return;
                setSignup((prev) => ({ ...prev, otpRequired: Boolean(otp.configured) }));
              })
              .catch(() => {});
          }
          return;
        }

        const meCustomer = mePack.data.customer;
        setCustomer(meCustomer);
        setProfile({
          name: meCustomer.name || "",
          email: meCustomer.email || "",
          plotNo: "",
          streetAddress: meCustomer.address || "",
          address: meCustomer.address || "",
          pincode: meCustomer.pincode || "",
          lat: null,
          lng: null
        });
        storeCustomer(meCustomer);

        const [booksPack, catalog] = await Promise.all([
          fetch("/api/customer/bookings", { headers: { Accept: "application/json" } }).then((res) =>
            res.json().then((data) => ({ ok: res.ok, status: res.status, data }))
          ),
          needsServices
            ? fetch("/api/catalog/services", { headers: { Accept: "application/json" } }).then((res) =>
                res.json()
              )
            : Promise.resolve(null)
        ]);
        if (!alive) return;

        if (booksPack.status === 401) {
          setCustomer(null);
          setBookings([]);
          storeCustomer(null);
        } else if (booksPack.ok) {
          const items = Array.isArray(booksPack.data.items) ? booksPack.data.items : [];
          applyBookingItems(items, { announce: false });
          if (booksPack.data.customer?.phone) {
            setCustomer(booksPack.data.customer);
            setProfile({
              name: booksPack.data.customer.name || "",
              email: booksPack.data.customer.email || "",
              plotNo: "",
              streetAddress: booksPack.data.customer.address || "",
              address: booksPack.data.customer.address || "",
              pincode: booksPack.data.customer.pincode || "",
              lat: null,
              lng: null
            });
            storeCustomer(booksPack.data.customer);
          }
        }
        setLoadingBooks(false);

        if (catalog) {
          const items = Array.isArray(catalog.items) ? catalog.items : [];
          setServices(items);
          storeServicesCache(items);
          setLoadingServices(false);
        } else if (needsServices) {
          await loadServices();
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
  }, [section, activePage, loadBookings, loadServices, applyBookingItems]);

  useEffect(() => {
    if (!customer?.phone) return undefined;
    const unlock = () => {
      unlockNotifySound();
    };
    document.addEventListener("pointerdown", unlock, { once: true, passive: true });
    const timer = setInterval(() => {
      loadBookings({ silent: true });
    }, 12000);
    return () => {
      clearInterval(timer);
      document.removeEventListener("pointerdown", unlock);
    };
  }, [customer?.phone, loadBookings]);

  useEffect(() => {
    if (!(signup.cooldown > 0 || forgot.cooldown > 0)) return undefined;
    const timer = setInterval(() => {
      setSignup((prev) => ({ ...prev, cooldown: Math.max(0, (prev.cooldown || 0) - 1) }));
      setForgot((prev) => ({ ...prev, cooldown: Math.max(0, (prev.cooldown || 0) - 1) }));
    }, 1000);
    return () => clearInterval(timer);
  }, [signup.cooldown > 0, forgot.cooldown > 0]);

  useEffect(() => {
    if (customer?.phone) return undefined;
    if (mode !== "signup" || signupStep !== 1) return undefined;
    if (signup.address.trim() || signup.locating) return undefined;
    let cancelled = false;
    (async () => {
      setSignup((prev) => ({ ...prev, locating: true, status: "Detecting current location…" }));
      try {
        const place = await detectCurrentLocation();
        if (cancelled) return;
        setSignup((prev) => {
          if (prev.address.trim()) {
            return { ...prev, locating: false, status: "" };
          }
          return {
            ...prev,
            locating: false,
            plotNo: place.plotNo || "",
            streetAddress: place.streetAddress || "",
            address: place.address,
            pincode: place.pincode || "",
            lat: place.lat,
            lng: place.lng,
            status: "Location found — open map to adjust pin or plot no."
          };
        });
      } catch {
        if (cancelled) return;
        setSignup((prev) => ({ ...prev, locating: false, status: "" }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [customer?.phone, mode, signupStep]);

  const openCount = useMemo(
    () =>
      bookings.filter((item) =>
        ["NEW", "CONFIRMED", "ASSIGNED"].includes(String(item.status || "NEW").toUpperCase())
      ).length,
    [bookings]
  );

  const pastCount = useMemo(
    () =>
      bookings.filter(
        (item) => !["NEW", "CONFIRMED", "ASSIGNED"].includes(String(item.status || "NEW").toUpperCase())
      ).length,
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
      // After login (or visiting /account while signed in), open home — not orders/tracking.
      if (nextPath) {
        router.replace(nextPath);
        return;
      }
      router.replace("/");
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
      return bookings.filter((item) =>
        ["NEW", "CONFIRMED", "ASSIGNED"].includes(String(item.status || "NEW").toUpperCase())
      );
    }
    if (bookingFilter === "past") {
      return bookings.filter(
        (item) => !["NEW", "CONFIRMED", "ASSIGNED"].includes(String(item.status || "NEW").toUpperCase())
      );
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
      router.push(nextPath || "/");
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
      const hint = data.debugOtp ? ` · Local OTP: ${data.debugOtp}` : "";
      setSignup((prev) => ({
        ...prev,
        busy: false,
        otpSent: true,
        status: (data.message || "OTP sent.") + hint,
        cooldown: Number(data.cooldownSec) || 45
      }));
    } catch (error) {
      setSignup((prev) => ({ ...prev, busy: false, error: error.message || "Could not send OTP." }));
    }
  }

  function goMode(next) {
    setMode(next);
    setSignupStep(1);
    setShowLoginPassword(false);
    setSignup((prev) => ({ ...prev, error: "", status: "" }));
    setLogin((prev) => ({ ...prev, error: "", status: "" }));
    setForgot((prev) => ({ ...prev, error: "", status: "" }));
  }

  function openSignupMap(event) {
    event?.preventDefault?.();
    event?.stopPropagation?.();
    // Warm leaflet chunk while opening.
    import("@/components/LocationMapPicker");
    setMapPicker({ open: true, target: "signup" });
  }

  function openProfileMap(event) {
    event?.preventDefault?.();
    event?.stopPropagation?.();
    import("@/components/LocationMapPicker");
    setMapPicker({ open: true, target: "profile" });
  }

  function applyMapPick(place) {
    const full = place.address || formatFullAddress(place.plotNo, place.streetAddress);
    if (mapPicker.target === "profile") {
      setProfile((prev) => ({
        ...prev,
        plotNo: place.plotNo || "",
        streetAddress: place.streetAddress || full,
        address: full,
        pincode: place.pincode || prev.pincode,
        lat: place.lat,
        lng: place.lng
      }));
      setNotice("Map location saved — edit plot no if needed.");
    } else {
      setSignup((prev) => ({
        ...prev,
        plotNo: place.plotNo || "",
        streetAddress: place.streetAddress || full,
        address: full,
        pincode: place.pincode || prev.pincode,
        lat: place.lat,
        lng: place.lng,
        error: "",
        status: "Map location added — edit plot no if needed."
      }));
    }
    setMapPicker({ open: false, target: "signup" });
  }

  function continueSignupStep(event) {
    event.preventDefault();
    const phone = signup.phone.replace(/\D/g, "").slice(-10);
    const email = signup.email.trim().toLowerCase();
    if (signup.name.trim().length < 2) {
      setSignup((prev) => ({ ...prev, error: "Enter your name." }));
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setSignup((prev) => ({ ...prev, error: "Phone number will be your user id." }));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setSignup((prev) => ({ ...prev, error: "Enter a valid email id." }));
      return;
    }
    const fullAddress = formatFullAddress(signup.plotNo, signup.streetAddress || signup.address);
    if (fullAddress.trim().length < 5) {
      setSignup((prev) => ({ ...prev, error: "Open map to pin your location, or type address." }));
      return;
    }
    setSignup((prev) => ({ ...prev, address: fullAddress, error: "" }));
    setSignupStep(2);
  }

  async function submitSignup(event) {
    event.preventDefault();
    if (signupStep === 1) {
      continueSignupStep(event);
      return;
    }
    const phone = signup.phone.replace(/\D/g, "").slice(-10);
    const email = signup.email.trim().toLowerCase();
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
          email,
          address: formatFullAddress(signup.plotNo, signup.streetAddress || signup.address).trim(),
          pincode: pincode || undefined,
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
      const hint = data.debugOtp ? ` · Local OTP: ${data.debugOtp}` : "";
      setForgot((prev) => ({
        ...prev,
        busy: false,
        phase: "reset",
        status: (data.message || "OTP sent.") + hint,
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
      router.push(nextPath || "/");
    } catch (error) {
      setForgot((prev) => ({ ...prev, busy: false, error: error.message || "Reset failed." }));
    }
  }

  async function submitReview(event) {
    event.preventDefault();
    if (!reviewFor?.id) return;
    const comment = String(reviewForm.comment || "").trim();
    if (comment.length < 3) {
      setReviewForm((prev) => ({ ...prev, error: "Write a short review (min 3 characters)" }));
      return;
    }
    setReviewForm((prev) => ({ ...prev, busy: true, error: "" }));
    try {
      const response = await fetch("/api/customer/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          bookingId: reviewFor.id,
          rating: Number(reviewForm.rating) || 5,
          comment,
          about: reviewFor.service || ""
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok && response.status !== 409) {
        throw new Error(data.error || "Could not save review");
      }
      const nextIds = Array.from(new Set([...(reviewedIds || []), reviewFor.id]));
      setReviewedIds(nextIds);
      try {
        localStorage.setItem("skypc-reviewed-bookings", JSON.stringify(nextIds));
      } catch {
        /* ignore */
      }
      setReviewFor(null);
      setReviewForm({ rating: 5, comment: "", busy: false, error: "" });
      setNotice("Thanks — your review was submitted");
    } catch (error) {
      setReviewForm((prev) => ({
        ...prev,
        busy: false,
        error: error.message || "Could not save review"
      }));
    }
  }

  async function saveProfile() {
    if (profile.name.trim().length < 2) {
      setNotice("Enter your name");
      return;
    }
    const email = profile.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setNotice("Enter a valid email id");
      return;
    }
    const fullAddress = formatFullAddress(profile.plotNo, profile.streetAddress || profile.address);
    if (fullAddress.trim().length < 5) {
      setNotice("Open map to pin your location, or type address");
      return;
    }
    setSavingProfile(true);
    try {
      const response = await fetch("/api/customer/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: profile.name.trim(),
          email,
          address: fullAddress.trim(),
          pincode: profile.pincode.replace(/\D/g, "").slice(0, 6) || ""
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

  const locationMap = mapPicker.open ? (
    <LocationMapPicker
      open
      initialLat={mapPicker.target === "profile" ? profile.lat : signup.lat}
      initialLng={mapPicker.target === "profile" ? profile.lng : signup.lng}
      initialPlotNo={mapPicker.target === "profile" ? profile.plotNo : signup.plotNo}
      initialStreet={
        mapPicker.target === "profile"
          ? profile.streetAddress || profile.address
          : signup.streetAddress || signup.address
      }
      onClose={() => setMapPicker({ open: false, target: mapPicker.target || "signup" })}
      onConfirm={applyMapPick}
    />
  ) : null;

  useEffect(() => {
    let alive = true;
    import("../js/theme.js")
      .then((theme) => {
        if (!alive) return;
        theme.wireThemeSystem();
        document.querySelectorAll(".header-actions, .account-theme-slot").forEach((slot) => {
          theme.ensureThemeToggle(slot);
        });
      })
      .catch(() => {
        /* ignore */
      });
    return () => {
      alive = false;
    };
  }, [customer?.phone, mode]);

  if (boot) {
    return <AccountLoading />;
  }

  if (!customer?.phone) {
    return (
      <>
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
              <div className="account-theme-slot" />
              <div className="account-trust-mini" aria-hidden="true">
                <span>Jaipur</span>
                <span>·</span>
                <span>Doorstep</span>
              </div>
            </div>

            <header className="account-auth-head">
              <div className="account-brand-mark">
                <img src="/images/logo.png" alt="" width="40" height="40" />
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
                  <div className="account-pass-row">
                    <input
                      type={showLoginPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder=""
                      aria-label="Password"
                      value={login.password}
                      onChange={(event) =>
                        setLogin((prev) => ({ ...prev, password: event.target.value, error: "" }))
                      }
                    />
                    <button
                      type="button"
                      className="account-pass-eye"
                      aria-label={showLoginPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                    >
                      {showLoginPassword ? "Hide" : "Show"}
                    </button>
                  </div>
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
                        Email id
                        <input
                          type="email"
                          autoComplete="email"
                          maxLength={120}
                          placeholder="name@email.com"
                          value={signup.email}
                          onChange={(event) =>
                            setSignup((prev) => ({
                              ...prev,
                              email: event.target.value.slice(0, 120),
                              error: ""
                            }))
                          }
                        />
                      </label>
                      <div className="account-grid-2">
                        <label className="account-field">
                          Plot / Flat no
                          <input
                            type="text"
                            maxLength={40}
                            placeholder="GH-2 / A-302"
                            value={signup.plotNo}
                            onChange={(event) =>
                              setSignup((prev) => {
                                const plotNo = event.target.value.slice(0, 40);
                                return {
                                  ...prev,
                                  plotNo,
                                  address: formatFullAddress(plotNo, prev.streetAddress || prev.address),
                                  error: "",
                                  status: ""
                                };
                              })
                            }
                          />
                        </label>
                        <label className="account-field">
                          <span className="account-field-label-row">
                            Area address
                            <em>auto</em>
                          </span>
                          <input
                            type="text"
                            maxLength={200}
                            placeholder={signup.locating ? "Detecting location…" : "Street, area · Jaipur"}
                            value={signup.streetAddress || signup.address}
                            onChange={(event) =>
                              setSignup((prev) => {
                                const streetAddress = event.target.value.slice(0, 200);
                                return {
                                  ...prev,
                                  streetAddress,
                                  address: formatFullAddress(prev.plotNo, streetAddress),
                                  error: "",
                                  status: ""
                                };
                              })
                            }
                          />
                        </label>
                      </div>
                      <button
                        type="button"
                        className="account-ghost account-map-btn"
                        disabled={signup.busy}
                        onClick={openSignupMap}
                      >
                        {signup.address ? "Change on map" : "Open map · pin & search"}
                      </button>
                      {signup.locating ? (
                        <p className="account-status">Detecting current location…</p>
                      ) : null}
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
      {locationMap}
      </>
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
            <img src="/images/logo.png" alt="" width="28" height="28" />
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
          <div className="account-appbar-tools">
            <div className="account-theme-slot" />
            <button type="button" className="account-appbar-logout" onClick={logout}>
              Logout
            </button>
          </div>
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
          <section className="account-section account-panel account-panel-page account-orders-panel">
            <div className="account-orders-toolbar">
              <div className="account-orders-toolbar-copy">
                <strong>Visit timeline</strong>
                <p>
                  {openCount
                    ? `${openCount} active · track confirmation to completion`
                    : "Book a visit and follow status here"}
                </p>
              </div>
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
            </div>

            {openCount > 0 && bookingFilter !== "open" ? (
              <div className="account-check-strip">
                <div>
                  <strong>
                    {openCount} open order{openCount === 1 ? "" : "s"}
                  </strong>
                  <p>SKYPC will call / WhatsApp to confirm visit time</p>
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
              <div className="account-empty account-orders-empty">
                <strong>
                  {bookingFilter === "open"
                    ? "No open orders"
                    : bookingFilter === "past"
                      ? "No past orders"
                      : "No orders yet"}
                </strong>
                <p>
                  {bookingFilter === "open"
                    ? "New bookings show up here under Open."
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
                const statusKey = String(item.status || "NEW").toUpperCase();
                const isOpen = statusKey === "NEW" || statusKey === "CONFIRMED" || statusKey === "ASSIGNED";
                const isDone = statusKey === "DONE";
                const alreadyReviewed = reviewedIds.includes(item.id);
                const progressMax = Math.max(timeline.steps.length - 1, 1);
                const progressFill = timeline.cancelled
                  ? "0%"
                  : `${Math.min(75, Math.round((Math.min(timeline.active, progressMax) / progressMax) * 75))}%`;
                return (
                  <li key={item.id} className={`account-order${isOpen ? " is-open" : ""}${isDone ? " is-done" : ""}${timeline.cancelled ? " is-cancelled" : ""}`}>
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
                        isDone ? " is-ok" : ""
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

                    <div
                      className={`account-timeline${timeline.cancelled ? " is-cancelled" : ""}`}
                      style={{ "--timeline-fill": progressFill }}
                    >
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
                          {isDone && !alreadyReviewed ? (
                            <button
                              type="button"
                              className="account-order-btn is-primary"
                              onClick={() => {
                                setReviewFor(item);
                                setReviewForm({ rating: 5, comment: "", busy: false, error: "" });
                              }}
                            >
                              Write a review
                            </button>
                          ) : null}
                          <Link
                            className={`account-order-btn${isDone && !alreadyReviewed ? "" : " is-primary"}`}
                            href={rebookHref(item)}
                          >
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
                    <dt>Email</dt>
                    <dd>{customer.email || "Not added yet"}</dd>
                  </div>
                  <div>
                    <dt>Address</dt>
                    <dd>{customer.address || "Not added yet"}</dd>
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
                    Email id
                    <input
                      type="email"
                      autoComplete="email"
                      maxLength={120}
                      placeholder="name@email.com"
                      value={profile.email}
                      onChange={(event) =>
                        setProfile((prev) => ({
                          ...prev,
                          email: event.target.value.slice(0, 120)
                        }))
                      }
                    />
                  </label>
                  <label className="account-field">
                    Plot / Flat no
                    <input
                      type="text"
                      maxLength={40}
                      placeholder="GH-2 / A-302 / Plot 14"
                      value={profile.plotNo}
                      onChange={(event) =>
                        setProfile((prev) => {
                          const plotNo = event.target.value.slice(0, 40);
                          return {
                            ...prev,
                            plotNo,
                            address: formatFullAddress(plotNo, prev.streetAddress || prev.address)
                          };
                        })
                      }
                    />
                  </label>
                  <label className="account-field">
                    <span className="account-field-label-row">
                      Area address
                      <em>Editable</em>
                    </span>
                    <input
                      type="text"
                      maxLength={200}
                      placeholder="Street, area · Jaipur"
                      value={profile.streetAddress || profile.address}
                      onChange={(event) =>
                        setProfile((prev) => {
                          const streetAddress = event.target.value.slice(0, 200);
                          return {
                            ...prev,
                            streetAddress,
                            address: formatFullAddress(prev.plotNo, streetAddress)
                          };
                        })
                      }
                    />
                  </label>
                  <button
                    type="button"
                    className="account-ghost account-map-btn"
                    disabled={savingProfile}
                    onClick={openProfileMap}
                  >
                    {profile.address ? "Change on map" : "Open map · pin & search"}
                  </button>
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

      {statusToast ? (
        <div className={`account-status-toast is-${String(statusToast.title || "").toLowerCase().includes("cancel") ? "cancel" : String(statusToast.title || "").toLowerCase().includes("done") ? "done" : "assigned"}`} role="status">
          <strong>{statusToast.title}</strong>
          <span>{statusToast.detail}</span>
        </div>
      ) : null}

      {reviewFor ? (
        <div className="account-review-backdrop" role="dialog" aria-modal="true" aria-label="Write a review">
          <form className="account-review-card" onSubmit={submitReview}>
            <div className="account-review-head">
              <div>
                <strong>Rate your visit</strong>
                <p>{reviewFor.service || "Service"} · #{shortOrderId(reviewFor.id)}</p>
              </div>
              <button
                type="button"
                className="account-ghost"
                onClick={() => {
                  setReviewFor(null);
                  setReviewForm({ rating: 5, comment: "", busy: false, error: "" });
                }}
              >
                Close
              </button>
            </div>
            <label className="account-field">
              Rating
              <select
                value={reviewForm.rating}
                disabled={reviewForm.busy}
                onChange={(e) => setReviewForm((prev) => ({ ...prev, rating: Number(e.target.value) || 5 }))}
              >
                <option value={5}>5 — Excellent</option>
                <option value={4}>4 — Good</option>
                <option value={3}>3 — Okay</option>
                <option value={2}>2 — Poor</option>
                <option value={1}>1 — Bad</option>
              </select>
            </label>
            <label className="account-field">
              Your review
              <textarea
                rows={4}
                value={reviewForm.comment}
                disabled={reviewForm.busy}
                onChange={(e) => setReviewForm((prev) => ({ ...prev, comment: e.target.value }))}
                placeholder="How was the technician visit?"
              />
            </label>
            {reviewForm.error ? <p className="account-error">{reviewForm.error}</p> : null}
            <button type="submit" className="account-primary" disabled={reviewForm.busy}>
              {reviewForm.busy ? "Sending…" : "Submit review"}
            </button>
          </form>
        </div>
      ) : null}

      {locationMap}
    </main>
  );
}
