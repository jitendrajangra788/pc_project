export default function AccountLoading({ label = "Loading your account…" }) {
  return (
    <main className="account-page account-page-dash account-page-loading">
      <header className="account-appbar">
        <div className="account-appbar-inner">
          <div className="account-brand-mini is-skeleton" aria-hidden="true">
            <span className="account-skel account-skel-logo" />
            <span className="account-skel account-skel-text w-56" />
          </div>
          <nav className="account-appbar-nav is-skeleton" aria-hidden="true">
            <span className="account-skel account-skel-pill" />
            <span className="account-skel account-skel-pill" />
            <span className="account-skel account-skel-pill" />
          </nav>
          <span className="account-skel account-skel-pill w-72 end" aria-hidden="true" />
        </div>
      </header>

      <div className="account-shell account-shell-dash">
        <section className="account-page-hero is-skeleton-hero" aria-busy="true">
          <div className="account-page-hero-copy">
            <span className="account-skel account-skel-kicker" />
            <span className="account-skel account-skel-title" />
            <span className="account-skel account-skel-line" />
            <span className="account-skel account-skel-line w-55" />
            <div className="account-page-hero-meta is-skeleton">
              <span className="account-skel account-skel-avatar" />
              <div>
                <span className="account-skel account-skel-line w-120" />
                <span className="account-skel account-skel-line w-160 mt-6" />
              </div>
            </div>
          </div>
          <div className="account-page-hero-side">
            <div className="account-hero-stats">
              <span className="account-skel account-skel-stat" />
              <span className="account-skel account-skel-stat" />
              <span className="account-skel account-skel-stat" />
            </div>
            <span className="account-skel account-skel-btn" />
          </div>
        </section>

        <section className="account-section account-panel account-panel-page">
          <div className="account-filter-row is-skeleton" aria-hidden="true">
            <span className="account-skel account-skel-chip" />
            <span className="account-skel account-skel-chip" />
            <span className="account-skel account-skel-chip" />
          </div>
          <div className="account-skel-cards">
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
          <p className="account-loading-caption">{label}</p>
        </section>
      </div>
    </main>
  );
}
