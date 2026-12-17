"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MediaPicker from "@/components/MediaPicker";
import CmsImageField from "@/components/CmsImageField";
import CmsSeoFields from "@/components/CmsSeoFields";
import SortableList from "@/components/builder/SortableList";
import PanZoomCanvas from "@/components/builder/PanZoomCanvas";
import CmsRowActions from "@/components/CmsRowActions";
import { blankSection, HOME_SECTION_TYPES } from "@/lib/homepage-shared";

const SECTION_GUIDE = {
  hero: {
    icon: "H",
    live: "Top offer slider on skypc.in",
    tip: "Har slide = image + heading + Book button. Image change ke baad Publish zaroori hai."
  },
  categories: {
    icon: "C",
    live: "Service chips under the hero",
    tip: "Chips Categories catalogue se aate hain — yahan se hide/reorder kar sakte ho."
  },
  services: {
    icon: "S",
    live: "Services grid heading block",
    tip: "Title aur short description — cards catalogue se sync hote hain."
  },
  why: {
    icon: "W",
    live: "Why choose us section",
    tip: "Trust line for the homepage."
  },
  steps: {
    icon: "P",
    live: "How it works steps",
    tip: "Process steps drag karke reorder karo."
  },
  banner: {
    icon: "B",
    live: "Promo banner strip",
    tip: "Full-width promo with image and CTA."
  },
  cta: {
    icon: "→",
    live: "Final booking call-to-action",
    tip: "Simple end-of-page CTA."
  }
};

function emptyPage() {
  return {
    status: "DRAFT",
    seoTitle: "",
    seoDescription: "",
    h1: "",
    h2: "",
    h3: "",
    canonicalUrl: "",
    noIndex: false,
    schemaJson: "",
    sections: []
  };
}

function sectionLabel(type) {
  return HOME_SECTION_TYPES.find((row) => row.type === type)?.label || type;
}

function sectionGuide(type) {
  return SECTION_GUIDE[type] || { icon: "•", live: "Homepage block", tip: "" };
}

function pageFingerprint(value) {
  const source = value || emptyPage();
  return JSON.stringify({
    seoTitle: source.seoTitle || "",
    seoDescription: source.seoDescription || "",
    h1: source.h1 || "",
    h2: source.h2 || "",
    h3: source.h3 || "",
    canonicalUrl: source.canonicalUrl || "",
    noIndex: Boolean(source.noIndex),
    schemaJson: source.schemaJson || "",
    sections: [...(source.sections || [])]
      .map((section) => ({
        id: section.id,
        type: section.type,
        title: section.title || "",
        visible: section.visible !== false,
        sortOrder: section.sortOrder || 0,
        content: section.content || {}
      }))
      .sort((a, b) => a.sortOrder - b.sortOrder)
  });
}

