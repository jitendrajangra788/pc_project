"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { notifyLabelForStatus, playNotifySound, unlockNotifySound } from "@/lib/notify-sound";
import AdminPasswordModal from "@/components/AdminPasswordModal";
/* Admin CSS: /css/cms-admin.css via app/admin/layout.js */

const NOTIFY_SEEN_KEY = "skypc-cms-booking-seen";

function Icon({ name }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.9",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true
  };
  switch (name) {
    case "dashboard":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </svg>
      );
    case "home":
      return (
        <svg {...common}>
          <path d="m4 10 8-7 8 7" />
          <path d="M6 9.5V20h12V9.5" />
        </svg>
      );
    case "media":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <circle cx="9" cy="11" r="2" />
          <path d="m21 16-4.5-4.5L8 20" />
        </svg>
      );
    case "services":
      return (
        <svg {...common}>
          <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4L15 12l-3-3z" />
        </svg>
      );
    case "products":
      return (
        <svg {...common}>
          <path d="M3 7.5 12 3l9 4.5-9 4.5L3 7.5Z" />
          <path d="M3 7.5V16.5L12 21l9-4.5V7.5" />
          <path d="M12 12v9" />
        </svg>
      );
    case "orders":
      return (
        <svg {...common}>
          <path d="M7 7h13l-1.5 9H8.5L7 7Z" />
          <path d="M7 7 6 4H3" />
          <circle cx="10" cy="20" r="1.2" />
          <circle cx="17" cy="20" r="1.2" />
        </svg>
      );
    case "payments":
      return (
        <svg {...common}>
          <rect x="3" y="6" width="18" height="12" rx="2" />
          <path d="M3 10h18" />
          <path d="M7 14h4" />
        </svg>
      );
    case "customers":
      return (
        <svg {...common}>
          <circle cx="9" cy="8" r="3" />
          <path d="M3 19c1.5-3 10.5-3 12 0" />
          <circle cx="17" cy="9" r="2.2" />
          <path d="M15.5 19c.6-1.6 3.4-2.2 5-1.2" />
        </svg>
      );
    case "website":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </svg>
      );
    case "lock":
      return (
        <svg {...common}>
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      );
    case "settings":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 3v2M12 19v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M3 12h2M19 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      );
    case "bookings":
      return (
        <svg {...common}>
          <rect x="4" y="5" width="16" height="16" rx="2" />
          <path d="M8 3v4M16 3v4M4 11h16" />
        </svg>
      );
    case "blog":
      return (
        <svg {...common}>
          <path d="M4 5h11a2 2 0 0 1 2 2v12l-4-2-4 2-4-2-4 2V7a2 2 0 0 1 2-2z" />
          <path d="M8 9h7M8 12h5" />
        </svg>
      );
    case "faqs":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4" />
          <path d="M12 17h.01" />
        </svg>
      );
    case "categories":
      return (
        <svg {...common}>
          <path d="M4 6h7v7H4zM13 6h7v4h-7zM13 13h7v5h-7zM4 16h7v2H4z" />
        </svg>
      );
    case "site":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </svg>
      );
    case "logout":
      return (
        <svg {...common}>
          <path d="M10 17H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h4" />
          <path d="M15 16l4-4-4-4M8 12h11" />
        </svg>
      );
    case "menu":
      return (
        <svg {...common}>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      );
    case "close":
      return (
        <svg {...common}>
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      );
    case "bell":
      return (
        <svg {...common}>
          <path d="M6 17h12l-1.2-2.1a6.4 6.4 0 0 1-.8-3.1V10a5 5 0 0 0-10 0v1.8c0 1.1-.28 2.2-.8 3.1L6 17Z" />
          <path d="M10 17a2 2 0 0 0 4 0" />
        </svg>
      );
    case "chevron":
      return (
        <svg {...common}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      );
    default:
      return null;
  }
}

