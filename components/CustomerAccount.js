"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import AccountLoading from "@/components/AccountLoading";
import SiteChrome from "@/components/SiteChrome";
import { formatFullAddress, splitStoredAddress, stripLeadingPlot } from "@/lib/geo-format";
import { notifyLabelForStatus, playNotifySound, unlockNotifySound } from "@/lib/notify-sound";

function profileFromCustomer(customer) {
  const split = splitStoredAddress(customer?.address || "");
  const streetAddress = stripLeadingPlot(split.streetAddress, split.plotNo);
  return {
    name: customer?.name || "",
    phone: String(customer?.phone || "").replace(/\D/g, "").slice(-10),
    email: customer?.email || "",
    plotNo: split.plotNo,
    streetAddress,
    address: formatFullAddress(split.plotNo, streetAddress) || customer?.address || "",
    pincode: customer?.pincode || "",
    lat: null,
    lng: null
  };
}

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
  return "Booked";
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
      banner: "Booking confirmed",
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

const RATING_LABELS = {
  1: "Terrible",
  2: "Bad",
  3: "Okay",
  4: "Good",
  5: "Excellent"
};

const RATING_HINTS = {
  0: "Tap a star to rate",
  1: "Sorry to hear that. Tell us what went wrong.",
  2: "We'll work on it. What could be better?",
  3: "Thanks! What can we improve?",
  4: "Great! What did you like?",
  5: "Awesome! What did you love?"
};

const REVIEW_TAGS_GOOD = [
  "On-time arrival",
  "Polite technician",
  "Problem fixed",
  "Fair pricing",
  "Clean work",
  "Expert knowledge"
];

const REVIEW_TAGS_BAD = [
  "Late arrival",
  "Problem not fixed",
  "Too expensive",
  "Rude behaviour",
  "Messy work",
  "Poor communication"
];

const CANCEL_REASONS = [
  "Problem got fixed on its own",
  "Booked by mistake",
  "Want to change date / time",
  "Found a better price elsewhere",
  "Booked a different service",
  "Other reason"
];

