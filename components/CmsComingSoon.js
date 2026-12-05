export default function CmsComingSoon({ label = "records" }) {
  return (
    <article className="cms-card">
      <div className="cms-empty">
        <p style={{ margin: "0 0 8px", fontWeight: 700 }}>Coming soon</p>
        <p style={{ margin: 0 }}>
          No {label} module yet — this screen is a Phase 2+ shell. Live catalogue data is under Services, Blog, FAQs and
          Media.
        </p>
      </div>
    </article>
  );
}