const navSections = [
  {
    id: "main",
    items: [{ href: "/admin", label: "Dashboard", icon: "dashboard", exact: true }]
  },
  {
    id: "services",
    label: "Services",
    icon: "services",
    children: [
      { href: "/admin/services", label: "1. Services", exact: true },
      { href: "/admin/services?create=1", label: "Add Service" },
      { href: "/admin/categories", label: "Home Categories" },
      { href: "/admin/sub-services", label: "2. Categories (Screen…)" },
      { href: "/admin/packages", label: "3. Sub Services" },
      { href: "/admin/brands", label: "Brands" }
    ]
  },
  {
    id: "orders",
    label: "Orders",
    icon: "orders",
    children: [
      { href: "/admin/bookings", label: "Service Bookings" },
      { href: "/admin/orders", label: "All Orders", exact: true }
    ]
  },
  {
    id: "payments",
    label: "Payments",
    icon: "payments",
    children: [
      { href: "/admin/payments", label: "Transactions", exact: true },
      { href: "/admin/payments/settings", label: "Payment Settings" },
      { href: "/admin/payments/refunds", label: "Refunds" }
    ]
  },
  {
    id: "customers",
    label: "Customers",
    icon: "customers",
    children: [
      { href: "/admin/customers", label: "All Customers", exact: true },
      { href: "/admin/reviews", label: "Reviews" }
    ]
  },
  {
    id: "website",
    label: "Website",
    icon: "website",
    children: [
      { href: "/admin/homepage", label: "Homepage Sections" },
      { href: "/admin/pages", label: "Website Pages" },
      { href: "/admin/banners", label: "Banners" },
      { href: "/admin/blog", label: "Blog" },
      { href: "/admin/faqs", label: "FAQs" },
      { href: "/admin/media", label: "Media" },
      { href: "/admin/seo", label: "Technical SEO" },
      { href: "/admin/redirects", label: "301 Redirects" }
    ]
  },
  {
    id: "settings",
    label: "Settings",
    icon: "settings",
    children: [
      { href: "/admin/settings", label: "General Settings", exact: true },
      { href: "/admin/settings/staff", label: "Staff & Roles" }
    ]
  }
];

function linkActive(link, pathname) {
  if (link.exact) return pathname === link.href;
  return pathname === link.href || pathname.startsWith(`${link.href}/`);
}

function sectionMatches(section, pathname) {
  if (section.items) return section.items.some((item) => linkActive(item, pathname));
  return (section.children || []).some((item) => linkActive(item, pathname));
}

function NavLink({ link, pathname, onNavigate, badge }) {
  const active = linkActive(link, pathname);
  const showBadge = Number(badge) > 0;

  return (
    <Link href={link.href} className={active ? "is-active" : undefined} onClick={onNavigate}>
      {link.icon ? (
        <span className="cms-nav-ico">
          <Icon name={link.icon} />
        </span>
      ) : null}
      <span className="cms-nav-text">{link.label}</span>
      {showBadge ? <span className="cms-nav-badge">{badge}</span> : null}
    </Link>
  );
}

function initials(name, email) {
  const source = (name || email || "A").trim();
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  return ((parts[0]?.[0] || "A") + (parts[1]?.[0] || "")).toUpperCase();
}

