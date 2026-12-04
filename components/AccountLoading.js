export default function AccountLoading({ label = "Loading…" }) {
  // Keep auth entry light — full dashboard skeleton made login feel slow.
  return (
    <main className="account-page account-page-auth account-page-loading">
      <div className="account-auth-bg" aria-hidden="true">
        <span className="account-orb account-orb-a" />
        <span className="account-orb account-orb-b" />
      </div>
      <div className="account-shell account-shell-auth">
        <section className="account-auth-card" aria-busy="true">
          <div className="account-auth-top">
            <span className="account-skel account-skel-line w-56" />
            <span className="account-skel account-skel-line w-72" />
          </div>
          <div className="account-auth-brand">
            <span className="account-skel account-skel-logo" />
            <div>
              <span className="account-skel account-skel-title" />
              <span className="account-skel account-skel-line w-160 mt-6" />
            </div>
          </div>
          <div className="account-tabs is-skeleton" aria-hidden="true">
            <span className="account-skel account-skel-chip" />
            <span className="account-skel account-skel-chip" />
          </div>
          <div className="account-field-panel" aria-hidden="true">
            <span className="account-skel account-skel-block" />
            <span className="account-skel account-skel-block mt-10" />
            <span className="account-skel account-skel-btn mt-10" />
          </div>
          <p className="account-loading-caption">{label}</p>
        </section>
      </div>
    </main>
  );
}
