"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import "../css/cms-admin.css";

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
    case "bookings":
      return (
        <svg {...common}>
          <rect x="4" y="5" width="16" height="16" rx="2" />
          <path d="M8 3v4M16 3v4M4 11h16" />
        </svg>
      );
    case "legacy":
      return (
        <svg {...common}>
          <path d="M12 3v18" />
          <path d="M5 8h14M7 13h10M9 18h6" />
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
    default:
      return null;
  }
}

const contentLinks = [
  { href: "/admin", label: "Dashboard", icon: "dashboard", exact: true },
  { href: "/admin/homepage", label: "Homepage", icon: "home" },
  { href: "/admin/media", label: "Media", icon: "media" },
  { href: "/admin/services", label: "Services", icon: "services" },
  { href: "/admin/categories", label: "Categories", icon: "categories" },
  { href: "/admin/faqs", label: "FAQs", icon: "faqs" }
];

const opsLinks = [
  { href: "/admin/bookings", label: "Bookings", icon: "bookings" },
  { href: "/admin/legacy", label: "Legacy desk", icon: "legacy" }
];

function NavLink({ link, pathname, onNavigate, badge }) {
  const active =
    !link.external &&
    (link.exact ? pathname === link.href : pathname === link.href || pathname.startsWith(`${link.href}/`));
  const showBadge = Number(badge) > 0;

  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noreferrer" onClick={onNavigate}>
        <span className="cms-nav-ico">
          <Icon name={link.icon} />
        </span>
        <span className="cms-nav-text">{link.label}</span>
        {showBadge ? <span className="cms-nav-badge">{badge}</span> : null}
      </a>
    );
  }

  return (
    <Link href={link.href} className={active ? "is-active" : undefined} onClick={onNavigate}>
      <span className="cms-nav-ico">
        <Icon name={link.icon} />
      </span>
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
  const userName = session?.user?.name || "Admin";
  const userEmail = session?.user?.email || "";
  const bookingAlerts = Number(alerts?.bookings || 0);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle("cms-nav-lock", menuOpen);
    return () => document.body.classList.remove("cms-nav-lock");
  }, [menuOpen]);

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
            <img src="/images/logo.jpg" alt="" />
            <span>
              <strong>SKYPC</strong>
              <small>Partner desk</small>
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
          <div className="cms-nav-group">
            <p className="cms-nav-label">Workspace</p>
            {contentLinks.map((link) => (
              <NavLink key={link.href} link={link} pathname={pathname} onNavigate={() => setMenuOpen(false)} />
            ))}
          </div>
          <div className="cms-nav-group">
            <p className="cms-nav-label">Operations</p>
            {opsLinks.map((link) => (
              <NavLink
                key={link.href}
                link={link}
                pathname={pathname}
                onNavigate={() => setMenuOpen(false)}
                badge={link.href === "/admin/bookings" ? bookingAlerts : 0}
              />
            ))}
            <a href="/" target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)}>
              <span className="cms-nav-ico">
                <Icon name="site" />
              </span>
              <span className="cms-nav-text">Open live site</span>
            </a>
          </div>
        </nav>

        <div className="cms-nav-foot">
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
            <a className="cms-btn cms-btn-ghost cms-btn-compact" href="/" target="_blank" rel="noreferrer">
              <Icon name="site" />
              Preview
            </a>
            <span className="cms-bar-bell" title="Notifications">
              <Icon name="bell" />
            </span>
            <span className="cms-avatar cms-avatar-sm" aria-hidden="true" suppressHydrationWarning>
              {initials(userName, userEmail)}
            </span>
          </div>
        </header>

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
    </div>
  );
}
