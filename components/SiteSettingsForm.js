"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SiteSettingsForm({ initial, mode = "general" }) {
  const router = useRouter();
  const [form, setForm] = useState({
    phone: initial?.phone || "",
    whatsapp: initial?.whatsapp || "",
    email: initial?.email || "",
    address: initial?.address || "",
    facebook: initial?.social?.facebook || "",
    instagram: initial?.social?.instagram || "",
    youtube: initial?.social?.youtube || "",
    seoTitle: initial?.seoTitle || "",
    seoDescription: initial?.seoDescription || "",
    robotsTxt: initial?.robotsTxt || "",
    ga4MeasurementId: initial?.ga4MeasurementId || "",
    gtmContainerId: initial?.gtmContainerId || "",
    googleSiteVerification: initial?.googleSiteVerification || ""
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const payload =
      mode === "seo"
        ? {
            seoTitle: form.seoTitle,
            seoDescription: form.seoDescription,
            robotsTxt: form.robotsTxt,
            ga4MeasurementId: form.ga4MeasurementId,
            gtmContainerId: form.gtmContainerId,
            googleSiteVerification: form.googleSiteVerification
          }
        : {
            phone: form.phone,
            whatsapp: form.whatsapp,
            email: form.email,
            address: form.address,
            social: {
              facebook: form.facebook,
              instagram: form.instagram,
              youtube: form.youtube
            }
          };
    const response = await fetch("/api/cms/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Save failed");
      return;
    }
    setMessage(mode === "seo" ? "SEO & tracking settings saved" : "Settings saved");
    router.refresh();
  }

  return (
    <form className="cms-card" onSubmit={save}>
      {mode === "seo" ? (
        <div className="cms-form-grid">
          <div className="cms-form-section cms-span-2">
            <p className="cms-form-section-title">Defaults</p>
            <p className="cms-form-hint">Used when a page does not set its own SEO title or description.</p>
            <div className="cms-form-grid" style={{ marginTop: 2 }}>
              <label className="cms-span-2">
                <span>Default SEO title</span>
                <input
                  value={form.seoTitle}
                  onChange={(e) => setField("seoTitle", e.target.value)}
                  maxLength={160}
                  placeholder="Site title for Google"
                />
              </label>
              <label className="cms-span-2">
                <span>Default SEO description</span>
                <textarea
                  value={form.seoDescription}
                  onChange={(e) => setField("seoDescription", e.target.value)}
                  rows={3}
                  maxLength={320}
                  placeholder="Short description for search results"
                />
              </label>
            </div>
          </div>

          <div className="cms-form-section cms-span-2">
            <p className="cms-form-section-title">Tracking</p>
            <p className="cms-form-hint">Paste IDs only — scripts inject automatically on the public site.</p>
            <div className="cms-form-grid" style={{ marginTop: 2 }}>
              <label>
                <span>GA4 Measurement ID</span>
                <input
                  value={form.ga4MeasurementId}
                  onChange={(e) => setField("ga4MeasurementId", e.target.value.trim())}
                  placeholder="G-XXXXXXXXXX"
                />
              </label>
              <label>
                <span>Google Tag Manager ID</span>
                <input
                  value={form.gtmContainerId}
                  onChange={(e) => setField("gtmContainerId", e.target.value.trim())}
                  placeholder="GTM-XXXXXXX"
                />
              </label>
              <label className="cms-span-2">
                <span>Google Search Console verification</span>
                <input
                  value={form.googleSiteVerification}
                  onChange={(e) => setField("googleSiteVerification", e.target.value.trim())}
                  placeholder="content value from google-site-verification meta tag"
                />
              </label>
            </div>
          </div>

          <div className="cms-form-section cms-span-2">
            <p className="cms-form-section-title">robots.txt</p>
            <p className="cms-form-hint">
              Live at <a href="/robots.txt" target="_blank" rel="noreferrer">/robots.txt</a>. Sitemap auto-updates when you publish blogs/pages.
            </p>
            <label className="cms-span-2" style={{ marginTop: 8 }}>
              <span>robots.txt content</span>
              <textarea
                value={form.robotsTxt}
                onChange={(e) => setField("robotsTxt", e.target.value)}
                rows={12}
                style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 13 }}
              />
            </label>
          </div>
        </div>
      ) : (
        <div className="cms-form-grid">
          <div className="cms-form-section cms-span-2">
            <p className="cms-form-section-title">Contact</p>
            <div className="cms-form-grid">
              <label>
                <span>Phone</span>
                <input value={form.phone} onChange={(e) => setField("phone", e.target.value)} />
              </label>
              <label>
                <span>WhatsApp</span>
                <input value={form.whatsapp} onChange={(e) => setField("whatsapp", e.target.value)} />
              </label>
              <label>
                <span>Email</span>
                <input type="email" value={form.email} onChange={(e) => setField("email", e.target.value)} />
              </label>
              <label>
                <span>Address</span>
                <input value={form.address} onChange={(e) => setField("address", e.target.value)} />
              </label>
            </div>
          </div>
          <div className="cms-form-section cms-span-2">
            <p className="cms-form-section-title">Social</p>
            <div className="cms-form-grid">
              <label>
                <span>Facebook</span>
                <input value={form.facebook} onChange={(e) => setField("facebook", e.target.value)} />
              </label>
              <label>
                <span>Instagram</span>
                <input value={form.instagram} onChange={(e) => setField("instagram", e.target.value)} />
              </label>
              <label className="cms-span-2">
                <span>YouTube</span>
                <input value={form.youtube} onChange={(e) => setField("youtube", e.target.value)} />
              </label>
            </div>
          </div>
        </div>
      )}

      {message ? <p className="cms-success" style={{ marginTop: 16 }}>{message}</p> : null}
      {error ? <p className="cms-error" style={{ marginTop: 16 }}>{error}</p> : null}

      <div className="cms-actions" style={{ justifyContent: "flex-start", marginTop: 16 }}>
        <button type="submit" className="cms-btn cms-btn-primary" disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}