export default function HomepageManager({ initialPage }) {
  const router = useRouter();
  const [page, setPage] = useState(initialPage || emptyPage());
  const [selectedId, setSelectedId] = useState(initialPage?.sections?.[0]?.id || "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [showSeo, setShowSeo] = useState(false);
  const [previewSlide, setPreviewSlide] = useState(0);
  const [picker, setPicker] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [device, setDevice] = useState("desktop");
  const [workspace, setWorkspace] = useState("structure");
  const savedFingerprint = useRef(pageFingerprint(initialPage || emptyPage()));

  useEffect(() => {
    const next = initialPage || emptyPage();
    setPage(next);
    savedFingerprint.current = pageFingerprint(next);
    setDirty(false);
    setSelectedId((prev) => {
      const nextSections = next.sections || [];
      if (nextSections.some((row) => row.id === prev)) return prev;
      return nextSections[0]?.id || "";
    });
  }, [initialPage]);

  useEffect(() => {
    setDirty(pageFingerprint(page) !== savedFingerprint.current);
  }, [page]);

  useEffect(() => {
    if (!dirty) return undefined;
    function onBeforeUnload(event) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const sorted = useMemo(
    () => [...(page.sections || [])].sort((a, b) => a.sortOrder - b.sortOrder),
    [page.sections]
  );

  const selected = sorted.find((row) => row.id === selectedId) || null;
  const selectedGuide = selected ? sectionGuide(selected.type) : null;

  useEffect(() => {
    if (selected?.type === "hero") setPreviewSlide(0);
  }, [selected?.id, selected?.type]);

  function selectSection(id, nextWorkspace = "editor") {
    setSelectedId(id);
    if (nextWorkspace) setWorkspace(nextWorkspace);
  }

  function setSections(next) {
    setPage((prev) => ({
      ...prev,
      sections: next.map((row, index) => ({ ...row, sortOrder: index + 1 }))
    }));
  }

  function updateSection(id, patch) {
    setPage((prev) => ({
      ...prev,
      sections: prev.sections.map((section) => (section.id === id ? { ...section, ...patch } : section))
    }));
  }

  function updateContent(id, patch) {
    setPage((prev) => ({
      ...prev,
      sections: prev.sections.map((section) =>
        section.id === id ? { ...section, content: { ...section.content, ...patch } } : section
      )
    }));
  }

  function deleteSection(id) {
    if (sorted.length <= 1) {
      setError("At least one section is required");
      return;
    }
    if (!window.confirm("Delete this section from the homepage?")) return;
    const next = sorted.filter((row) => row.id !== id);
    setSections(next);
    setSelectedId(next[0]?.id || "");
    setMessage("Section removed. Save draft to keep the change.");
  }

  function addSection(type) {
    if (type === "hero" && sorted.some((row) => row.type === "hero")) {
      setError("Hero slider already exists. Add more slides inside it.");
      setShowAdd(false);
      return;
    }
    const section = blankSection(type);
    const next = [...sorted, section];
    setSections(next);
    setSelectedId(section.id);
    setShowAdd(false);
    setWorkspace("editor");
    setMessage(`${sectionLabel(type)} added. Drag to reorder, then publish.`);
  }

  function updateListItem(sectionId, key, index, patch) {
    setPage((prev) => ({
      ...prev,
      sections: prev.sections.map((section) => {
        if (section.id !== sectionId) return section;
        const list = [...(section.content?.[key] || [])];
        list[index] = { ...list[index], ...patch };
        return { ...section, content: { ...section.content, [key]: list } };
      })
    }));
  }

  function setListItems(sectionId, key, list) {
    setPage((prev) => ({
      ...prev,
      sections: prev.sections.map((section) =>
        section.id === sectionId ? { ...section, content: { ...section.content, [key]: list } } : section
      )
    }));
  }

  function addListItem(sectionId, key, blank) {
    setPage((prev) => ({
      ...prev,
      sections: prev.sections.map((section) => {
        if (section.id !== sectionId) return section;
        return {
          ...section,
          content: { ...section.content, [key]: [...(section.content?.[key] || []), blank] }
        };
      })
    }));
  }

  function removeListItem(sectionId, key, index) {
    setPage((prev) => ({
      ...prev,
      sections: prev.sections.map((section) => {
        if (section.id !== sectionId) return section;
        const list = [...(section.content?.[key] || [])];
        if (list.length <= 1) return section;
        list.splice(index, 1);
        return { ...section, content: { ...section.content, [key]: list } };
      })
    }));
  }

  function markSaved(nextPage) {
    savedFingerprint.current = pageFingerprint(nextPage);
    setDirty(false);
  }

  async function save() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/cms/homepage", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seoTitle: page.seoTitle,
          seoDescription: page.seoDescription,
          h1: page.h1,
          h2: page.h2,
          h3: page.h3,
          canonicalUrl: page.canonicalUrl,
          noIndex: page.noIndex,
          schemaJson: page.schemaJson,
          sections: sorted,
          asDraft: true
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || "Save failed");
        return;
      }
      setPage(data.page);
      markSaved(data.page);
      const still = data.page.sections.find((row) => row.id === selectedId) || data.page.sections[0];
      setSelectedId(still?.id || "");
      setMessage(
        data.page.status === "PUBLISHED"
          ? "Draft saved. Live already uses the published homepage — hard-refresh if cache shows old media."
          : "Draft saved. Publish to show these changes on the live site."
      );
      router.refresh();
    } catch (err) {
      setError(err?.message || "Save failed — check your connection");
    } finally {
      setBusy(false);
    }
  }

  async function publish() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/cms/homepage", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seoTitle: page.seoTitle,
          seoDescription: page.seoDescription,
          h1: page.h1,
          h2: page.h2,
          h3: page.h3,
          canonicalUrl: page.canonicalUrl,
          noIndex: page.noIndex,
          schemaJson: page.schemaJson,
          sections: sorted,
          publish: true
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || "Publish failed");
        return;
      }
      setPage(data.page);
      markSaved(data.page);
      const still = data.page.sections.find((row) => row.id === selectedId) || data.page.sections[0];
      setSelectedId(still?.id || "");
      setMessage("Published — slides & images are live on the public homepage. Hard-refresh (Ctrl+F5) if cache shows old media.");
      router.refresh();
    } catch (err) {
      setError(err?.message || "Publish failed — check your connection");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`hb hb-pro${dirty ? " is-dirty" : ""}`}>
      <div className="hb-command cms-card">
        <div className="hb-command-copy">
          <p className="cms-kicker">Website · Home</p>
          <h2>Homepage</h2>
          <p className="hb-command-meta">
            <span className={`cms-pill ${page.status === "PUBLISHED" ? "ok" : "warn"}`}>{page.status}</span>
            {dirty ? <span className="cms-pill warn">Unsaved</span> : <span className="cms-pill ok">Saved</span>}
            <span className="cms-muted">{sorted.length} sections</span>
          </p>
        </div>
        <div className="cms-actions hb-command-actions">
          <button type="button" className="cms-btn cms-btn-ghost cms-btn-compact" onClick={() => setShowSeo((v) => !v)}>
            {showSeo ? "Hide SEO" : "SEO"}
          </button>
          <a className="cms-btn cms-btn-ghost cms-btn-compact" href="/" target="_blank" rel="noreferrer">
            View site
          </a>
          <button type="button" className="cms-btn cms-btn-ghost cms-btn-compact" disabled={busy || !dirty} onClick={save}>
            Save draft
          </button>
          <button type="button" className="cms-btn cms-btn-primary cms-btn-compact" disabled={busy} onClick={publish}>
            {busy ? "Publishing…" : dirty ? "Publish changes" : "Publish"}
          </button>
        </div>
      </div>

      <nav className="hb-related" aria-label="Related site modules">
        <span className="hb-related-label">Also manage</span>
        <Link href="/admin/banners">Home banners</Link>
        <Link href="/admin/categories">Categories</Link>
        <Link href="/admin/services">Services</Link>
        <Link href="/admin/media">Media library</Link>
        <Link href="/admin/blog">Blog</Link>
      </nav>

      {message ? <p className="cms-success hb-status-msg">{message}</p> : null}
      {error ? <p className="cms-error hb-status-msg">{error}</p> : null}

      {showSeo ? (
        <article className="cms-card hb-seo-panel">
          <div className="cms-card-head">
            <div>
              <h2 style={{ margin: 0 }}>SEO & search listing</h2>
              <p className="cms-muted" style={{ margin: "4px 0 0", fontSize: 12 }}>
                Title, description and headings for Google — separate from visual sections.
              </p>
            </div>
          </div>
          <CmsSeoFields
            showSlug={false}
            value={{
              seoTitle: page.seoTitle,
              seoDescription: page.seoDescription,
              h1: page.h1,
              h2: page.h2,
              h3: page.h3,
              canonicalUrl: page.canonicalUrl,
              noIndex: page.noIndex,
              schemaJson: page.schemaJson
            }}
            onChange={(next) =>
              setPage((prev) => ({
                ...prev,
                seoTitle: next.seoTitle,
                seoDescription: next.seoDescription,
                h1: next.h1,
                h2: next.h2,
                h3: next.h3,
                canonicalUrl: next.canonicalUrl,
                noIndex: next.noIndex,
                schemaJson: next.schemaJson
              }))
            }
          />
        </article>
      ) : null}

      <div className="hb-workspace-tabs" role="tablist" aria-label="Homepage workspace">
        <button
          type="button"
          role="tab"
          aria-selected={workspace === "structure"}
          className={workspace === "structure" ? "is-active" : undefined}
          onClick={() => setWorkspace("structure")}
        >
          Structure
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={workspace === "preview"}
          className={workspace === "preview" ? "is-active" : undefined}
          onClick={() => setWorkspace("preview")}
        >
          Preview
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={workspace === "editor"}
          className={workspace === "editor" ? "is-active" : undefined}
          onClick={() => setWorkspace("editor")}
        >
          Edit
        </button>
      </div>

      <div className={`hb-layout hb-layout-pro workspace-${workspace}`}>
        <aside className="hb-rail cms-card">
          <div className="hb-rail-head">
            <div className="hb-rail-head-copy">
              <h2>Page structure</h2>
              <p>Sections top → bottom on the live homepage</p>
            </div>
            <button
              type="button"
              className="cms-btn cms-btn-primary cms-btn-compact hb-rail-add"
              onClick={() => setShowAdd((v) => !v)}
            >
              {showAdd ? "Close" : "Add section"}
            </button>
          </div>

          {showAdd ? (
            <div className="hb-add-grid">
              {HOME_SECTION_TYPES.map((type) => (
                <button key={type.type} type="button" className="hb-add-card" onClick={() => addSection(type.type)}>
                  <strong>{type.label}</strong>
                  <span>{type.description}</span>
                </button>
              ))}
            </div>
          ) : null}

          <SortableList
            items={sorted}
            getId={(item) => item.id}
            onReorder={setSections}
            className="hb-section-sortable"
            showButtons={false}
            renderItem={(section, index) => {
              const guide = sectionGuide(section.type);
              const hidden = section.visible === false;
              return (
                <div className={`hb-layer-card${section.id === selectedId ? " is-active" : ""}${hidden ? " is-hidden" : ""}`}>
                  <button type="button" className="hb-layer-main" onClick={() => selectSection(section.id)}>
                    <span className="hb-layer-index" aria-hidden="true">
                      {index + 1}
                    </span>
                    <span className="hb-layer-copy">
                      <strong>{section.title || sectionLabel(section.type)}</strong>
                      <span>{sectionLabel(section.type)}</span>
                      <em>{guide.live}</em>
                    </span>
                  </button>
                  <div className="hb-layer-tools">
                    <button
                      type="button"
                      className={`hb-layer-chip${hidden ? " is-off" : ""}`}
                      onClick={() => updateSection(section.id, { visible: hidden })}
                    >
                      {hidden ? "Hidden" : "Visible"}
                    </button>
                    <button type="button" className="hb-layer-chip is-edit" onClick={() => selectSection(section.id)}>
                      Edit
                    </button>
                    <button type="button" className="hb-layer-chip is-danger" onClick={() => deleteSection(section.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              );
            }}
          />
        </aside>

        <section className="hb-canvas cms-card">
          <div className="cms-card-head">
            <div>
              <h2 style={{ margin: 0 }}>Live-style preview</h2>
              <p className="cms-muted" style={{ margin: "4px 0 0", fontSize: 12 }}>
                Click any block → Edit panel opens · Publish pushes to www.skypc.in
              </p>
            </div>
          </div>

          <PanZoomCanvas device={device} onDeviceChange={setDevice}>
            <div className="hb-site">
              <div className="hb-site-top">
                <strong>SKYPC</strong>
                <span>Smart service. Reliable support.</span>
              </div>

              {sorted.map((section) => {
                if (section.visible === false) {
                  return (
                    <button
                      key={section.id}
                      type="button"
                      className={`hb-preview-block is-hidden${selectedId === section.id ? " is-selected" : ""}`}
                      onClick={() => selectSection(section.id)}
                    >
                      Hidden: {section.title || sectionLabel(section.type)}
                    </button>
                  );
                }

                if (section.type === "hero") {
                  const slide = section.content?.slides?.[previewSlide] || section.content?.slides?.[0];
                  return (
                    <div key={section.id} className="hb-hero-stack">
                      <div
                        className={`hb-preview-block hb-hero${selectedId === section.id ? " is-selected" : ""}`}
                        onClick={() => selectSection(section.id)}
                      >
                        <div className="hb-hero-copy">
                          <p className="hb-kicker">{slide?.kicker || "Offer"}</p>
                          <h3>{slide?.heading || "Hero heading"}</h3>
                          <span className="hb-cta">{slide?.cta || "Book now"}</span>
                        </div>
                        <div className="hb-hero-media">
                          <img src={slide?.image || "/images/laptop-repair.jpg"} alt="" draggable={false} />
                        </div>
                        <div className="hb-hero-dots" aria-hidden="true">
                          {(section.content?.slides || []).map((_, index) => (
                            <button
                              key={index}
                              type="button"
                              className={index === previewSlide ? "is-active" : undefined}
                              onClick={(event) => {
                                event.stopPropagation();
                                selectSection(section.id);
                                setPreviewSlide(index);
                              }}
                            />
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        className={`hb-cats-line${selectedId === section.id ? " is-selected" : ""}`}
                        onClick={() => selectSection(section.id)}
                      >
                        {section.content?.title || "What do you need help with?"}
                      </button>
                    </div>
                  );
                }

                if (section.type === "services") {
                  return (
                    <button
                      key={section.id}
                      type="button"
                      className={`hb-preview-block${selectedId === section.id ? " is-selected" : ""}`}
                      onClick={() => selectSection(section.id)}
                    >
                      <p className="hb-kicker">{section.content?.kicker || "Services"}</p>
                      <h3>{section.content?.title || "Services"}</h3>
                      <p>{section.content?.lede}</p>
                      <div className="hb-fake-cards">
                        <span />
                        <span />
                        <span />
                        <span />
                      </div>
                    </button>
                  );
                }

                if (section.type === "categories") {
                  return (
                    <button
                      key={section.id}
                      type="button"
                      className={`hb-preview-block${selectedId === section.id ? " is-selected" : ""}`}
                      onClick={() => selectSection(section.id)}
                    >
                      <h3>Category chips</h3>
                      <div className="hb-fake-chips">
                        <span>Laptop</span>
                        <span>CCTV</span>
                        <span>Printer</span>
                        <span>AMC</span>
                      </div>
                    </button>
                  );
                }

                if (section.type === "why") {
                  return (
                    <button
                      key={section.id}
                      type="button"
                      className={`hb-preview-block${selectedId === section.id ? " is-selected" : ""}`}
                      onClick={() => selectSection(section.id)}
                    >
                      <h3>{section.content?.title || "Why us"}</h3>
                      <p>{section.content?.lead || section.content?.lede}</p>
                    </button>
                  );
                }

                if (section.type === "steps") {
                  return (
                    <button
                      key={section.id}
                      type="button"
                      className={`hb-preview-block${selectedId === section.id ? " is-selected" : ""}`}
                      onClick={() => selectSection(section.id)}
                    >
                      <h3>{section.content?.title || "How it works"}</h3>
                      <p>{section.content?.lede}</p>
                      <div className="hb-fake-steps">
                        {(section.content?.items || []).map((item, index) => (
                          <div key={index}>
                            <strong>
                              {index + 1}. {item.title}
                            </strong>
                            <span>{item.text}</span>
                          </div>
                        ))}
                      </div>
                    </button>
                  );
                }

                if (section.type === "banner") {
                  return (
                    <button
                      key={section.id}
                      type="button"
                      className={`hb-preview-block hb-banner${selectedId === section.id ? " is-selected" : ""}`}
                      onClick={() => selectSection(section.id)}
                    >
                      <div>
                        <p className="hb-kicker">{section.content?.kicker || "Offer"}</p>
                        <h3>{section.content?.title}</h3>
                        <p>{section.content?.text}</p>
                        <span className="hb-cta">{section.content?.cta || "Book now"}</span>
                      </div>
                      {section.content?.image ? <img src={section.content.image} alt="" draggable={false} /> : null}
                    </button>
                  );
                }

                if (section.type === "cta") {
                  return (
                    <button
                      key={section.id}
                      type="button"
                      className={`hb-preview-block hb-cta-block${selectedId === section.id ? " is-selected" : ""}`}
                      onClick={() => selectSection(section.id)}
                    >
                      <h3>{section.content?.title}</h3>
                      <p>{section.content?.text}</p>
                      <span className="hb-cta">{section.content?.cta || "Book now"}</span>
                    </button>
                  );
                }

                return null;
              })}
            </div>
          </PanZoomCanvas>
        </section>

        <aside className="hb-inspector cms-card">
          {!selected ? (
            <div className="cms-empty">
              <strong>Select a section</strong>
              <p>Left structure list ya preview block pe click karke edit shuru karo.</p>
            </div>
          ) : (
            <>
              <div className="hb-inspector-hero">
                <div className="hb-inspector-hero-top">
                  <span className="hb-layer-icon" aria-hidden="true">
                    {selectedGuide?.icon}
                  </span>
                  <div>
                    <p className="cms-kicker">Editing</p>
                    <h2>{selected.title || sectionLabel(selected.type)}</h2>
                    <p className="hb-live-map">{selectedGuide?.live}</p>
                  </div>
                </div>
                {selectedGuide?.tip ? <p className="hb-editor-tip">{selectedGuide.tip}</p> : null}
                <label className="hb-visible">
                  <input
                    type="checkbox"
                    checked={selected.visible !== false}
                    onChange={(event) => updateSection(selected.id, { visible: event.target.checked })}
                  />
                  Visible on homepage
                </label>
              </div>

              <label className="cms-field">
                Section label (admin only)
                <input
                  value={selected.title || ""}
                  onChange={(event) => updateSection(selected.id, { title: event.target.value })}
                />
              </label>

              {selected.type === "hero" ? (
                <>
                  <label className="cms-field">
                    Line under slider
                    <input
                      value={selected.content?.title || ""}
                      onChange={(event) => updateContent(selected.id, { title: event.target.value })}
                      placeholder="What do you need help with?"
                    />
                  </label>
                  <div className="cms-card-head" style={{ marginTop: 8 }}>
                    <div>
                      <h2 style={{ margin: 0, fontSize: "0.95rem" }}>
                        Slides ({(selected.content?.slides || []).length})
                      </h2>
                      <p className="cms-muted" style={{ margin: "4px 0 0", fontSize: 12 }}>
                        Pick a slide tab · Publish after image change
                      </p>
                    </div>
                    <button
                      type="button"
                      className="cms-btn cms-btn-primary cms-btn-compact"
                      onClick={() => {
                        const nextIndex = (selected.content?.slides || []).length;
                        addListItem(selected.id, "slides", {
                          kicker: "New slide",
                          heading: "Add your offer heading",
                          cta: "Book now",
                          href: "/book",
                          image: "/images/laptop-repair.jpg"
                        });
                        setPreviewSlide(nextIndex);
                      }}
                    >
                      + Add slide
                    </button>
                  </div>
                  <div className="hb-slide-tabs" role="tablist" aria-label="Hero slides">
                    {(selected.content?.slides || []).map((slide, index) => (
                      <button
                        key={`${selected.id}-tab-${index}`}
                        type="button"
                        role="tab"
                        aria-selected={previewSlide === index}
                        className={`hb-slide-tab${previewSlide === index ? " is-active" : ""}`}
                        onClick={() => setPreviewSlide(index)}
                        title={slide.heading || `Slide ${index + 1}`}
                      >
                        {index + 1}
                      </button>
                    ))}
                  </div>
                  <SortableList
                    items={selected.content?.slides || []}
                    getId={(_, index) => `${selected.id}-slide-${index}`}
                    onReorder={(list) => {
                      setListItems(selected.id, "slides", list);
                      setPreviewSlide((prev) => Math.min(prev, Math.max(0, list.length - 1)));
                    }}
                    renderItem={(slide, index) =>
                      previewSlide === index ? (
                        <div className="hb-item is-active">
                          <div className="cms-card-head">
                            <strong>Slide {index + 1}</strong>
                            <div className="cms-actions">
                              <CmsRowActions
                                viewLabel="Preview"
                                onView={() => {
                                  setPreviewSlide(index);
                                  setWorkspace("preview");
                                }}
                                onDelete={() => {
                                  removeListItem(selected.id, "slides", index);
                                  setPreviewSlide((prev) => Math.max(0, prev - (prev >= index ? 1 : 0)));
                                }}
                              />
                            </div>
                          </div>
                          <label className="cms-field">
                            Kicker
                            <input
                              value={slide.kicker || ""}
                              onChange={(event) =>
                                updateListItem(selected.id, "slides", index, { kicker: event.target.value })
                              }
                            />
                          </label>
                          <label className="cms-field">
                            Heading
                            <input
                              value={slide.heading || ""}
                              onChange={(event) =>
                                updateListItem(selected.id, "slides", index, { heading: event.target.value })
                              }
                            />
                          </label>
                          <label className="cms-field">
                            Button text
                            <input
                              value={slide.cta || ""}
                              onChange={(event) =>
                                updateListItem(selected.id, "slides", index, { cta: event.target.value })
                              }
                            />
                          </label>
                          <label className="cms-field">
                            Button link
                            <input
                              value={slide.href || ""}
                              onChange={(event) =>
                                updateListItem(selected.id, "slides", index, { href: event.target.value })
                              }
                            />
                          </label>
                          <CmsImageField
                            label="Slide image"
                            value={slide.image || ""}
                            compact
                            onChange={(url) => {
                              updateListItem(selected.id, "slides", index, { image: url });
                              setMessage("Image updated in preview only. Click Publish changes to push it live.");
                              setError("");
                            }}
                            pickerTitle="Choose slide image"
                          />
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="hb-slide-collapsed"
                          onClick={() => setPreviewSlide(index)}
                        >
                          <strong>Slide {index + 1}</strong>
                          <span>{slide.heading || slide.kicker || "Empty slide"}</span>
                        </button>
                      )
                    }
                  />
                </>
              ) : null}

              {selected.type === "services" ? (
                <>
                  <label className="cms-field">
                    Kicker
                    <input
                      value={selected.content?.kicker || ""}
                      onChange={(event) => updateContent(selected.id, { kicker: event.target.value })}
                    />
                  </label>
                  <label className="cms-field">
                    Title
                    <input
                      value={selected.content?.title || ""}
                      onChange={(event) => updateContent(selected.id, { title: event.target.value })}
                    />
                  </label>
                  <label className="cms-field">
                    Description
                    <textarea
                      rows={3}
                      value={selected.content?.lede || ""}
                      onChange={(event) => updateContent(selected.id, { lede: event.target.value })}
                    />
                  </label>
                  <p className="hb-editor-tip">
                    Service cards themselves are managed in{" "}
                    <Link href="/admin/services">Services</Link>.
                  </p>
                </>
              ) : null}

              {selected.type === "why" ? (
                <>
                  <label className="cms-field">
                    Title
                    <input
                      value={selected.content?.title || ""}
                      onChange={(event) => updateContent(selected.id, { title: event.target.value })}
                    />
                  </label>
                  <label className="cms-field">
                    Lead text
                    <textarea
                      rows={3}
                      value={selected.content?.lead || selected.content?.lede || ""}
                      onChange={(event) => updateContent(selected.id, { lead: event.target.value })}
                    />
                  </label>
                </>
              ) : null}

              {selected.type === "steps" ? (
                <>
                  <label className="cms-field">
                    Title
                    <input
                      value={selected.content?.title || ""}
                      onChange={(event) => updateContent(selected.id, { title: event.target.value })}
                    />
                  </label>
                  <label className="cms-field">
                    Intro
                    <input
                      value={selected.content?.lede || ""}
                      onChange={(event) => updateContent(selected.id, { lede: event.target.value })}
                    />
                  </label>
                  <div className="cms-card-head">
                    <div>
                      <h2 style={{ margin: 0, fontSize: "0.95rem" }}>Steps</h2>
                      <p className="cms-muted" style={{ margin: "4px 0 0", fontSize: 12 }}>
                        Drag steps to reorder
                      </p>
                    </div>
                    <button
                      type="button"
                      className="cms-btn cms-btn-primary"
                      style={{ minHeight: 34, padding: "0 12px" }}
                      onClick={() => addListItem(selected.id, "items", { title: "New step", text: "Describe this step." })}
                    >
                      Add step
                    </button>
                  </div>
                  <SortableList
                    items={selected.content?.items || []}
                    getId={(_, index) => `${selected.id}-step-${index}`}
                    onReorder={(list) => setListItems(selected.id, "items", list)}
                    renderItem={(item, index) => (
                      <div className="hb-item">
                        <div className="cms-card-head">
                          <strong>Step {index + 1}</strong>
                          <CmsRowActions onDelete={() => removeListItem(selected.id, "items", index)} />
                        </div>
                        <label className="cms-field">
                          Title
                          <input
                            value={item.title || ""}
                            onChange={(event) => updateListItem(selected.id, "items", index, { title: event.target.value })}
                          />
                        </label>
                        <label className="cms-field">
                          Text
                          <textarea
                            rows={2}
                            value={item.text || ""}
                            onChange={(event) => updateListItem(selected.id, "items", index, { text: event.target.value })}
                          />
                        </label>
                      </div>
                    )}
                  />
                </>
              ) : null}

              {selected.type === "categories" ? (
                <div className="cms-empty">
                  Category chips come from{" "}
                  <Link href="/admin/categories">/admin/categories</Link>. Hide or drag this block in Structure.
                </div>
              ) : null}

              {selected.type === "banner" || selected.type === "cta" ? (
                <>
                  {selected.type === "banner" ? (
                    <label className="cms-field">
                      Kicker
                      <input
                        value={selected.content?.kicker || ""}
                        onChange={(event) => updateContent(selected.id, { kicker: event.target.value })}
                      />
                    </label>
                  ) : null}
                  <label className="cms-field">
                    Title
                    <input
                      value={selected.content?.title || ""}
                      onChange={(event) => updateContent(selected.id, { title: event.target.value })}
                    />
                  </label>
                  <label className="cms-field">
                    Text
                    <textarea
                      rows={3}
                      value={selected.content?.text || ""}
                      onChange={(event) => updateContent(selected.id, { text: event.target.value })}
                    />
                  </label>
                  <label className="cms-field">
                    Button text
                    <input
                      value={selected.content?.cta || ""}
                      onChange={(event) => updateContent(selected.id, { cta: event.target.value })}
                    />
                  </label>
                  <label className="cms-field">
                    Button link
                    <input
                      value={selected.content?.href || ""}
                      onChange={(event) => updateContent(selected.id, { href: event.target.value })}
                    />
                  </label>
                  {selected.type === "banner" ? (
                    <CmsImageField
                      label="Banner image"
                      value={selected.content?.image || ""}
                      compact
                      onChange={(url) => {
                        updateContent(selected.id, { image: url });
                        setMessage("Image updated in preview only. Click Publish changes to push it live.");
                        setError("");
                      }}
                      pickerTitle="Choose banner image"
                    />
                  ) : null}
                </>
              ) : null}

              <div className="cms-actions" style={{ marginTop: 12 }}>
                <button type="button" className="cms-btn cms-btn-danger" onClick={() => deleteSection(selected.id)}>
                  Delete section
                </button>
              </div>
            </>
          )}
        </aside>
      </div>

      {dirty ? (
        <div className="hb-sticky-publish" role="status">
          <span>Unsaved changes — Publish ke baad hi live site update hogi.</span>
          <div className="cms-actions hb-sticky-actions">
            <button type="button" className="cms-btn cms-btn-ghost cms-btn-compact" disabled={busy} onClick={save}>
              Save draft
            </button>
            <button type="button" className="cms-btn cms-btn-primary cms-btn-compact" disabled={busy} onClick={publish}>
              {busy ? "Publishing…" : "Publish changes"}
              Publish changes
            </button>
          </div>
        </div>
      ) : null}

      <MediaPicker
        open={!!picker}
        title="Choose image"
        onClose={() => setPicker(null)}
        onSelect={(asset) => {
          if (!picker) return;
          if (picker.kind === "slide") {
            updateListItem(picker.sectionId, "slides", picker.index, { image: asset.url });
            setMessage("Image updated in preview only. Click Publish changes to push it live.");
          }
          if (picker.kind === "banner") {
            updateContent(picker.sectionId, { image: asset.url });
            setMessage("Image updated in preview only. Click Publish changes to push it live.");
          }
          setPicker(null);
        }}
      />
    </div>
  );
}