function parseAmount(value) {
  const num = Number(String(value ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(num) ? num : 0;
}

function formatRupees(value) {
  const num = typeof value === "number" ? value : parseAmount(value);
  return `₹${num.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

function paymentState(status) {
  const key = String(status || "PENDING").toUpperCase();
  if (["PAID", "CAPTURED", "SUCCESS", "COMPLETED"].includes(key)) return { tone: "is-paid", label: "Paid" };
  if (key === "REFUNDED" || key === "PARTIALLY_REFUNDED") return { tone: "is-refunded", label: "Refunded" };
  if (key === "FAILED" || key === "CANCELLED") return { tone: "is-failed", label: "Failed" };
  return { tone: "is-pending", label: "Pending" };
}

function paymentMethodLabel(method) {
  const key = String(method || "UPI").toUpperCase();
  if (key.includes("CASH") || key === "COD") return { icon: "₹", label: "Cash" };
  if (key.includes("CARD")) return { icon: "▭", label: "Card" };
  if (key.includes("NET")) return { icon: "⌂", label: "Net banking" };
  if (key.includes("WALLET")) return { icon: "◎", label: "Wallet" };
  if (key.includes("RAZOR") || key.includes("ONLINE")) return { icon: "⚡", label: "Online" };
  return { icon: "⚡", label: "UPI" };
}

function storeCustomer(customer) {
  if (!customer?.phone) {
    localStorage.removeItem("skypc-customer");
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("skypc:customer", { detail: null }));
    }
    return;
  }
  const payload = {
    id: customer.id || null,
    phone: customer.phone,
    name: customer.name || "",
    email: customer.email || "",
    address: customer.address || "",
    pincode: customer.pincode || ""
  };
  localStorage.setItem("skypc-customer", JSON.stringify(payload));
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("skypc:customer", { detail: payload }));
  }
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
            const streetAddress =
              stripLeadingPlot(
                String(data?.streetAddress || data?.label || "").trim(),
                plotNo
              ) || "Jaipur";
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
          // High-accuracy first; fall back to network location if GPS times out.
          if (accurate && error && error.code !== 1) {
            ask(false);
            return;
          }
          reject(new Error("Allow location permission, or pick on map."));
        },
        {
          enableHighAccuracy: accurate,
          timeout: accurate ? 16000 : 12000,
          maximumAge: 0
        }
      );
    };
    ask(true);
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

  // Never read localStorage during render — server HTML must match the first client paint.
  // Cache is applied in the boot effect after mount (avoids SiteChrome vs AccountLoading hydration errors).
  const [boot, setBoot] = useState(true);
  const [sessionChecked, setSessionChecked] = useState(false);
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
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [signup, setSignup] = useState(emptySignup);
  const [forgot, setForgot] = useState(emptyForgot);
  const [profile, setProfile] = useState(() => profileFromCustomer(null));
  const [savingProfile, setSavingProfile] = useState(false);
  const [mapPicker, setMapPicker] = useState({ open: false, target: "signup" });
  const [notice, setNotice] = useState("");
  const [statusToast, setStatusToast] = useState(null);
  const [reviewFor, setReviewFor] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "", busy: false, error: "" });
  const [reviewHover, setReviewHover] = useState(0);
  const [reviewTags, setReviewTags] = useState([]);
  const [reviewedIds, setReviewedIds] = useState([]);
  const [payments, setPayments] = useState([]);
  const [cancellingId, setCancellingId] = useState("");
  const [cancelFor, setCancelFor] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelError, setCancelError] = useState("");
  const [detailId, setDetailId] = useState("");
  const [detailCopied, setDetailCopied] = useState(false);
  const [pwModal, setPwModal] = useState({
    open: false,
    current: "",
    next: "",
    confirm: "",
    busy: false,
    error: ""
  });
  const statusMapRef = useRef({});
  const statusPrimedRef = useRef(false);
  const profileDirtyRef = useRef(false);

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
        headers: { Accept: "application/json" },
        credentials: "same-origin",
        cache: "no-store"
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) {
        // Confirm logout via /me — don't wipe UI on a flaky bookings 401.
        const meRes = await fetch("/api/customer/me", {
          headers: { Accept: "application/json" },
          credentials: "same-origin",
          cache: "no-store"
        });
        const meData = await meRes.json().catch(() => null);
        if (meRes.ok && !meData?.customer?.phone) {
          setCustomer(null);
          setBookings([]);
          storeCustomer(null);
        }
        return;
      }
      if (!response.ok) throw new Error(data.error || "Could not load bookings");
      if (data.customer?.phone) setCustomer(data.customer);
      applyBookingItems(Array.isArray(data.items) ? data.items : [], { announce: silent });
      if (Array.isArray(data.payments)) setPayments(data.payments);
      // Silent poll must not wipe in-progress profile edits.
      if (!silent && !profileDirtyRef.current && data.customer) {
        setProfile(profileFromCustomer(data.customer));
      }
      if (data.customer?.phone) storeCustomer(data.customer);
    } catch (error) {
      if (!silent) setNotice(error.message || "Could not load bookings");
    } finally {
      if (!silent) setLoadingBooks(false);
    }
  }, [applyBookingItems]);

  const openCancel = useCallback((item) => {
    if (!item?.id) return;
    if (String(item.status || "NEW").toUpperCase() !== "NEW") {
      setNotice("Booking can only be cancelled while status is Booked.");
      return;
    }
    setCancelFor(item);
    setCancelReason("");
    setCancelError("");
  }, []);

  const closeCancel = useCallback(() => {
    if (cancellingId) return;
    setCancelFor(null);
    setCancelReason("");
    setCancelError("");
  }, [cancellingId]);

  const confirmCancel = useCallback(async () => {
    const item = cancelFor;
    if (!item?.id || cancellingId) return;
    if (!cancelReason) {
      setCancelError("Please select a reason to cancel.");
      return;
    }
    setCancellingId(item.id);
    setCancelError("");
    try {
      const res = await fetch("/api/customer/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ id: item.id, action: "cancel", reason: cancelReason })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Could not cancel booking.");
      }
      if (data.item) {
        setBookings((prev) => prev.map((row) => (row.id === data.item.id ? data.item : row)));
        statusMapRef.current[data.item.id] = "CANCELLED";
      } else {
        await loadBookings({ silent: true });
      }
      setCancelFor(null);
      setCancelReason("");
      setNotice(`Booking #${shortOrderId(item.id)} cancelled successfully.`);
    } catch (err) {
      setCancelError(err.message || "Could not cancel booking.");
    } finally {
      setCancellingId("");
    }
  }, [cancelFor, cancelReason, cancellingId, loadBookings]);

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
    // Safety: never trap the user on the skeleton if a request stalls.
    const bootTimer = window.setTimeout(() => {
      if (!alive) return;
      setSessionChecked(true);
      setBoot(false);
      setLoadingBooks(false);
      setLoadingServices(false);
    }, 4000);
    const cached = readStoredCustomer();
    const needsAuthUi = !section;
    const needsServices = activePage === "book";

    try {
      const reviewed = JSON.parse(localStorage.getItem("skypc-reviewed-bookings") || "[]");
      if (Array.isArray(reviewed)) setReviewedIds(reviewed);
    } catch {
      /* ignore */
    }

    if (cached?.phone) {
      setCustomer(cached);
      if (!profileDirtyRef.current) setProfile(profileFromCustomer(cached));
      const cachedBooks = readStoredBookings();
      if (cachedBooks.length) setBookings(cachedBooks);
      else setLoadingBooks(true);
      if (needsServices) {
        const cachedServices = readStoredServices();
        if (cachedServices.length) setServices(cachedServices);
        else setLoadingServices(true);
      }
      setBoot(false);
      setSessionChecked(true);
    } else {
      setLoadingBooks(false);
      setLoadingServices(false);
    }

    (async () => {
      try {
        // Auth screen: only need a light session check. Defer OTP + heavy data.
        const mePack = await fetch("/api/customer/me", {
          headers: { Accept: "application/json" },
          credentials: "same-origin",
          cache: "no-store"
        }).then((res) => res.json().then((data) => ({ ok: res.ok, data })).catch(() => ({ ok: res.ok, data: null })));
        if (!alive) return;

        // Only treat an explicit ok + null customer as logged out.
        // API/DB errors must not wipe a still-valid cookie/local session.
        if (mePack.ok && mePack.data && !mePack.data.customer?.phone) {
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

        if (!mePack.ok || !mePack.data?.customer?.phone) {
          setLoadingBooks(false);
          setLoadingServices(false);
          if (needsAuthUi && !cached?.phone) {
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
        profileDirtyRef.current = false;
        setProfile(profileFromCustomer(meCustomer));
        storeCustomer(meCustomer);

        const [booksPack, catalog] = await Promise.all([
          fetch("/api/customer/bookings", {
            headers: { Accept: "application/json" },
            credentials: "same-origin",
            cache: "no-store"
          }).then((res) =>
            res.json().then((data) => ({ ok: res.ok, status: res.status, data })).catch(() => ({
              ok: false,
              status: res.status,
              data: null
            }))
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
          setPayments([]);
          storeCustomer(null);
        } else if (booksPack.ok) {
          const items = Array.isArray(booksPack.data.items) ? booksPack.data.items : [];
          applyBookingItems(items, { announce: false });
          if (Array.isArray(booksPack.data.payments)) {
            setPayments(booksPack.data.payments);
          }
          if (booksPack.data.customer?.phone) {
            setCustomer(booksPack.data.customer);
            if (!profileDirtyRef.current) {
              setProfile(profileFromCustomer(booksPack.data.customer));
            }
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
        window.clearTimeout(bootTimer);
        if (alive) {
          setSessionChecked(true);
          setBoot(false);
        }
      }
    })();

    return () => {
      alive = false;
      window.clearTimeout(bootTimer);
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
    }, 30000);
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

  const detailItem = useMemo(
    () => (detailId ? bookings.find((item) => item.id === detailId) || null : null),
    [bookings, detailId]
  );

  useEffect(() => {
    if (!detailItem) return undefined;
    document.body.classList.add("skypc-dialog-open");
    const onKey = (event) => {
      if (event.key === "Escape") setDetailId("");
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("skypc-dialog-open");
      window.removeEventListener("keydown", onKey);
    };
  }, [detailItem]);

  function openOrderDetail(event, id) {
    if (event.target.closest("a, button, input, label, textarea, select")) return;
    setDetailCopied(false);
    setDetailId(id);
  }

  async function copyOrderId(id) {
    try {
      await navigator.clipboard.writeText(`#${shortOrderId(id)}`);
      setDetailCopied(true);
      window.setTimeout(() => setDetailCopied(false), 1600);
    } catch {
      /* clipboard blocked — ignore */
    }
  }

  const completedCount = useMemo(
    () =>
      bookings.filter((item) =>
        ["DONE", "COMPLETED"].includes(String(item.status || "").toUpperCase())
      ).length,
    [bookings]
  );

  const avatarInputRef = useRef(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarNotice, setAvatarNotice] = useState("");

  async function handleAvatarSelect(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setAvatarNotice("Photo 3 MB ya usse chhota hona chahiye.");
      return;
    }
    setUploadingAvatar(true);
    setAvatarNotice("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/customer/avatar", {
        method: "POST",
        body: form,
        credentials: "same-origin"
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.customer) {
        setAvatarNotice(data?.error || "Photo upload nahi ho paya.");
        return;
      }
      setCustomer(data.customer);
      setAvatarNotice("Profile photo updated.");
      window.dispatchEvent(new CustomEvent("skypc:customer-updated", { detail: data.customer }));
    } catch {
      setAvatarNotice("Network error. Dobara try karein.");
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleAvatarRemove() {
    setUploadingAvatar(true);
    setAvatarNotice("");
    try {
      const res = await fetch("/api/customer/avatar", {
        method: "DELETE",
        credentials: "same-origin"
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.customer) {
        setAvatarNotice(data?.error || "Photo remove nahi ho paya.");
        return;
      }
      setCustomer(data.customer);
      setAvatarNotice("Profile photo removed.");
      window.dispatchEvent(new CustomEvent("skypc:customer-updated", { detail: data.customer }));
    } catch {
      setAvatarNotice("Network error. Dobara try karein.");
    } finally {
      setUploadingAvatar(false);
    }
  }

  useEffect(() => {
    if (boot || !customer?.phone) return;
    if (openCount > 0) setBookingFilter("open");
    else if (bookings.length) setBookingFilter("all");
  }, [boot, customer?.phone, openCount, bookings.length]);

  useEffect(() => {
    if (boot || !sessionChecked) return;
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
        router.replace("/book");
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
  }, [boot, sessionChecked, customer?.phone, section, pathname, router, searchParams, nextPath]);

  useEffect(() => {
    if (!customer?.phone || activePage !== "book") return;
    if (!services.length && !loadingServices) loadServices();
  }, [customer?.phone, activePage, services.length, loadingServices, loadServices]);

  useEffect(() => {
    router.prefetch("/account/orders");
    router.prefetch("/book");
    router.prefetch("/account/profile");
  }, [router]);

  const filteredBookings = useMemo(() => {
    if (bookingFilter === "open") {
      return bookings.filter((item) =>
        ["NEW", "CONFIRMED", "ASSIGNED"].includes(String(item.status || "NEW").toUpperCase())
      );
    }
    if (bookingFilter === "completed") {
      return bookings.filter((item) =>
        ["DONE", "COMPLETED"].includes(String(item.status || "").toUpperCase())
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
      setLogin((prev) => ({ ...prev, error: "Apna 10-digit mobile number daalein." }));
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
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({ phone, password: login.password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Login failed.");
      setCustomer(data.customer);
      storeCustomer(data.customer);
      setSessionChecked(true);
      setBoot(false);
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
    const plotNo = String(place.plotNo || "").trim().slice(0, 40);
    const streetAddress = stripLeadingPlot(place.streetAddress || "", plotNo);
    const full = formatFullAddress(plotNo, streetAddress) || String(place.address || "").trim();
    if (mapPicker.target === "profile") {
      profileDirtyRef.current = true;
      setProfile((prev) => ({
        ...prev,
        plotNo,
        streetAddress,
        address: full,
        pincode: place.pincode || prev.pincode,
        lat: place.lat,
        lng: place.lng
      }));
      setNotice("Map location saved — edit plot no if needed.");
    } else {
      setSignup((prev) => ({
        ...prev,
        plotNo,
        streetAddress,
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

  async function continueSignupStep(event) {
    event.preventDefault();
    const phone = signup.phone.replace(/\D/g, "").slice(-10);
    const email = signup.email.trim().toLowerCase();
    if (signup.name.trim().length < 2) {
      setSignup((prev) => ({ ...prev, error: "Enter your name." }));
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setSignup((prev) => ({ ...prev, error: "Apna 10-digit mobile number daalein — yahi aapki login ID hogi." }));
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

    setSignup((prev) => ({ ...prev, busy: true, error: "", status: "" }));
    try {
      const response = await fetch("/api/customer/check-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ phone })
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && data.exists) {
        setSignup((prev) => ({ ...prev, busy: false, error: "" }));
        setSignupStep(1);
        setMode("login");
        setShowLoginPassword(false);
        setLogin((prev) => ({
          ...prev,
          phone,
          password: "",
          busy: false,
          status: "",
          error: data.message || "Already signed up on this number. Please login."
        }));
        return;
      }
    } catch (error) {
      // If check fails, still allow continue — final signup will catch duplicates.
    }

    setSignup((prev) => ({ ...prev, busy: false, address: fullAddress, error: "" }));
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
        credentials: "same-origin",
        cache: "no-store",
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
      if (!response.ok) {
        const msg = String(data.error || "Signup failed.");
        if (response.status === 409 || /already signed up/i.test(msg)) {
          setSignup((prev) => ({ ...prev, busy: false, error: "" }));
          setMode("login");
          setLogin((prev) => ({
            ...prev,
            phone,
            password: "",
            busy: false,
            status: "",
            error: msg
          }));
          return;
        }
        throw new Error(msg);
      }
      setCustomer(data.customer);
      storeCustomer(data.customer);
      setSessionChecked(true);
      setBoot(false);
      setNotice(data.message || "Account created");
      setSignupStep(1);
      setSignup((prev) => ({ ...emptySignup, otpRequired: prev.otpRequired }));
      await Promise.all([loadBookings(), loadServices()]);
      router.push(nextPath || "/book");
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
        credentials: "same-origin",
        cache: "no-store",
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
      setSessionChecked(true);
      setBoot(false);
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
    const rating = Number(reviewForm.rating) || 0;
    if (rating < 1) {
      setReviewForm((prev) => ({ ...prev, error: "Please tap a star to rate your visit" }));
      return;
    }
    const typed = String(reviewForm.comment || "").trim();
    const tagLine = reviewTags.length ? reviewTags.join(" · ") : "";
    const comment = [tagLine, typed].filter(Boolean).join("\n");
    if (comment.length < 3) {
      setReviewForm((prev) => ({
        ...prev,
        error: "Pick a highlight or write a few words about the visit"
      }));
      return;
    }
    setReviewForm((prev) => ({ ...prev, busy: true, error: "" }));
    try {
      const response = await fetch("/api/customer/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          bookingId: reviewFor.id,
          rating,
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
      setReviewForm({ rating: 0, comment: "", busy: false, error: "" });
      setReviewTags([]);
      setReviewHover(0);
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
    const phone = String(profile.phone || "").replace(/\D/g, "").slice(-10);
    if (phone.length !== 10) {
      setNotice("Enter a valid 10-digit phone number");
      return;
    }
    const email = profile.email.trim().toLowerCase();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setNotice("Enter a valid email id");
      return;
    }
    const streetOnly = stripLeadingPlot(profile.streetAddress || "", profile.plotNo);
    const fullAddress = formatFullAddress(profile.plotNo, streetOnly);
    if (fullAddress.trim().length < 5) {
      setNotice("Open map to pin your location, or type address");
      return;
    }
    setSavingProfile(true);
    setNotice("");
    try {
      const response = await fetch("/api/customer/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          name: profile.name.trim(),
          phone,
          email,
          address: fullAddress.trim(),
          pincode: profile.pincode.replace(/\D/g, "").slice(0, 6) || ""
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Could not save profile");
      setCustomer(data.customer);
      storeCustomer(data.customer);
      profileDirtyRef.current = false;
      setProfile(profileFromCustomer(data.customer));
      setNotice("Profile updated");
    } catch (error) {
      setNotice(error.message || "Could not save profile");
    } finally {
      setSavingProfile(false);
    }
  }

  async function logout() {
    await fetch("/api/customer/logout", {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store"
    });
    storeCustomer(null);
    setCustomer(null);
    setBookings([]);
    setSessionChecked(true);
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
          ? stripLeadingPlot(profile.streetAddress || "", profile.plotNo)
          : stripLeadingPlot(signup.streetAddress || "", signup.plotNo)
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
        document.querySelectorAll(".header-actions").forEach((slot) => {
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

  if (boot || !sessionChecked) {
    return <AccountLoading label={boot ? "Checking login…" : "Opening…"} />;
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
                    : "Ek baar sign up karein — aapka mobile number hi aapki login ID hogi"
                  : mode === "forgot"
                    ? "OTP se naya password set karein"
                    : "Apne mobile number aur password se login karein"}
              </p>
              <p className="account-instruct" role="note">
                {mode === "signup"
                  ? signupStep === 2
                    ? "Kam se kam 6 characters ka password banayein, wahi dobara confirm karein aur Create account dabayein."
                    : "Naam, mobile number, email aur address bharein. Account pehle se hai to Login karein."
                  : mode === "forgot"
                    ? "Registered mobile number daalein, OTP aane par naya password set karein."
                    : "Naye user hain? Sign up karein. Password yaad nahi? Forgot dabayein."}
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
                    Mobile number
                    <em>Login ID</em>
                  </span>
                  <div className="account-phone-row">
                    <span>+91</span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="10-digit mobile"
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
                      placeholder="Signup wala password"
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
                          Mobile number
                          <em>Login ID</em>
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
                      <div className="account-grid-address">
                        <label className="account-field">
                          <span className="account-field-label-row">
                            Plot / Flat / House no
                          </span>
                          <input
                            type="text"
                            maxLength={40}
                            placeholder="GH-2 / A-302"
                            value={signup.plotNo}
                            onChange={(event) =>
                              setSignup((prev) => {
                                const plotNo = event.target.value.slice(0, 40);
                                const streetAddress = stripLeadingPlot(prev.streetAddress, plotNo);
                                return {
                                  ...prev,
                                  plotNo,
                                  streetAddress,
                                  address: formatFullAddress(plotNo, streetAddress),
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
                            value={signup.streetAddress}
                            onChange={(event) =>
                              setSignup((prev) => {
                                const streetAddress = stripLeadingPlot(
                                  event.target.value.slice(0, 200),
                                  prev.plotNo
                                );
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
          crumb: "Book a service",
          heading: "Choose what you need",
          sub: "Laptop, PC, CCTV and more — doorstep in Jaipur."
        }
      : activePage === "profile"
        ? {
            title: "Profile",
            crumb: "Your Profile",
            heading: "Your Profile",
            sub: "Update name, email and visit address for faster booking."
          }
        : {
            title: "Orders",
            crumb: "Your Orders",
            heading: "Your Orders",
            sub: openCount
              ? `${openCount} open · SKYPC will call / WhatsApp to confirm.`
              : "Track visits, rebook, and message SKYPC anytime."
          };

  return (
    <SiteChrome current={activePage}>
      <div className={`account-page account-page-dash account-page-${activePage} is-site`}>
      <div className="account-shell account-shell-dash is-site">
        <nav className="account-crumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span>{pageMeta.crumb}</span>
        </nav>

        <header className="account-page-head">
          <div>
            <h1>{pageMeta.heading}</h1>
            <p>{pageMeta.sub}</p>
          </div>
          {activePage === "orders" ? (
            <Link className="account-page-head-cta" href="/book">
              Book a service
            </Link>
          ) : activePage === "profile" ? (
            <Link className="account-page-head-cta is-ghost" href="/account/orders">
              View orders
            </Link>
          ) : null}
        </header>

        {activePage === "orders" ? (
          <section className="account-section account-orders-panel is-site is-advanced">
            <div className="account-orders-toolbar is-advanced">
              <div className="account-filter-row is-segment" role="tablist" aria-label="Order filters">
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
                  className={bookingFilter === "completed" ? "is-on" : ""}
                  onClick={() => setBookingFilter("completed")}
                >
                  Completed ☑️ <em>{completedCount}</em>
                </button>
                <button
                  type="button"
                  className={bookingFilter === "payments" ? "is-on" : ""}
                  onClick={() => setBookingFilter("payments")}
                >
                  Payments <em>{payments.length}</em>
                </button>
              </div>
              <p className="account-orders-toolbar-hint">
                Live booking status · call or WhatsApp anytime
              </p>
            </div>

            {openCount > 0 && bookingFilter !== "open" && bookingFilter !== "payments" ? (
              <div className="account-check-strip is-advanced">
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

            {bookingFilter === "payments" ? (
              !loadingBooks && !payments.length ? (
                <div className="account-empty account-orders-empty is-site is-advanced">
                  <strong>No payments yet</strong>
                  <p>Your completed and pending SKYPC payments will appear here.</p>
                  <Link className="account-primary" href="/book">
                    Book a service
                  </Link>
                </div>
              ) : (
                <div className="account-pay">
                  {(() => {
                    let paid = 0;
                    let paidCount = 0;
                    let pending = 0;
                    let pendingCount = 0;
                    let refunded = 0;
                    for (const pay of payments) {
                      const state = paymentState(pay.status);
                      const amt = parseAmount(pay.amount);
                      if (state.tone === "is-paid") {
                        paid += amt;
                        paidCount += 1;
                      } else if (state.tone === "is-pending") {
                        pending += amt;
                        pendingCount += 1;
                      }
                      for (const rf of pay.refunds || []) refunded += parseAmount(rf.amount);
                    }
                    return (
                      <div className="account-pay-summary">
                        <div className="account-pay-stat is-paid">
                          <span>Total paid</span>
                          <strong>{formatRupees(paid)}</strong>
                          <em>
                            {paidCount} payment{paidCount === 1 ? "" : "s"}
                          </em>
                        </div>
                        <div className="account-pay-stat is-pending">
                          <span>Pending</span>
                          <strong>{pending > 0 ? formatRupees(pending) : pendingCount}</strong>
                          <em>
                            {pending > 0
                              ? `${pendingCount} booking${pendingCount === 1 ? "" : "s"}`
                              : pendingCount
                                ? "Pay after service"
                                : "Nothing due"}
                          </em>
                        </div>
                        <div className="account-pay-stat is-refunded">
                          <span>Refunded</span>
                          <strong>{formatRupees(refunded)}</strong>
                        </div>
                      </div>
                    );
                  })()}

                  <ul className="account-payment-list">
                    {payments.map((pay) => {
                      const state = paymentState(pay.status);
                      const method = paymentMethodLabel(pay.method);
                      const title = pay.order?.service || pay.notes || "SKYPC doorstep service";
                      const bookingRef = String(pay.txnId || "").startsWith("BK-")
                        ? String(pay.txnId).slice(3)
                        : "";
                      const orderRef =
                        pay.order?.orderNumber || shortOrderId(bookingRef || pay.orderId || pay.id);
                      return (
                        <li key={pay.id} className={`account-payment-card ${state.tone}`}>
                          <span className="account-payment-icon" aria-hidden="true">
                            {method.icon}
                          </span>
                          <div className="account-payment-body">
                            <div className="account-payment-row">
                              <strong className="account-payment-title">{title}</strong>
                              <strong className="account-payment-amount">
                                {parseAmount(pay.amount) > 0 ? formatRupees(pay.amount) : "Price on visit"}
                              </strong>
                            </div>
                            <div className="account-payment-row">
                              <p className="account-payment-meta">
                                {method.label} · {formatWhen(pay.createdAt)}
                              </p>
                              <span className={`account-payment-pill ${state.tone}`}>
                                <i aria-hidden="true" />
                                {state.label}
                              </span>
                            </div>
                            <p className="account-payment-ref">
                              Order #{orderRef}
                              {pay.txnId && !bookingRef ? <> · Txn {String(pay.txnId).slice(-10)}</> : null}
                            </p>
                            {Array.isArray(pay.refunds) && pay.refunds.length > 0 ? (
                              <div className="account-payment-refunds">
                                {pay.refunds.map((rf) => (
                                  <span key={rf.id} className="account-payment-refund-chip">
                                    ↩ Refund {formatRupees(rf.amount)} ·{" "}
                                    {String(rf.status || "processed").toLowerCase()}
                                  </span>
                                ))}
                              </div>
                            ) : null}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="account-pay-foot">
                    Payment issue? <a href="https://wa.me/919024683436" target="_blank" rel="noopener noreferrer">WhatsApp support</a> with your order number.
                  </p>
                </div>
              )
            ) : (
              <>
            {!loadingBooks && !filteredBookings.length ? (
              <div className="account-empty account-orders-empty is-site is-advanced">
                <strong>
                  {bookingFilter === "open"
                    ? "No open orders"
                    : bookingFilter === "completed"
                      ? "No completed orders"
                      : "No orders yet"}
                </strong>
                <p>
                  {bookingFilter === "open"
                    ? "New bookings show up here under Open."
                    : "Book a doorstep visit and check status here anytime."}
                </p>
                <Link className="account-primary" href="/book">
                  Book a service
                </Link>
              </div>
            ) : null}

            <ul className="account-order-list is-site is-advanced">
              {filteredBookings.map((item) => {
                const timeline = orderTimeline(item.status);
                const statusKey = String(item.status || "NEW").toUpperCase();
                const isOpen = statusKey === "NEW" || statusKey === "CONFIRMED" || statusKey === "ASSIGNED";
                const canCancel = statusKey === "NEW";
                const isDone = statusKey === "DONE";
                const alreadyReviewed = reviewedIds.includes(item.id);
                const bookingPay = payments.find(
                  (p) => p.txnId === `BK-${item.id}` || p.orderId === item.id
                );
                const bookingPayState = bookingPay ? paymentState(bookingPay.status) : null;
                const bookingPayMethod = bookingPay ? paymentMethodLabel(bookingPay.method) : null;
                const progressMax = Math.max(timeline.steps.length - 1, 1);
                const progressFill = timeline.cancelled
                  ? "0%"
                  : `${Math.min(75, Math.round((Math.min(timeline.active, progressMax) / progressMax) * 75))}%`;
                return (
                  <li
                    key={item.id}
                    className={`account-order is-site is-advanced is-clickable${isOpen ? " is-open" : ""}${isDone ? " is-done" : ""}${timeline.cancelled ? " is-cancelled" : ""}`}
                    tabIndex={0}
                    title="View order details"
                    onClick={(event) => openOrderDetail(event, item.id)}
                    onKeyDown={(event) => {
                      if (event.target !== event.currentTarget) return;
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setDetailCopied(false);
                        setDetailId(item.id);
                      }
                    }}
                  >
                    <div className="account-order-top">
                      <div className="account-order-identity">
                        <span className="account-order-thumb" aria-hidden="true">
                          {serviceThumb(item.service)}
                        </span>
                        <div className="account-order-copy">
                          <div className="account-order-title-row">
                            <strong>{item.service}</strong>
                            <div className="account-order-badges">
                              <span className={`account-pill ${statusTone(item.status)}`}>
                                {statusLabel(item.status)}
                              </span>
                              {bookingPay && !timeline.cancelled ? (
                                <span
                                  className={`account-order-pay-pill ${bookingPayState.tone}`}
                                  title="Payment status"
                                >
                                  {bookingPayState.tone === "is-paid"
                                    ? `✓ Paid${bookingPayMethod ? ` · ${bookingPayMethod.label}` : ""}${
                                        parseAmount(bookingPay.amount) > 0
                                          ? ` · ${formatRupees(bookingPay.amount)}`
                                          : ""
                                      }`
                                    : bookingPayState.tone === "is-pending"
                                      ? `Payment: Pending${
                                          parseAmount(bookingPay.amount) > 0
                                            ? ` · ${formatRupees(bookingPay.amount)}`
                                            : ""
                                        }`
                                      : `Payment: ${bookingPayState.label}`}
                                </span>
                              ) : null}
                            </div>
                          </div>
                          <p className="account-order-issue">
                            {item.issue || item.device || "Doorstep visit"}
                          </p>
                          <p className="account-order-meta-line">
                            <span>#{shortOrderId(item.id)}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatWhen(item.createdAt)}</span>
                            {item.device ? (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{item.device}</span>
                              </>
                            ) : null}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div
                      className={`account-timeline is-compact${timeline.cancelled ? " is-cancelled" : ""}`}
                      style={{ "--timeline-fill": progressFill }}
                      aria-label="Order progress"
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

                    <div
                      className={`account-order-next${timeline.cancelled ? " is-bad" : ""}${
                        isDone ? " is-ok" : ""
                      }`}
                    >
                      <strong>{timeline.banner}</strong>
                      <span>{timeline.next}</span>
                    </div>

                    <div className="account-order-foot">
                      <p className="account-order-place" title={item.area || "Jaipur"}>
                        <span aria-hidden="true">📍</span>
                        <span>{item.area || "Jaipur"}</span>
                      </p>
                      <div className="account-order-actions">
                        <button
                          type="button"
                          className="account-order-btn is-details"
                          onClick={() => {
                            setDetailCopied(false);
                            setDetailId(item.id);
                          }}
                        >
                          Details
                        </button>
                        {isOpen ? (
                          <>
                            {canCancel ? (
                              <button
                                type="button"
                                className="account-order-btn is-cancel"
                                disabled={cancellingId === item.id}
                                onClick={() => openCancel(item)}
                              >
                                {cancellingId === item.id ? "Cancelling…" : "Cancel booking"}
                              </button>
                            ) : null}
                            <a className="account-order-btn is-call" href="tel:+919024683436">
                              Call
                            </a>
                            <a
                              className="account-order-btn is-wa"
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
                                  setReviewForm({ rating: 0, comment: "", busy: false, error: "" });
                                  setReviewTags([]);
                                  setReviewHover(0);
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
                              className="account-order-btn is-wa"
                              href="https://wa.me/919024683436"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              WhatsApp
                            </a>
                          </>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
              </>
            )}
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
          <section className="account-section account-profile-panel is-site">
            <aside className="account-profile-aside">
              <div className="account-profile-identity">
                <span className="account-avatar" aria-hidden={customer.avatarUrl ? undefined : "true"}>
                  {customer.avatarUrl ? (
                    <img src={customer.avatarUrl} alt={customer.name || "Profile photo"} />
                  ) : (
                    initials
                  )}
                </span>
                <div>
                  <strong>{customer.name || "Your name"}</strong>
                  <p>+91 {maskPhone(customer.phone)}</p>
                </div>
              </div>
              <div className="account-avatar-actions">
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  hidden
                  onChange={handleAvatarSelect}
                />
                <button
                  type="button"
                  className="account-avatar-btn"
                  disabled={uploadingAvatar}
                  onClick={() => avatarInputRef.current?.click()}
                >
                  {uploadingAvatar
                    ? "Saving..."
                    : customer.avatarUrl
                      ? "Change photo"
                      : "Upload photo"}
                </button>
                {customer.avatarUrl ? (
                  <button
                    type="button"
                    className="account-avatar-btn is-remove"
                    disabled={uploadingAvatar}
                    onClick={handleAvatarRemove}
                  >
                    Remove
                  </button>
                ) : null}
              </div>
              {avatarNotice ? <p className="account-avatar-note">{avatarNotice}</p> : null}
              <ul className="account-profile-aside-links">
                <li>
                  <Link href="/account/orders">Your Orders</Link>
                  <span>
                    {bookings.length} total · {openCount} open
                  </span>
                </li>
                <li>
                  <Link href="/book">Book a service</Link>
                  <span>Doorstep visit in Jaipur</span>
                </li>
              </ul>
              <button type="button" className="account-profile-signout" onClick={logout}>
                Sign out
              </button>
            </aside>

            <div className="account-profile-main">
              <div className="account-profile-block">
                <div className="account-profile-block-head">
                  <h2>Personal details</h2>
                  <p>Used on bookings and technician calls</p>
                </div>
                <p className="account-instruct" role="note">
                  Update your details below and click Save changes. Your mobile number is your login ID.
                </p>
                <div className="account-profile-form is-grid">
                  <label className="account-field">
                    Full name
                    <input
                      type="text"
                      maxLength={80}
                      placeholder="Full name"
                      value={profile.name}
                      onChange={(event) => {
                        profileDirtyRef.current = true;
                        setProfile((prev) => ({ ...prev, name: event.target.value.slice(0, 80) }));
                      }}
                    />
                  </label>
                  <label className="account-field">
                    Phone
                    <input
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      maxLength={10}
                      placeholder="10-digit mobile"
                      value={profile.phone}
                      onChange={(event) => {
                        profileDirtyRef.current = true;
                        setProfile((prev) => ({
                          ...prev,
                          phone: event.target.value.replace(/\D/g, "").slice(0, 10)
                        }));
                      }}
                    />
                  </label>
                  <label className="account-field is-wide">
                    Email
                    <input
                      type="email"
                      autoComplete="email"
                      maxLength={120}
                      placeholder="name@email.com"
                      value={profile.email}
                      onChange={(event) => {
                        profileDirtyRef.current = true;
                        setProfile((prev) => ({
                          ...prev,
                          email: event.target.value.slice(0, 120)
                        }));
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="account-profile-block">
                <div className="account-profile-block-head">
                  <h2>Visit address</h2>
                  <p>Saved for doorstep service in Jaipur</p>
                </div>
                <p className="account-instruct" role="note">
                  Enter your house/flat number and area, or pin your exact location on the map.
                </p>
                <div className="account-profile-form is-grid">
                  <label className="account-field">
                    Plot / Flat / House no
                    <input
                      type="text"
                      maxLength={40}
                      placeholder="GH-2 / A-302 / Plot 14"
                      value={profile.plotNo}
                      onChange={(event) => {
                        profileDirtyRef.current = true;
                        setProfile((prev) => {
                          const plotNo = event.target.value.slice(0, 40);
                          const streetAddress = stripLeadingPlot(prev.streetAddress, plotNo);
                          return {
                            ...prev,
                            plotNo,
                            streetAddress,
                            address: formatFullAddress(plotNo, streetAddress)
                          };
                        });
                      }}
                    />
                  </label>
                  <label className="account-field is-wide">
                    Street / area
                    <input
                      type="text"
                      maxLength={200}
                      placeholder="Street, landmark · Jaipur"
                      value={profile.streetAddress}
                      onChange={(event) => {
                        profileDirtyRef.current = true;
                        setProfile((prev) => {
                          const streetAddress = stripLeadingPlot(
                            event.target.value.slice(0, 200),
                            prev.plotNo
                          );
                          return {
                            ...prev,
                            streetAddress,
                            address: formatFullAddress(prev.plotNo, streetAddress)
                          };
                        });
                      }}
                    />
                  </label>
                  <div className="account-profile-map-row is-wide">
                    <button
                      type="button"
                      className="account-ghost account-map-btn"
                      disabled={savingProfile}
                      onClick={openProfileMap}
                    >
                      {profile.address ? "Change on map" : "Pin address on map"}
                    </button>
                    {profile.address ? (
                      <p className="account-profile-map-preview">{profile.address}</p>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="account-profile-block is-security">
                <div className="account-profile-block-head">
                  <h2>Login & security</h2>
                  <p>Phone number is your account id</p>
                </div>
                <div className="account-profile-actions is-site">
                  <button
                    type="button"
                    className="account-primary"
                    disabled={savingProfile}
                    onClick={saveProfile}
                  >
                    {savingProfile ? "Saving…" : "Save changes"}
                  </button>
                  <button
                    type="button"
                    className="account-ghost"
                    onClick={() => {
                      setPwModal({
                        open: true,
                        current: "",
                        next: "",
                        confirm: "",
                        busy: false,
                        error: ""
                      });
                    }}
                  >
                    Change password
                  </button>
                </div>
                {notice ? <p className="account-status">{notice}</p> : null}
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
          <form className="account-review-card is-pro" onSubmit={submitReview}>
            <button
              type="button"
              className="account-sheet-close"
              aria-label="Close"
              disabled={reviewForm.busy}
              onClick={() => {
                setReviewFor(null);
                setReviewForm({ rating: 0, comment: "", busy: false, error: "" });
                setReviewTags([]);
                setReviewHover(0);
              }}
            >
              ×
            </button>
            <div className="account-sheet-order">
              <span className="account-order-thumb" aria-hidden="true">
                {serviceThumb(reviewFor.service)}
              </span>
              <div>
                <strong>{reviewFor.service || "Service"}</strong>
                <p>
                  Order #{shortOrderId(reviewFor.id)}
                  {reviewFor.updatedAt ? <> · {formatWhen(reviewFor.updatedAt)}</> : null}
                </p>
              </div>
            </div>

            <div className="account-rate-block">
              <h3>How was your visit?</h3>
              <div
                className="account-star-picker"
                role="radiogroup"
                aria-label="Star rating"
                onMouseLeave={() => setReviewHover(0)}
              >
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = star <= (reviewHover || reviewForm.rating);
                  return (
                    <button
                      key={star}
                      type="button"
                      role="radio"
                      aria-checked={reviewForm.rating === star}
                      aria-label={`${star} star — ${RATING_LABELS[star]}`}
                      className={`account-star-btn${active ? " is-lit" : ""}`}
                      disabled={reviewForm.busy}
                      onMouseEnter={() => setReviewHover(star)}
                      onClick={() => {
                        const wasGood = (reviewForm.rating || 0) >= 4;
                        if (reviewForm.rating && wasGood !== star >= 4) setReviewTags([]);
                        setReviewForm((prev) => ({ ...prev, rating: star, error: "" }));
                      }}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 2.6l2.9 5.88 6.49.94-4.7 4.58 1.11 6.47L12 17.42l-5.8 3.05 1.11-6.47-4.7-4.58 6.49-.94L12 2.6z" />
                      </svg>
                    </button>
                  );
                })}
              </div>
              <p
                className={`account-rate-label${
                  reviewHover || reviewForm.rating ? ` is-r${reviewHover || reviewForm.rating}` : ""
                }`}
              >
                {RATING_LABELS[reviewHover || reviewForm.rating] || "Tap to rate"}
              </p>
              <p className="account-rate-hint">{RATING_HINTS[reviewHover || reviewForm.rating || 0]}</p>
            </div>

            {reviewForm.rating ? (
              <div className="account-rate-tags" role="group" aria-label="Highlights">
                {(reviewForm.rating >= 4 ? REVIEW_TAGS_GOOD : REVIEW_TAGS_BAD).map((tag) => {
                  const on = reviewTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      aria-pressed={on}
                      className={`account-rate-tag${on ? " is-on" : ""}`}
                      disabled={reviewForm.busy}
                      onClick={() =>
                        setReviewTags((prev) => (on ? prev.filter((t) => t !== tag) : [...prev, tag]))
                      }
                    >
                      {on ? "✓ " : ""}
                      {tag}
                    </button>
                  );
                })}
              </div>
            ) : null}

            {reviewForm.rating ? (
              <label className="account-field account-rate-text">
                <span>Write a review (optional)</span>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={reviewForm.comment}
                  disabled={reviewForm.busy}
                  onChange={(e) => setReviewForm((prev) => ({ ...prev, comment: e.target.value }))}
                  placeholder="Tell others about the technician, timing and work quality…"
                />
                <em>{String(reviewForm.comment || "").length}/500</em>
              </label>
            ) : null}

            {reviewForm.error ? <p className="account-error">{reviewForm.error}</p> : null}
            <button
              type="submit"
              className="account-primary account-sheet-submit"
              disabled={reviewForm.busy || !reviewForm.rating}
            >
              {reviewForm.busy ? "Submitting…" : "Submit review"}
            </button>
          </form>
        </div>
      ) : null}

      {detailItem
        ? (() => {
            const item = detailItem;
            const timeline = orderTimeline(item.status);
            const statusKey = String(item.status || "NEW").toUpperCase();
            const isOpen = statusKey === "NEW" || statusKey === "CONFIRMED" || statusKey === "ASSIGNED";
            const canCancel = statusKey === "NEW";
            const pay = payments.find((p) => p.txnId === `BK-${item.id}` || p.orderId === item.id);
            const payState = pay ? paymentState(pay.status) : null;
            const payMethod = pay ? paymentMethodLabel(pay.method) : null;
            const lines = String(item.issue || "")
              .split(";")
              .map((part) => part.trim())
              .filter(Boolean)
              .map((part) => {
                const price = (part.match(/₹\s?[\d,]+(?:\.\d+)?/) || [""])[0].replace(/\s/g, "");
                const label = part
                  .replace(/\s*·?\s*from\s*₹\s?[\d,]+(?:\.\d+)?/i, "")
                  .replace(/\s*·?\s*₹\s?[\d,]+(?:\.\d+)?/, "")
                  .trim();
                return { label: label || part, price };
              });
            return (
              <div
                className="account-review-backdrop"
                role="dialog"
                aria-modal="true"
                aria-label="Order details"
                onClick={(e) => {
                  if (e.target === e.currentTarget) setDetailId("");
                }}
              >
                <div className="account-review-card is-pro account-detail-card">
                  <button
                    type="button"
                    className="account-sheet-close"
                    aria-label="Close"
                    onClick={() => setDetailId("")}
                  >
                    ×
                  </button>

                  <div className="account-sheet-order">
                    <span className="account-order-thumb" aria-hidden="true">
                      {serviceThumb(item.service)}
                    </span>
                    <div>
                      <strong>{item.service || "Service"}</strong>
                      <p>Booked {formatWhen(item.createdAt)}</p>
                    </div>
                  </div>

                  <div className="account-detail-idrow">
                    <span className={`account-pill ${statusTone(item.status)}`}>
                      {statusLabel(item.status)}
                    </span>
                    <button
                      type="button"
                      className="account-detail-copy"
                      onClick={() => copyOrderId(item.id)}
                      title="Copy order ID"
                    >
                      Order #{shortOrderId(item.id)}
                      <em>{detailCopied ? "Copied" : "Copy"}</em>
                    </button>
                  </div>

                  <ol className={`account-detail-steps${timeline.cancelled ? " is-cancelled" : ""}`}>
                    {timeline.steps.map((step, index) => {
                      const state = timeline.cancelled
                        ? ""
                        : index < timeline.active
                          ? " is-done"
                          : index === timeline.active
                            ? " is-current"
                            : "";
                      return (
                        <li key={step.id} className={`account-detail-step${state}`}>
                          <i aria-hidden="true" />
                          <span>{step.label}</span>
                        </li>
                      );
                    })}
                  </ol>
                  <div
                    className={`account-order-next${timeline.cancelled ? " is-bad" : ""}${
                      statusKey === "DONE" ? " is-ok" : ""
                    }`}
                  >
                    <strong>{timeline.banner}</strong>
                    <span>{timeline.next}</span>
                  </div>

                  {lines.length ? (
                    <section className="account-detail-block">
                      <h4>Booked services</h4>
                      <ul className="account-detail-lines">
                        {lines.map((line, index) => (
                          <li key={`${line.label}-${index}`}>
                            <span>{line.label}</span>
                            {line.price ? <strong>from {line.price}</strong> : null}
                          </li>
                        ))}
                      </ul>
                      <p className="account-detail-hint">
                        Final price is confirmed by the technician after checking the device.
                      </p>
                    </section>
                  ) : null}

                  <section className="account-detail-block">
                    <h4>Visit details</h4>
                    <dl className="account-detail-grid">
                      {item.device ? (
                        <>
                          <dt>Device</dt>
                          <dd>{item.device}</dd>
                        </>
                      ) : null}
                      {item.plan ? (
                        <>
                          <dt>Plan</dt>
                          <dd>{item.plan}</dd>
                        </>
                      ) : null}
                      <dt>Address</dt>
                      <dd>{item.area || "Jaipur"}</dd>
                      {item.name ? (
                        <>
                          <dt>Name</dt>
                          <dd>{item.name}</dd>
                        </>
                      ) : null}
                      {item.mobile ? (
                        <>
                          <dt>Mobile</dt>
                          <dd>+91 {item.mobile}</dd>
                        </>
                      ) : null}
                      {item.updatedAt ? (
                        <>
                          <dt>Last update</dt>
                          <dd>{formatWhen(item.updatedAt)}</dd>
                        </>
                      ) : null}
                    </dl>
                  </section>

                  {pay && !timeline.cancelled ? (
                    <section className="account-detail-block">
                      <h4>Payment</h4>
                      <dl className="account-detail-grid">
                        <dt>Status</dt>
                        <dd>
                          <span className={`account-order-pay-pill ${payState.tone}`}>{payState.label}</span>
                        </dd>
                        {parseAmount(pay.amount) > 0 ? (
                          <>
                            <dt>Amount</dt>
                            <dd>{formatRupees(pay.amount)}</dd>
                          </>
                        ) : null}
                        {payMethod ? (
                          <>
                            <dt>Method</dt>
                            <dd>{payMethod.label}</dd>
                          </>
                        ) : null}
                      </dl>
                    </section>
                  ) : null}

                  <div className="account-detail-actions">
                    {isOpen && canCancel ? (
                      <button
                        type="button"
                        className="account-order-btn is-cancel"
                        onClick={() => {
                          setDetailId("");
                          openCancel(item);
                        }}
                      >
                        Cancel booking
                      </button>
                    ) : null}
                    <a className="account-order-btn is-call" href="tel:+919024683436">
                      Call
                    </a>
                    <a
                      className="account-order-btn is-wa"
                      href={`https://wa.me/919024683436?text=${encodeURIComponent(
                        `Hi SKYPC, order #${shortOrderId(item.id)} (${item.service || "service"}) ke baare me baat karni hai.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      WhatsApp
                    </a>
                    <Link className="account-order-btn" href={rebookHref(item)}>
                      Book again
                    </Link>
                  </div>
                </div>
              </div>
            );
          })()
        : null}

      {cancelFor ? (
        <div
          className="account-review-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Cancel booking"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeCancel();
          }}
        >
          <div className="account-review-card is-pro is-cancel-sheet">
            <button
              type="button"
              className="account-sheet-close"
              aria-label="Close"
              disabled={Boolean(cancellingId)}
              onClick={closeCancel}
            >
              ×
            </button>
            <div className="account-cancel-head">
              <span className="account-cancel-icon" aria-hidden="true">!</span>
              <div>
                <h3>Cancel this booking?</h3>
                <p>Free cancellation before SKYPC confirms your visit.</p>
              </div>
            </div>

            <div className="account-sheet-order is-boxed">
              <span className="account-order-thumb" aria-hidden="true">
                {serviceThumb(cancelFor.service)}
              </span>
              <div>
                <strong>{cancelFor.service || "Service"}</strong>
                <p>
                  Order #{shortOrderId(cancelFor.id)} · {formatWhen(cancelFor.createdAt)}
                </p>
              </div>
              <span className="account-cancel-badge">Booked</span>
            </div>

            <fieldset className="account-cancel-reasons" disabled={Boolean(cancellingId)}>
              <legend>Why are you cancelling?</legend>
              {CANCEL_REASONS.map((reason) => (
                <label
                  key={reason}
                  className={`account-cancel-reason${cancelReason === reason ? " is-on" : ""}`}
                >
                  <input
                    type="radio"
                    name="cancel-reason"
                    value={reason}
                    checked={cancelReason === reason}
                    onChange={() => {
                      setCancelReason(reason);
                      setCancelError("");
                    }}
                  />
                  <span>{reason}</span>
                </label>
              ))}
            </fieldset>

            {cancelError ? <p className="account-error">{cancelError}</p> : null}

            <div className="account-cancel-actions">
              <button
                type="button"
                className="account-ghost"
                disabled={Boolean(cancellingId)}
                onClick={closeCancel}
              >
                Keep booking
              </button>
              <button
                type="button"
                className="account-danger"
                disabled={Boolean(cancellingId) || !cancelReason}
                onClick={confirmCancel}
              >
                {cancellingId ? "Cancelling…" : "Yes, cancel"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {pwModal.open ? (
        <div
          className="account-review-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Change password"
          onClick={(e) => {
            if (e.target === e.currentTarget && !pwModal.busy) {
              setPwModal((prev) => ({ ...prev, open: false }));
            }
          }}
        >
          <form
            className="account-review-card is-pro"
            onSubmit={async (e) => {
              e.preventDefault();
              if (pwModal.busy) return;
              if (!pwModal.current) {
                setPwModal((prev) => ({ ...prev, error: "Enter your current password." }));
                return;
              }
              if (pwModal.next.length < 6) {
                setPwModal((prev) => ({ ...prev, error: "New password must be at least 6 characters." }));
                return;
              }
              if (pwModal.next !== pwModal.confirm) {
                setPwModal((prev) => ({ ...prev, error: "New passwords do not match." }));
                return;
              }
              setPwModal((prev) => ({ ...prev, busy: true, error: "" }));
              try {
                const res = await fetch("/api/customer/password", {
                  method: "POST",
                  headers: { "Content-Type": "application/json", Accept: "application/json" },
                  credentials: "same-origin",
                  body: JSON.stringify({
                    currentPassword: pwModal.current,
                    newPassword: pwModal.next
                  })
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(data.error || "Could not update password.");
                setPwModal({ open: false, current: "", next: "", confirm: "", busy: false, error: "" });
                setNotice("Password updated successfully.");
              } catch (err) {
                setPwModal((prev) => ({
                  ...prev,
                  busy: false,
                  error: err.message || "Could not update password."
                }));
              }
            }}
          >
            <button
              type="button"
              className="account-sheet-close"
              aria-label="Close"
              disabled={pwModal.busy}
              onClick={() => setPwModal((prev) => ({ ...prev, open: false }))}
            >
              ×
            </button>
            <div className="account-review-head">
              <div>
                <strong>Change password</strong>
                <p>Update your account password without signing out</p>
              </div>
            </div>
            <label className="account-field">
              Current password
              <input
                type="password"
                autoComplete="current-password"
                placeholder="Enter current password"
                value={pwModal.current}
                disabled={pwModal.busy}
                onChange={(e) => setPwModal((prev) => ({ ...prev, current: e.target.value, error: "" }))}
              />
            </label>
            <label className="account-field">
              New password
              <input
                type="password"
                autoComplete="new-password"
                placeholder="At least 6 characters"
                value={pwModal.next}
                disabled={pwModal.busy}
                onChange={(e) => setPwModal((prev) => ({ ...prev, next: e.target.value, error: "" }))}
              />
            </label>
            <label className="account-field">
              Confirm new password
              <input
                type="password"
                autoComplete="new-password"
                placeholder="Re-enter new password"
                value={pwModal.confirm}
                disabled={pwModal.busy}
                onChange={(e) => setPwModal((prev) => ({ ...prev, confirm: e.target.value, error: "" }))}
              />
            </label>
            {pwModal.error ? <p className="account-error">{pwModal.error}</p> : null}
            <button
              type="submit"
              className="account-primary account-sheet-submit"
              disabled={pwModal.busy}
            >
              {pwModal.busy ? "Updating…" : "Update password"}
            </button>
          </form>
        </div>
      ) : null}

      {locationMap}
      </div>
    </SiteChrome>
  );
}