export default function CmsShell({ title, lead, children, actions, alerts }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [pwModalOpen, setPwModalOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toast, setToast] = useState(null);
  const seenRef = useRef({});
  const primedRef = useRef(false);
  const accountWrapRef = useRef(null);
  const userName = session?.user?.name || "Admin";
  const userEmail = session?.user?.email || "";
  const userRole = session?.user?.role || "Admin";
  const bookingAlerts = Number(alerts?.bookings || 0);
  const userInitials = initials(userName, userEmail);

  const initialOpen = useMemo(() => {
    const open = {};
    navSections.forEach((section) => {
      if (section.children && sectionMatches(section, pathname)) open[section.id] = true;
    });
    return open;
  }, [pathname]);

  const [openSections, setOpenSections] = useState(initialOpen);

  useEffect(() => {
    const next = {};
    navSections.forEach((section) => {
      if (section.children && sectionMatches(section, pathname)) next[section.id] = true;
    });
    setOpenSections(next);
  }, [pathname]);

  useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
    setBellOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!accountOpen && !bellOpen) return undefined;
    function onDocPointer(event) {
      const target = event.target;
      if (accountOpen && accountWrapRef.current && !accountWrapRef.current.contains(target)) {
        setAccountOpen(false);
      }
      if (bellOpen && !target.closest?.(".cms-bell-wrap")) {
        setBellOpen(false);
      }
    }
    function onKey(event) {
      if (event.key === "Escape") {
        setAccountOpen(false);
        setBellOpen(false);
      }
    }
    document.addEventListener("pointerdown", onDocPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDocPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [accountOpen, bellOpen]);

  useEffect(() => {
    if (!menuOpen) {
      document.documentElement.classList.remove("cms-nav-lock");
      document.body.classList.remove("cms-nav-lock");
      return undefined;
    }
    const scrollY = window.scrollY || window.pageYOffset || 0;
    document.documentElement.classList.add("cms-nav-lock");
    document.body.classList.add("cms-nav-lock");
    document.body.style.top = `-${scrollY}px`;
    return () => {
      document.documentElement.classList.remove("cms-nav-lock");
      document.body.classList.remove("cms-nav-lock");
      document.body.style.top = "";
      window.scrollTo(0, scrollY);
    };
  }, [menuOpen]);

  useEffect(() => {
    const unlock = () => {
      unlockNotifySound();
    };
    document.addEventListener("pointerdown", unlock, { once: true, passive: true });
    document.addEventListener("keydown", unlock, { once: true });

    try {
      const raw = sessionStorage.getItem(NOTIFY_SEEN_KEY);
      if (raw) seenRef.current = JSON.parse(raw) || {};
    } catch {
      seenRef.current = {};
    }

    let alive = true;
    async function poll() {
      try {
        const response = await fetch("/api/cms/bookings", { headers: { Accept: "application/json" } });
        if (!response.ok) return;
        const data = await response.json();
        const items = Array.isArray(data.items) ? data.items.slice(0, 12) : [];
        if (!alive) return;

        const nextSeen = { ...seenRef.current };
        const fresh = [];
        for (const item of items) {
          const key = String(item.id);
          const status = String(item.status || "NEW").toUpperCase();
          const stamp = `${status}|${item.updatedAt || item.createdAt || ""}`;
          if (!primedRef.current) {
            nextSeen[key] = stamp;
            continue;
          }
          if (nextSeen[key] !== stamp) {
            nextSeen[key] = stamp;
            const label = notifyLabelForStatus(status);
            fresh.push({
              id: `${key}-${stamp}`,
              bookingId: key,
              title: label.title,
              detail: `${item.name || "Customer"} · ${item.service || "Service"}`,
              status,
              at: item.updatedAt || item.createdAt || new Date().toISOString(),
              kind: label.kind
            });
          }
        }
        seenRef.current = nextSeen;
        try {
          sessionStorage.setItem(NOTIFY_SEEN_KEY, JSON.stringify(nextSeen));
        } catch {
          /* ignore */
        }
        primedRef.current = true;

        if (fresh.length) {
          playNotifySound(fresh[0].kind || "book");
          setNotifications((prev) => [...fresh, ...prev].slice(0, 20));
          setUnreadCount((n) => n + fresh.length);
          setToast(fresh[0]);
          window.setTimeout(() => setToast((cur) => (cur?.id === fresh[0].id ? null : cur)), 4500);
        }
      } catch {
        /* ignore poll errors */
      }
    }

    poll();
    const timer = window.setInterval(poll, 12000);
    return () => {
      alive = false;
      window.clearInterval(timer);
      document.removeEventListener("pointerdown", unlock);
      document.removeEventListener("keydown", unlock);
    };
  }, []);

  function toggleSection(id) {
    setOpenSections((prev) => {
      const willOpen = !prev[id];
      if (!willOpen) return { ...prev, [id]: false };
      return { [id]: true };
    });
  }

  return (
    <div className={`cms${menuOpen ? " is-nav-open" : ""}`}>
      <button
        type="button"
        className="cms-scrim"
        aria-label="Close menu"
        aria-hidden={!menuOpen}
        tabIndex={-1}
        onClick={() => setMenuOpen(false)}
      />

      <aside className="cms-side" aria-label="Admin navigation">
        <div className="cms-side-top">
          <Link className="cms-brand" href="/admin" onClick={() => setMenuOpen(false)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logo.png?v=4" width="44" height="44" alt="SKYPC" />
            <span>
              <strong>SKYPC</strong>
              <small>Admin CMS</small>
            </span>
          </Link>
          <button type="button" className="cms-icon-btn cms-side-close" onClick={() => setMenuOpen(false)} aria-label="Close menu">
            <Icon name="close" />
          </button>
        </div>

        <div className="cms-side-search" aria-hidden="true">
          <Icon name="search" />
          <span>Search admin…</span>
          <kbd>⌘K</kbd>
        </div>

        <nav className="cms-nav" aria-label="CMS">
          {navSections.map((section) => {
            if (section.items) {
              return (
                <div className="cms-nav-group" key={section.id}>
                  {section.items.map((link) => (
                    <NavLink
                      key={link.href}
                      link={link}
                      pathname={pathname}
                      onNavigate={() => setMenuOpen(false)}
                      badge={link.href === "/admin/bookings" ? bookingAlerts : 0}
                    />
                  ))}
                </div>
              );
            }

            const isOpen = Boolean(openSections[section.id]);
            return (
              <div className={`cms-nav-group${isOpen ? " is-open" : ""}`} key={section.id}>
                <button
                  type="button"
                  className={`cms-nav-toggle${isOpen ? " is-open" : ""}`}
                  onClick={() => toggleSection(section.id)}
                  aria-expanded={isOpen}
                >
                  <span className="cms-nav-ico">
                    <Icon name={section.icon} />
                  </span>
                  <span className="cms-nav-text">{section.label}</span>
                  <span className="cms-nav-chevron">
                    <Icon name="chevron" />
                  </span>
                </button>
                <div className="cms-nav-children">
                  {section.children.map((link) => (
                    <NavLink
                      key={link.href}
                      link={link}
                      pathname={pathname}
                      onNavigate={() => setMenuOpen(false)}
                      badge={link.href === "/admin/bookings" ? bookingAlerts : 0}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="cms-nav-foot">
          <a className="cms-live-link" href="/" target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)}>
            <span className="cms-nav-ico">
              <Icon name="site" />
            </span>
            <span className="cms-nav-text">Open live site</span>
          </a>
          <div className="cms-user-chip">
            <span className="cms-avatar" aria-hidden="true">
              {initials(userName, userEmail)}
            </span>
            <span className="cms-user-meta" suppressHydrationWarning>
              <strong suppressHydrationWarning>{userName}</strong>
              <small suppressHydrationWarning>{userEmail || "Signed in"}</small>
            </span>
          </div>
          <button type="button" className="cms-signout" onClick={() => signOut({ callbackUrl: "/admin/login" })}>
            <Icon name="logout" />
            <span className="cms-nav-text">Sign out</span>
          </button>
        </div>
      </aside>

      <div className="cms-stage">
        <header className="cms-bar">
          <div className="cms-bar-left">
            <button type="button" className="cms-icon-btn cms-menu-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu">
              <Icon name="menu" />
            </button>
            <div className="cms-bar-title">
              <p className="cms-kicker">SKYPC admin</p>
              <h1>{title}</h1>
            </div>
          </div>
          <div className="cms-bar-right">
            <a
              className="cms-btn cms-btn-ghost cms-btn-compact"
              href="/"
              target="_blank"
              rel="noreferrer"
              aria-label="Preview site"
              title="Preview site"
            >
              <Icon name="site" />
              <span className="cms-btn-label">Preview</span>
            </a>
            <div className="cms-bell-wrap">
              <button
                type="button"
                className="cms-bar-bell"
                title="Notifications"
                aria-label="Notifications"
                aria-expanded={bellOpen}
                onClick={() => {
                  setAccountOpen(false);
                  setBellOpen((open) => !open);
                  setUnreadCount(0);
                }}
              >
                <Icon name="bell" />
                {unreadCount > 0 ? <span className="cms-bell-dot">{Math.min(9, unreadCount)}</span> : null}
              </button>
              {bellOpen ? (
                <div className="cms-bell-panel" role="dialog" aria-label="Notifications">
                  <div className="cms-bell-head">
                    <strong>Notifications</strong>
                    <Link href="/admin/bookings" onClick={() => setBellOpen(false)}>
                      Bookings
                    </Link>
                  </div>
                  <div className="cms-sound-tests" aria-label="Test notification sounds">
                    {[
                      { kind: "book", status: "CONFIRMED", title: "Booking confirmed", detail: "Test ring — booking confirmed" },
                      { kind: "assigned", status: "ASSIGNED", title: "Technician assigned", detail: "Test ring — assigned" },
                      { kind: "done", status: "DONE", title: "Work done", detail: "Test ring — completed" },
                      { kind: "cancel", status: "CANCELLED", title: "Booking cancelled", detail: "Test ring — cancelled" }
                    ].map((sample) => (
                      <button
                        key={sample.kind}
                        type="button"
                        className="cms-sound-test-btn"
                        onClick={async () => {
                          await unlockNotifySound();
                          // Small delay so AudioContext is fully running after unlock.
                          await new Promise((r) => window.setTimeout(r, 40));
                          playNotifySound(sample.kind);
                          const flash = {
                            id: `test-${sample.kind}-${Date.now()}`,
                            title: sample.title,
                            detail: sample.detail,
                            status: sample.status,
                            kind: sample.kind
                          };
                          setToast(flash);
                          setNotifications((prev) => [flash, ...prev].slice(0, 20));
                          window.setTimeout(
                            () => setToast((cur) => (cur?.id === flash.id ? null : cur)),
                            4500
                          );
                        }}
                      >
                        ▶ {sample.title}
                      </button>
                    ))}
                  </div>
                  {notifications.length ? (
                    <ul className="cms-bell-list">
                      {notifications.map((item) => (
                        <li key={item.id}>
                          <strong>{item.title}</strong>
                          <span>{item.detail}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="cms-bell-empty">No live alerts yet — use Test buttons above to hear sound.</p>
                  )}
                </div>
              ) : null}
            </div>
            <div className={`cms-account-wrap${accountOpen ? " is-open" : ""}`} ref={accountWrapRef}>
              <button
                type="button"
                className="cms-account-trigger"
                aria-label="Admin account menu"
                aria-haspopup="menu"
                aria-expanded={accountOpen}
                onClick={() => {
                  setBellOpen(false);
                  setAccountOpen((open) => !open);
                }}
              >
                <span className="cms-avatar cms-avatar-sm" aria-hidden="true" suppressHydrationWarning>
                  {userInitials}
                </span>
                <span className="cms-account-trigger-meta" suppressHydrationWarning>
                  <strong suppressHydrationWarning>{userName}</strong>
                  <small>Admin</small>
                </span>
                <span className="cms-account-chevron" aria-hidden="true">
                  <Icon name="chevron" />
                </span>
              </button>
              {accountOpen ? (
                <div className="cms-account-menu" role="menu" aria-label="Admin account">
                  <div className="cms-account-menu-head">
                    <span className="cms-avatar" aria-hidden="true" suppressHydrationWarning>
                      {userInitials}
                    </span>
                    <span className="cms-user-meta" suppressHydrationWarning>
                      <strong suppressHydrationWarning>{userName}</strong>
                      <small suppressHydrationWarning>{userEmail || "Signed in"}</small>
                      <em suppressHydrationWarning>{String(userRole).replace(/_/g, " ")}</em>
                    </span>
                  </div>
                  <div className="cms-account-menu-links">
                    <Link
                      role="menuitem"
                      href="/admin"
                      onClick={() => setAccountOpen(false)}
                    >
                      <Icon name="dashboard" />
                      <span>Dashboard</span>
                    </Link>
                    <Link
                      role="menuitem"
                      href="/admin/settings"
                      onClick={() => setAccountOpen(false)}
                    >
                      <Icon name="settings" />
                      <span>Settings</span>
                    </Link>
                    <Link
                      role="menuitem"
                      href="/admin/bookings"
                      onClick={() => setAccountOpen(false)}
                    >
                      <Icon name="bookings" />
                      <span>Bookings</span>
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountOpen(false);
                        setPwModalOpen(true);
                      }}
                    >
                      <Icon name="lock" />
                      <span>Change password</span>
                    </button>
                    <a
                      role="menuitem"
                      href="/"
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setAccountOpen(false)}
                    >
                      <Icon name="site" />
                      <span>Open live site</span>
                    </a>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    className="cms-account-logout"
                    onClick={() => signOut({ callbackUrl: "/admin/login" })}
                  >
                    <Icon name="logout" />
                    <span>Log out</span>
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        {toast ? (
          <div className={`cms-toast is-ringing is-${String(toast.status || "").toLowerCase()}`} role="status">
            <span className="cms-toast-ico" aria-hidden="true">
              🔔
            </span>
            <div>
              <strong>{toast.title}</strong>
              <span>{toast.detail}</span>
            </div>
          </div>
        ) : null}

        <main className="cms-main">
          {(lead || actions) && (
            <div className="cms-top">
              <div>{lead ? <p className="cms-lead">{lead}</p> : null}</div>
              {actions ? <div className="cms-actions">{actions}</div> : null}
            </div>
          )}
          {children}
        </main>
      </div>
      <AdminPasswordModal
        open={pwModalOpen}
        onClose={() => setPwModalOpen(false)}
        userEmail={userEmail}
      />
    </div>
  );
}
