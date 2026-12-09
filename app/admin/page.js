import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma, publicDbError } from "@/lib/prisma";
import CmsShell from "@/components/CmsShell";

export const metadata = {
  title: "Dashboard | SKYPC CMS",
  robots: { index: false, follow: false }
};

function StatIcon({ name }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.9",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true
  };
  if (name === "services") {
    return (
      <svg {...common}>
        <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4L15 12l-3-3z" />
      </svg>
    );
  }
  if (name === "bookings") {
    return (
      <svg {...common}>
        <rect x="4" y="5" width="16" height="16" rx="2" />
        <path d="M8 3v4M16 3v4M4 11h16" />
      </svg>
    );
  }
  if (name === "media") {
    return (
      <svg {...common}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="9" cy="11" r="2" />
        <path d="m21 16-4.5-4.5L8 20" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
    </svg>
  );
}

export default async function AdminDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  let services = 0;
  let bookingsNew = 0;
  let bookingsTotal = 0;
  let faqs = 0;
  let pages = 0;
  let media = 0;
  let blogs = 0;
  let home = null;
  let recentBookings = [];
  let recentChanges = [];
  let dbError = "";

  try {
    const load = Promise.all([
      prisma.service.count({ where: { status: "PUBLISHED" } }),
      prisma.booking.count({ where: { status: "NEW" } }),
      prisma.booking.count(),
      prisma.faq.count({ where: { status: "PUBLISHED" } }),
      prisma.page.count(),
      prisma.mediaAsset.count(),
      prisma.blogPost.count({ where: { status: "PUBLISHED" } }),
      prisma.page.findUnique({ where: { slug: "home" } }),
      prisma.booking.findMany({ take: 6, orderBy: { createdAt: "desc" } }),
      prisma.auditLog.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true, email: true } } }
      })
    ]);
    // Local networks that block Neon otherwise hang until Next kills the request.
    const timed = new Promise((_, reject) => {
      setTimeout(() => reject(new Error("Database connection timed out")), 8000);
    });
    [
      services,
      bookingsNew,
      bookingsTotal,
      faqs,
      pages,
      media,
      blogs,
      home,
      recentBookings,
      recentChanges
    ] = await Promise.race([load, timed]);
  } catch (error) {
    dbError = publicDbError(error, "Database is temporarily unavailable. Please try again in a minute.");
  }

  const firstName = (session.user.name || session.user.email || "Admin").split(/[\s@]/)[0];

  return (
    <CmsShell
      title="Dashboard"
      lead="Premium service + content desk. Live catalogue, blog guides and enquiries in one place."
      alerts={{ bookings: bookingsNew }}
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin/blog">
            Blog ({blogs})
          </Link>
          <Link className="cms-btn cms-btn-primary" href="/admin/bookings">
            {bookingsNew > 0 ? `Enquiries (${bookingsNew} new)` : "Service Enquiries"}
          </Link>
        </>
      }
    >
      {dbError ? (
        <p className="cms-error" role="alert" style={{ marginBottom: 14 }}>
          {dbError}
        </p>
      ) : null}
      <section className="cms-hero-panel" aria-label="Welcome">
        <div>
          <p className="cms-kicker" style={{ color: "rgba(255,255,255,0.72)" }}>
            Good to see you
          </p>
          <h2>Welcome back, {firstName}</h2>
          <p>
            Home is {home?.status || "MISSING"}. You have {bookingsNew} new booking
            {bookingsNew === 1 ? "" : "s"} waiting and {media} media asset
            {media === 1 ? "" : "s"} ready to use.
          </p>
          <div className="cms-hero-actions">
            <Link className="cms-btn cms-btn-primary" href="/admin/services">
              Manage services
            </Link>
            <Link className="cms-btn cms-btn-ghost" href="/admin/blog">
              Manage blog
            </Link>
          </div>
        </div>
        <div className="cms-hero-side">
          <div className="cms-hero-metric">
            <span>Published blogs</span>
            <strong>{blogs}</strong>
          </div>
          <div className="cms-hero-metric">
            <span>Total enquiries</span>
            <strong>{bookingsTotal}</strong>
          </div>
          <div className="cms-hero-metric">
            <span>Published FAQs</span>
            <strong>{faqs}</strong>
          </div>
        </div>
      </section>

      <section className="cms-stats" aria-label="CMS totals">
        <article className="cms-stat">
          <div className="cms-stat-top">
            <div>
              <span>Published services</span>
              <strong>{services}</strong>
            </div>
            <span className="cms-stat-ico">
              <StatIcon name="services" />
            </span>
          </div>
          <small>Live on the public site</small>
        </article>
        <article className="cms-stat">
          <div className="cms-stat-top">
            <div>
              <span>New bookings</span>
              <strong>{bookingsNew}</strong>
            </div>
            <span className="cms-stat-ico">
              <StatIcon name="bookings" />
            </span>
          </div>
          <small>Need a reply today</small>
        </article>
        <article className="cms-stat">
          <div className="cms-stat-top">
            <div>
              <span>Media assets</span>
              <strong>{media}</strong>
            </div>
            <span className="cms-stat-ico">
              <StatIcon name="media" />
            </span>
          </div>
          <small>Uploads in library</small>
        </article>
        <article className="cms-stat">
          <div className="cms-stat-top">
            <div>
              <span>Home status</span>
              <strong style={{ fontSize: "1.15rem", marginTop: 10 }}>{home?.status || "MISSING"}</strong>
            </div>
            <span className="cms-stat-ico">
              <StatIcon name="pages" />
            </span>
          </div>
          <small>Draft or published</small>
        </article>
      </section>

      <section className="cms-grid">
        <article className="cms-card">
          <div className="cms-card-head">
            <h2>Quick actions</h2>
            <span className={`cms-pill ${home?.status === "PUBLISHED" ? "ok" : "warn"}`}>
              Home {home?.status || "MISSING"}
            </span>
          </div>
          <div className="cms-quick-grid">
            <Link className="cms-quick-link" href="/admin/homepage">
              <strong>Homepage builder</strong>
              <span>Sections, banner, CTA</span>
            </Link>
            <Link className="cms-quick-link" href="/admin/media">
              <strong>Media library</strong>
              <span>{media} files</span>
            </Link>
            <Link className="cms-quick-link" href="/admin/services">
              <strong>Services</strong>
              <span>Add / edit / delete</span>
            </Link>
            <Link className="cms-quick-link" href="/admin/categories">
              <strong>Categories</strong>
              <span>Groups + sub categories</span>
            </Link>
            <Link className="cms-quick-link" href="/admin/sub-services">
              <strong>Sub Categories</strong>
              <span>Priced options</span>
            </Link>
            <Link className="cms-quick-link" href="/admin/blog">
              <strong>Blog posts</strong>
              <span>{blogs} published</span>
            </Link>
            <Link className="cms-quick-link" href="/admin/bookings">
              <strong>Service enquiries</strong>
              <span>{bookingsNew} new</span>
            </Link>
          </div>
        </article>

        <article className="cms-card">
          <div className="cms-card-head">
            <h2>Recent bookings</h2>
            <Link className="cms-btn cms-btn-ghost cms-btn-compact" href="/admin/bookings">
              View all
            </Link>
          </div>
          {recentBookings.length === 0 ? (
            <div className="cms-empty">No bookings yet.</div>
          ) : (
            <ul className="cms-list">
              {recentBookings.map((row) => (
                <li key={row.id}>
                  <span>
                    <strong>{row.name}</strong>
                    <br />
                    <span className="cms-muted">
                      {[row.service, row.device, row.mobile, row.area].filter(Boolean).join(" · ")}
                    </span>
                    <br />
                    <span className="cms-muted">
                      {new Intl.DateTimeFormat("en-IN", {
                        timeZone: "Asia/Kolkata",
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true
                      }).format(new Date(row.createdAt))}
                      {" · ID "}
                      {String(row.id).slice(-8).toUpperCase()}
                    </span>
                  </span>
                  <span className={`cms-pill ${row.status === "NEW" ? "warn" : row.status === "CONFIRMED" || row.status === "ASSIGNED" ? "info" : row.status === "CANCELLED" ? "danger" : "ok"}`}>
                    {row.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>

      <section className="cms-grid" style={{ marginTop: 16 }}>
        <article className="cms-card">
          <h2>Recent changes</h2>
          {recentChanges.length === 0 ? (
            <div className="cms-empty">No CMS activity logged yet.</div>
          ) : (
            <ul className="cms-list">
              {recentChanges.map((row) => (
                <li key={row.id}>
                  <span>
                    <strong>{row.action}</strong>
                    <br />
                    <span className="cms-muted">{row.user?.name || row.user?.email || "System"}</span>
                  </span>
                  <time className="cms-muted" style={{ fontSize: 12 }}>
                    {new Date(row.createdAt).toLocaleString()}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="cms-card">
          <h2>Live site</h2>
          <p className="cms-muted" style={{ margin: "0 0 16px", lineHeight: 1.5 }}>
            Publish from Homepage when drafts look right. Preview opens the public SKYPC site in a new tab.
          </p>
          <div className="cms-actions" style={{ justifyContent: "flex-start" }}>
            <a className="cms-btn cms-btn-primary" href="/" target="_blank" rel="noreferrer">
              Open site
            </a>
            <Link className="cms-btn cms-btn-ghost" href="/admin/blog">
              Manage blog
            </Link>
          </div>
        </article>
      </section>
    </CmsShell>
  );
}
