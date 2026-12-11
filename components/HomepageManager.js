"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import MediaPicker from "@/components/MediaPicker";
import CmsImageField from "@/components/CmsImageField";
import CmsSeoFields from "@/components/CmsSeoFields";
import SortableList from "@/components/builder/SortableList";
import PanZoomCanvas from "@/components/builder/PanZoomCanvas";
import CmsRowActions from "@/components/CmsRowActions";
import { blankSection, HOME_SECTION_TYPES } from "@/lib/homepage-shared";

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

  useEffect(() => {
    if (selected?.type === "hero") setPreviewSlide(0);
  }, [selected?.id, selected?.type]);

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
    setMessage(`${sectionLabel(type)} added. Drag to reorder, then save.`);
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
          ? "Draft saved. Live site already uses this published homepage — soft-refresh if the old image is cached."
          : "Draft saved. Click Publish to show these changes on the live site."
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
      setMessage("Published — image and slide changes are live. Open Live site and hard-refresh (Ctrl+F5) if needed.");
      router.refresh();
    } catch (err) {
      setError(err?.message || "Publish failed — check your connection");
    } finally {
      setBusy(false);
    }
  }

  const actionButtons = (
    <div className="cms-actions">
      <button type="button" className="cms-btn cms-btn-ghost" onClick={() => setShowSeo((v) => !v)}>
        SEO
      </button>
      <a className="cms-btn cms-btn-ghost" href="/?v=live" target="_blank" rel="noreferrer">
        Live site
      </a>
      <button type="button" className="cms-btn cms-btn-ghost" disabled={busy || !dirty} onClick={save}>
        Save draft
      </button>
      <button type="button" className="cms-btn cms-btn-primary" disabled={busy} onClick={publish}>
        {busy ? "Saving…" : dirty ? "Publish changes" : "Publish"}
      </button>
    </div>
  );

  return (
    <div className={`hb${dirty ? " is-dirty" : ""}`}>
      <div className="hb-toolbar cms-card">
        <div>
          <p className="cms-kicker">Visual page builder</p>
          <h2 style={{ margin: "4px 0 0" }}>Homepage canvas</h2>
          <p className="cms-muted" style={{ margin: "8px 0 0" }}>
            Edit in preview, then <strong>Publish</strong> for the live site ·{" "}
            <span className={`cms-pill ${page.status === "PUBLISHED" ? "ok" : "warn"}`}>{page.status}</span>
            {dirty ? <span className="cms-pill warn" style={{ marginLeft: 6 }}>Unsaved</span> : null}
          </p>
        </div>
        {actionButtons}
      </div>

      {dirty ? (
        <div className="hb-unsaved cms-card" role="status">
          <div>
            <strong>Changes are only in this editor</strong>
            <p className="cms-muted" style={{ margin: "4px 0 0" }}>
              Preview updates instantly. Live site ke liye <strong>Publish changes</strong> dabao — bina publish ke image save nahi hoti.
            </p>
          </div>
          <div className="cms-actions">
            <button type="button" className="cms-btn cms-btn-ghost" disabled={busy} onClick={save}>
              Save draft
            </button>
            <button type="button" className="cms-btn cms-btn-primary" disabled={busy} onClick={publish}>
              Publish changes
            </button>
          </div>
        </div>
      ) : null}

      {message ? <p className="cms-success">{message}</p> : null}
      {error ? <p className="cms-error">{error}</p> : null}

      {showSeo ? (
        <article className="cms-card">
          <h2>On-page SEO</h2>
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

      <div className="hb-layout">
        <aside className="hb-rail cms-card">
          <div className="cms-card-head">
            <div>
              <h2 style={{ margin: 0 }}>Layers</h2>
              <p className="cms-muted" style={{ margin: "4px 0 0", fontSize: 12 }}>
                Use <strong>Drag</strong> handle, or ↑ ↓ buttons
              </p>
            </div>
            <button
              type="button"
              className="cms-btn cms-btn-primary"
              style={{ minHeight: 34, padding: "0 12px" }}
              onClick={() => setShowAdd((v) => !v)}
            >
              {showAdd ? "Close" : "Add"}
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
            renderItem={(section) => (
              <div className={`hb-layer-row${section.id === selectedId ? " is-active" : ""}`}>
                <button type="button" className="hb-layer-select" onClick={() => setSelectedId(section.id)}>
                  <strong>{section.title || sectionLabel(section.type)}</strong>
                  <span>
                    {sectionLabel(section.type)}
                    {section.visible === false ? " · hidden" : ""}
                  </span>
                </button>
                <button type="button" className="hb-layer-delete" title="Delete" onClick={() => deleteSection(section.id)}>
                  ×
                </button>
              </div>
            )}
          />
        </aside>

        <section className="hb-canvas cms-card">
          <div className="cms-card-head">
            <div>
              <h2 style={{ margin: 0 }}>Site preview</h2>
              <p className="cms-muted" style={{ margin: "4px 0 0", fontSize: 12 }}>
                Scroll freely inside the preview · click a section to edit
              </p>
            </div>
          </div>

          <PanZoomCanvas>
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
                      onClick={() => setSelectedId(section.id)}
                    >
                      Hidden: {section.title || sectionLabel(section.type)}
                    </button>
                  );
                }

                if (section.type === "hero") {
                  const slide = section.content?.slides?.[previewSlide] || section.content?.slides?.[0];
                  return (
                    <div
                      key={section.id}
                      className={`hb-preview-block hb-hero${selectedId === section.id ? " is-selected" : ""}`}
                      onClick={() => setSelectedId(section.id)}
                    >
                      <div className="hb-hero-copy">
                        <p className="hb-kicker">{slide?.kicker || "Offer"}</p>
                        <h3>{slide?.heading || "Hero heading"}</h3>
                        <span className="hb-cta">{slide?.cta || "Book now"}</span>
                      </div>
                      <div className="hb-hero-media">
                        <img src={slide?.image || "/images/laptop-repair.jpg"} alt="" draggable={false} />
                      </div>
                      <div className="hb-hero-dots">
                        {(section.content?.slides || []).map((_, index) => (
                          <button
                            key={index}
                            type="button"
                            className={index === previewSlide ? "is-active" : undefined}
                            onClick={(event) => {
                              event.stopPropagation();
                              setSelectedId(section.id);
                              setPreviewSlide(index);
                            }}
                          />
                        ))}
                      </div>
                      <p className="hb-cats-title">{section.content?.title || "What do you need help with?"}</p>
                    </div>
                  );
                }

                if (section.type === "services") {
                  return (
                    <button
                      key={section.id}
                      type="button"
                      className={`hb-preview-block${selectedId === section.id ? " is-selected" : ""}`}
                      onClick={() => setSelectedId(section.id)}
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
                      onClick={() => setSelectedId(section.id)}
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
                      onClick={() => setSelectedId(section.id)}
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
                      onClick={() => setSelectedId(section.id)}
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
                      onClick={() => setSelectedId(section.id)}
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
                      onClick={() => setSelectedId(section.id)}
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
            <div className="cms-empty">Select a section to edit.</div>
          ) : (
            <>
              <div className="cms-card-head">
                <div>
                  <h2 style={{ margin: 0 }}>{selected.title || sectionLabel(selected.type)}</h2>
                  <p className="cms-muted" style={{ margin: "6px 0 0" }}>
                    {sectionLabel(selected.type)}
                  </p>
                </div>
                <label className="hb-visible">
                  <input
                    type="checkbox"
                    checked={selected.visible !== false}
                    onChange={(event) => updateSection(selected.id, { visible: event.target.checked })}
                  />
                  Visible
                </label>
              </div>

              <label className="cms-field">
                Section label
                <input
                  value={selected.title || ""}
                  onChange={(event) => updateSection(selected.id, { title: event.target.value })}
                />
              </label>

              {selected.type === "hero" ? (
                <>
                  <label className="cms-field">
                    Categories heading
                    <input
                      value={selected.content?.title || ""}
                      onChange={(event) => updateContent(selected.id, { title: event.target.value })}
                    />
                  </label>
                  <div className="cms-card-head" style={{ marginTop: 8 }}>
                    <div>
                      <h2 style={{ margin: 0, fontSize: "0.95rem" }}>Slides</h2>
                      <p className="cms-muted" style={{ margin: "4px 0 0", fontSize: 12 }}>
                        Drag slides to reorder
                      </p>
                    </div>
                    <button
                      type="button"
                      className="cms-btn cms-btn-primary"
                      style={{ minHeight: 34, padding: "0 12px" }}
                      onClick={() =>
                        addListItem(selected.id, "slides", {
                          kicker: "New slide",
                          heading: "Add your offer heading",
                          cta: "Book now",
                          href: "/book",
                          image: "/images/laptop-repair.jpg"
                        })
                      }
                    >
                      Add slide
                    </button>
                  </div>
                  <p className="cms-muted" style={{ margin: "0 0 10px", fontSize: 12 }}>
                    Image change dikhne ke baad zaroor <strong>Publish changes</strong> dabao — warna live site purani image dikhayegi.
                  </p>
                  <SortableList
                    items={selected.content?.slides || []}
                    getId={(_, index) => `${selected.id}-slide-${index}`}
                    onReorder={(list) => setListItems(selected.id, "slides", list)}
                    renderItem={(slide, index) => (
                      <div className={`hb-item${previewSlide === index ? " is-active" : ""}`}>
                        <div className="cms-card-head">
                          <strong>Slide {index + 1}</strong>
                          <div className="cms-actions">
                            <CmsRowActions
                              viewLabel="View slide"
                              onView={() => setPreviewSlide(index)}
                              onDelete={() => removeListItem(selected.id, "slides", index)}
                            />
                          </div>
                        </div>
                        <label className="cms-field">
                          Kicker
                          <input
                            value={slide.kicker || ""}
                            onChange={(event) => updateListItem(selected.id, "slides", index, { kicker: event.target.value })}
                          />
                        </label>
                        <label className="cms-field">
                          Heading
                          <input
                            value={slide.heading || ""}
                            onChange={(event) => updateListItem(selected.id, "slides", index, { heading: event.target.value })}
                          />
                        </label>
                        <label className="cms-field">
                          Button text
                          <input
                            value={slide.cta || ""}
                            onChange={(event) => updateListItem(selected.id, "slides", index, { cta: event.target.value })}
                          />
                        </label>
                        <label className="cms-field">
                          Button link
                          <input
                            value={slide.href || ""}
                            onChange={(event) => updateListItem(selected.id, "slides", index, { href: event.target.value })}
                          />
                        </label>
                        <CmsImageField
                          label="Slide image"
                          value={slide.image || ""}
                          hideUrl
                          hideEmpty={!slide.image}
                          onChange={(url) => {
                            updateListItem(selected.id, "slides", index, { image: url });
                            setMessage("Image updated in preview only. Click Publish changes to push it live.");
                            setError("");
                          }}
                          pickerTitle="Choose slide image"
                        />
                      </div>
                    )}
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
                <div className="cms-empty">Category chips come from `/admin/categories`. Hide or drag this block in Layers.</div>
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
                      hideUrl
                      hideEmpty={!selected.content?.image}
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
              {dirty ? (
                <div className="hb-inspector-save">
                  <button type="button" className="cms-btn cms-btn-ghost" disabled={busy} onClick={save}>
                    Save draft
                  </button>
                  <button type="button" className="cms-btn cms-btn-primary" disabled={busy} onClick={publish}>
                    Publish changes
                  </button>
                </div>
              ) : null}
            </>
          )}
        </aside>
      </div>

      {dirty ? (
        <div className="hb-sticky-publish" role="status">
          <span>Unsaved homepage edits — live site will not change until you publish.</span>
          <div className="cms-actions">
            <button type="button" className="cms-btn cms-btn-ghost" disabled={busy} onClick={save}>
              Save draft
            </button>
            <button type="button" className="cms-btn cms-btn-primary" disabled={busy} onClick={publish}>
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
