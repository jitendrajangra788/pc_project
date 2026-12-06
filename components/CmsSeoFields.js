"use client";

function CharCount({ value, max, soft }) {
  const len = String(value || "").length;
  const warn = soft ? len > soft : len > max;
  const over = len > max;
  return (
    <span className={`cms-char-count${over ? " is-over" : warn ? " is-warn" : ""}`}>
      {len}/{max}
    </span>
  );
}

/**
 * Shared SEO editor block for Page / Blog / Service / Homepage.
 * value: { slug?, seoTitle, seoDescription, h1, h2, h3, canonicalUrl, noIndex, schemaJson }
 */
export default function CmsSeoFields({
  value,
  onChange,
  showSlug = true,
  slugLocked = false,
  slugPrefix = "skypc.in/",
  titleMax = 60,
  descMax = 160,
  compact = false
}) {
  const v = value || {};

  function set(key, next) {
    onChange?.({ ...v, [key]: next });
  }

  return (
    <div className="cms-seo-fields cms-form-grid">
      <div className="cms-form-section cms-span-2">
        <p className="cms-form-section-title">Search preview</p>
        <p className="cms-form-hint">Meta title & description with character counts (aim ~50–60 / ~140–160).</p>
        <div className="cms-form-grid" style={{ marginTop: 8 }}>
          {showSlug ? (
            <label className="cms-field cms-span-2">
              Custom URL slug
              <div className="cms-slug-row">
                <span className="cms-slug-prefix">{slugPrefix}</span>
                <input
                  value={v.slug || ""}
                  disabled={slugLocked}
                  onChange={(e) => set("slug", e.target.value.replace(/^\/+/, "").trim())}
                  placeholder="laptop-repair-durgapura-jaipur"
                />
              </div>
            </label>
          ) : null}
          <label className="cms-field cms-span-2">
            <span className="cms-label-row">
              Meta title
              <CharCount value={v.seoTitle} max={titleMax} soft={50} />
            </span>
            <input
              value={v.seoTitle || ""}
              onChange={(e) => set("seoTitle", e.target.value)}
              maxLength={titleMax + 20}
              placeholder="Laptop Repair Durgapura Jaipur | SKYPC"
            />
          </label>
          <label className="cms-field cms-span-2">
            <span className="cms-label-row">
              Meta description
              <CharCount value={v.seoDescription} max={descMax} soft={140} />
            </span>
            <textarea
              rows={3}
              value={v.seoDescription || ""}
              onChange={(e) => set("seoDescription", e.target.value)}
              maxLength={descMax + 40}
              placeholder="Doorstep laptop & computer repair in Durgapura, Jaipur…"
            />
          </label>
        </div>
      </div>

      {compact ? null : (
        <>
          <div className="cms-form-section cms-span-2">
            <p className="cms-form-section-title">Headings</p>
            <p className="cms-form-hint">Optional overrides for the main H1 / H2 / H3 on this page.</p>
            <div className="cms-form-grid" style={{ marginTop: 8 }}>
              <label className="cms-field cms-span-2">
                H1
                <input value={v.h1 || ""} onChange={(e) => set("h1", e.target.value)} placeholder="Main page heading" />
              </label>
              <label className="cms-field">
                H2
                <input value={v.h2 || ""} onChange={(e) => set("h2", e.target.value)} placeholder="Secondary heading" />
              </label>
              <label className="cms-field">
                H3
                <input value={v.h3 || ""} onChange={(e) => set("h3", e.target.value)} placeholder="Supporting heading" />
              </label>
            </div>
          </div>

          <div className="cms-form-section cms-span-2">
            <p className="cms-form-section-title">Indexing</p>
            <div className="cms-form-grid" style={{ marginTop: 8 }}>
              <label className="cms-field cms-span-2">
                Canonical URL
                <input
                  value={v.canonicalUrl || ""}
                  onChange={(e) => set("canonicalUrl", e.target.value)}
                  placeholder="https://skypc.in/laptop-repair-durgapura-jaipur or /path"
                />
              </label>
              <label className="cms-check-row cms-span-2">
                <input
                  type="checkbox"
                  checked={Boolean(v.noIndex)}
                  onChange={(e) => set("noIndex", e.target.checked)}
                />
                <span>No-index — hide this page from Google</span>
              </label>
            </div>
          </div>

          <div className="cms-form-section cms-span-2">
            <p className="cms-form-section-title">Schema markup (JSON-LD)</p>
            <p className="cms-form-hint">Optional LocalBusiness / Service / FAQ JSON. Leave blank to use built-in defaults.</p>
            <label className="cms-field cms-span-2" style={{ marginTop: 8 }}>
              JSON-LD
              <textarea
                className="cms-code-area"
                rows={8}
                value={v.schemaJson || ""}
                onChange={(e) => set("schemaJson", e.target.value)}
                placeholder={'{\n  "@context": "https://schema.org",\n  "@type": "LocalBusiness",\n  ...\n}'}
                spellCheck={false}
              />
            </label>
          </div>
        </>
      )}
    </div>
  );
}
