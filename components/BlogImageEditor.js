"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const ASPECTS = [
  { id: "free", label: "Free", value: null },
  { id: "1", label: "1:1", value: 1 },
  { id: "4-3", label: "4:3", value: 4 / 3 },
  { id: "16-9", label: "16:9", value: 16 / 9 },
  { id: "3-4", label: "3:4", value: 3 / 4 },
  { id: "2-3", label: "2:3", value: 2 / 3 }
];

const SIZES = [
  { id: "40%", label: "S", title: "Small · 40%" },
  { id: "60%", label: "M", title: "Medium · 60%" },
  { id: "80%", label: "L", title: "Large · 80%" },
  { id: "100%", label: "Full", title: "Full width" }
];

const FILTERS = [
  { id: "original", label: "Original", css: "" },
  { id: "vivid", label: "Vivid", css: "saturate(1.4) contrast(1.12)" },
  { id: "soft", label: "Soft", css: "brightness(1.06) contrast(0.92) saturate(0.88)" },
  { id: "mono", label: "B&W", css: "grayscale(1) contrast(1.05)" },
  { id: "warm", label: "Warm", css: "sepia(0.28) saturate(1.15) brightness(1.03)" },
  { id: "cool", label: "Cool", css: "hue-rotate(195deg) saturate(0.92) brightness(1.02)" },
  { id: "fade", label: "Fade", css: "contrast(0.88) brightness(1.08) saturate(0.75)" },
  { id: "sharp", label: "Punch", css: "contrast(1.22) saturate(1.2) brightness(1.02)" }
];

const TABS = [
  { id: "crop", label: "Crop" },
  { id: "adjust", label: "Adjust" },
  { id: "filters", label: "Filters" }
];

const HANDLES = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
const MIN_CROP = 48;

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load image"));
    if (!String(src).startsWith("blob:") && !String(src).startsWith("data:")) {
      img.crossOrigin = "anonymous";
    }
    img.src = src;
  });
}

async function imageFromBlob(blob) {
  const url = URL.createObjectURL(blob);
  const img = await loadImage(url);
  img.__objectUrl = url;
  return img;
}

function fitContain(nw, nh, boxW, boxH) {
  const scale = Math.min(boxW / nw, boxH / nh, 1);
  const w = nw * scale;
  const h = nh * scale;
  return { w, h, x: (boxW - w) / 2, y: (boxH - h) / 2 };
}

function defaultCrop(naturalW, naturalH, aspect) {
  if (!aspect) return { x: 0, y: 0, w: naturalW, h: naturalH };
  let w = naturalW;
  let h = w / aspect;
  if (h > naturalH) {
    h = naturalH;
    w = h * aspect;
  }
  return { x: (naturalW - w) / 2, y: (naturalH - h) / 2, w, h };
}

function buildFilterCss({ brightness, contrast, saturate, warmth, filterId }) {
  const preset = FILTERS.find((f) => f.id === filterId)?.css || "";
  const warmthCss =
    warmth === 0
      ? ""
      : warmth > 0
        ? `sepia(${(warmth / 100) * 0.45}) saturate(${1 + (warmth / 100) * 0.2})`
        : `hue-rotate(${Math.abs(warmth) * 1.8}deg) saturate(${1 - (Math.abs(warmth) / 100) * 0.15})`;
  return [
    `brightness(${brightness})`,
    `contrast(${contrast})`,
    `saturate(${saturate})`,
    warmthCss,
    preset
  ]
    .filter(Boolean)
    .join(" ");
}

async function bakeTransform(sourceImg, { rotate90 = 0, flipX = false, flipY = false } = {}) {
  let img = sourceImg;
  const turns = ((rotate90 % 4) + 4) % 4;
  for (let i = 0; i < turns; i += 1) {
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalHeight;
    canvas.height = img.naturalWidth;
    const ctx = canvas.getContext("2d");
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Rotate failed"))), "image/png");
    });
    if (img.__objectUrl) URL.revokeObjectURL(img.__objectUrl);
    img = await imageFromBlob(blob);
  }
  if (flipX || flipY) {
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    ctx.translate(flipX ? canvas.width : 0, flipY ? canvas.height : 0);
    ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
    ctx.drawImage(img, 0, 0);
    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Flip failed"))), "image/png");
    });
    if (img.__objectUrl) URL.revokeObjectURL(img.__objectUrl);
    img = await imageFromBlob(blob);
  }
  return img;
}

function resizeCrop(start, handle, natX, natY, aspect, maxW, maxH) {
  let { x, y, w, h } = start.crop;
  const right = x + w;
  const bottom = y + h;

  if (handle.includes("e")) w = clamp(natX - x, MIN_CROP, maxW - x);
  if (handle.includes("s")) h = clamp(natY - y, MIN_CROP, maxH - y);
  if (handle.includes("w")) {
    const nx = clamp(natX, 0, right - MIN_CROP);
    w = right - nx;
    x = nx;
  }
  if (handle.includes("n")) {
    const ny = clamp(natY, 0, bottom - MIN_CROP);
    h = bottom - ny;
    y = ny;
  }

  if (aspect) {
    if (handle === "n" || handle === "s") {
      w = h * aspect;
      if (handle.includes("w") || x + w > maxW) x = clamp(right - w, 0, maxW - w);
      if (x + w > maxW) {
        w = maxW - x;
        h = w / aspect;
        if (handle.includes("n")) y = bottom - h;
      }
    } else if (handle === "e" || handle === "w") {
      h = w / aspect;
      if (handle.includes("n") || y + h > maxH) y = clamp(bottom - h, 0, maxH - h);
      if (y + h > maxH) {
        h = maxH - y;
        w = h * aspect;
        if (handle.includes("w")) x = right - w;
      }
    } else {
      // Corner: drive by width, keep aspect
      h = w / aspect;
      if (handle.includes("n")) y = bottom - h;
      if (y < 0) {
        y = 0;
        h = bottom;
        w = h * aspect;
        if (handle.includes("w")) x = right - w;
      }
      if (y + h > maxH) {
        h = maxH - y;
        w = h * aspect;
        if (handle.includes("w")) x = right - w;
      }
      if (x < 0) {
        x = 0;
        w = right;
        h = w / aspect;
        if (handle.includes("n")) y = bottom - h;
      }
      if (x + w > maxW) {
        w = maxW - x;
        h = w / aspect;
        if (handle.includes("n")) y = bottom - h;
      }
    }
  }

  return {
    x: clamp(x, 0, maxW - MIN_CROP),
    y: clamp(y, 0, maxH - MIN_CROP),
    w: clamp(w, MIN_CROP, maxW),
    h: clamp(h, MIN_CROP, maxH)
  };
}

/**
 * Advanced crop / adjust / filter editor for blog photos.
 * onApply({ blob, fileName, width, alt })
 */
export default function BlogImageEditor({
  open,
  source,
  fileName = "blog-image.jpg",
  initialWidth = "100%",
  initialAlt = "",
  onCancel,
  onApply
}) {
  const stageRef = useRef(null);
  const dragRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [img, setImg] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("crop");
  const [aspectId, setAspectId] = useState("free");
  const [zoom, setZoom] = useState(1);
  const [straighten, setStraighten] = useState(0);
  const [crop, setCrop] = useState(null);
  const [width, setWidth] = useState(initialWidth || "100%");
  const [alt, setAlt] = useState(initialAlt || "");
  const [quality, setQuality] = useState(0.92);
  const [stageSize, setStageSize] = useState({ w: 640, h: 420 });
  const [brightness, setBrightness] = useState(1);
  const [contrast, setContrast] = useState(1);
  const [saturate, setSaturate] = useState(1);
  const [warmth, setWarmth] = useState(0);
  const [filterId, setFilterId] = useState("original");

  const aspect = useMemo(() => ASPECTS.find((a) => a.id === aspectId)?.value ?? null, [aspectId]);
  const filterCss = useMemo(
    () => buildFilterCss({ brightness, contrast, saturate, warmth, filterId }),
    [brightness, contrast, saturate, warmth, filterId]
  );

  function resetAdjustments() {
    setBrightness(1);
    setContrast(1);
    setSaturate(1);
    setWarmth(0);
    setFilterId("original");
    setStraighten(0);
    setZoom(1);
    setQuality(0.92);
  }

  useEffect(() => {
    if (!open) return undefined;
    const objectUrls = [];
    let cancelled = false;
    setError("");
    setTab("crop");
    setZoom(1);
    setStraighten(0);
    setAspectId("free");
    setWidth(initialWidth || "100%");
    setAlt(initialAlt || "");
    setImg(null);
    setCrop(null);
    setPreviewUrl("");
    resetAdjustments();

    (async () => {
      try {
        let src = "";
        if (source instanceof File || source instanceof Blob) {
          src = URL.createObjectURL(source);
          objectUrls.push(src);
        } else {
          src = String(source || "");
        }
        if (!src) throw new Error("No image selected");
        const loaded = await loadImage(src);
        if (cancelled) return;
        setPreviewUrl(src);
        setImg(loaded);
        setCrop(defaultCrop(loaded.naturalWidth, loaded.naturalHeight, null));
      } catch (err) {
        if (!cancelled) setError(err?.message || "Failed to open image");
      }
    })();

    return () => {
      cancelled = true;
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [open, source, initialWidth, initialAlt]);

  useEffect(() => {
    if (!open || !stageRef.current) return undefined;
    const el = stageRef.current;
    const ro = new ResizeObserver(() => {
      const rect = el.getBoundingClientRect();
      setStageSize({ w: Math.max(280, rect.width), h: Math.max(260, rect.height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, img]);

  useEffect(() => {
    if (!img) return;
    setCrop(defaultCrop(img.naturalWidth, img.naturalHeight, aspect));
  }, [aspect, img]);

  const layout = useMemo(() => {
    if (!img || !crop) return null;
    const fit = fitContain(img.naturalWidth, img.naturalHeight, stageSize.w - 28, stageSize.h - 28);
    const drawW = fit.w * zoom;
    const drawH = fit.h * zoom;
    const imgLeft = fit.x + fit.w / 2 - drawW / 2;
    const imgTop = fit.y + fit.h / 2 - drawH / 2;
    const scaleX = drawW / img.naturalWidth;
    const scaleY = drawH / img.naturalHeight;
    return {
      imgLeft,
      imgTop,
      drawW,
      drawH,
      scaleX,
      scaleY,
      cropBox: {
        left: imgLeft + crop.x * scaleX,
        top: imgTop + crop.y * scaleY,
        width: crop.w * scaleX,
        height: crop.h * scaleY
      }
    };
  }, [img, crop, zoom, stageSize]);

  const updateCropFromPointer = useCallback(
    (clientX, clientY) => {
      if (!layout || !crop || !stageRef.current || !img) return;
      const rect = stageRef.current.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const natX = clamp((x - layout.imgLeft) / layout.scaleX, 0, img.naturalWidth);
      const natY = clamp((y - layout.imgTop) / layout.scaleY, 0, img.naturalHeight);
      const start = dragRef.current;
      if (!start) return;

      if (start.mode === "move") {
        const dx = natX - start.natX;
        const dy = natY - start.natY;
        setCrop({
          x: clamp(start.crop.x + dx, 0, img.naturalWidth - start.crop.w),
          y: clamp(start.crop.y + dy, 0, img.naturalHeight - start.crop.h),
          w: start.crop.w,
          h: start.crop.h
        });
        return;
      }

      setCrop(resizeCrop(start, start.mode, natX, natY, aspect, img.naturalWidth, img.naturalHeight));
    },
    [layout, crop, aspect, img]
  );

  useEffect(() => {
    if (!open) return undefined;
    const onMove = (e) => {
      if (!dragRef.current) return;
      updateCropFromPointer(e.clientX, e.clientY);
    };
    const onUp = () => {
      dragRef.current = null;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [open, updateCropFromPointer]);

  function beginDrag(e, mode) {
    if (!layout || !crop || !img) return;
    e.preventDefault();
    e.stopPropagation();
    const rect = stageRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const natX = (x - layout.imgLeft) / layout.scaleX;
    const natY = (y - layout.imgTop) / layout.scaleY;
    dragRef.current = { mode, natX, natY, crop: { ...crop } };
  }

  async function applyBake(opts) {
    if (!img || busy) return;
    setBusy(true);
    setError("");
    try {
      const next = await bakeTransform(img, opts);
      setImg(next);
      setPreviewUrl(next.src);
      setCrop(defaultCrop(next.naturalWidth, next.naturalHeight, aspect));
      setZoom(1);
      setStraighten(0);
    } catch (err) {
      setError(err?.message || "Transform failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleApply() {
    if (!img || !crop) return;
    setBusy(true);
    setError("");
    try {
      const angle = (straighten * Math.PI) / 180;
      const srcW = img.naturalWidth;
      const srcH = img.naturalHeight;

      // Rotate full image into a padded canvas, then crop in source space mapped after rotation.
      const cos = Math.abs(Math.cos(angle));
      const sin = Math.abs(Math.sin(angle));
      const rotW = Math.ceil(srcW * cos + srcH * sin);
      const rotH = Math.ceil(srcW * sin + srcH * cos);
      const rotCanvas = document.createElement("canvas");
      rotCanvas.width = Math.max(1, rotW);
      rotCanvas.height = Math.max(1, rotH);
      const rotCtx = rotCanvas.getContext("2d");
      if (!rotCtx) throw new Error("Canvas unavailable");
      rotCtx.translate(rotW / 2, rotH / 2);
      rotCtx.rotate(angle);
      rotCtx.filter = filterCss || "none";
      rotCtx.drawImage(img, -srcW / 2, -srcH / 2);
      rotCtx.filter = "none";

      // Map axis-aligned crop from original coords into rotated canvas center space.
      const cx = crop.x + crop.w / 2 - srcW / 2;
      const cy = crop.y + crop.h / 2 - srcH / 2;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      const rx = cx * c - cy * s;
      const ry = cx * s + cy * c;
      const outW = Math.max(1, Math.round(crop.w));
      const outH = Math.max(1, Math.round(crop.h));
      const sx = Math.round(rotW / 2 + rx - outW / 2);
      const sy = Math.round(rotH / 2 + ry - outH / 2);

      const out = document.createElement("canvas");
      out.width = outW;
      out.height = outH;
      const outCtx = out.getContext("2d");
      outCtx.fillStyle = "#fff";
      outCtx.fillRect(0, 0, outW, outH);
      outCtx.drawImage(rotCanvas, sx, sy, outW, outH, 0, 0, outW, outH);

      const blob = await new Promise((resolve, reject) => {
        out.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Could not export image"))),
          "image/jpeg",
          clamp(quality, 0.6, 0.98)
        );
      });
      const base = String(fileName || "blog-image").replace(/\.[^.]+$/, "") || "blog-image";
      await onApply?.({
        blob,
        fileName: `${base}-edited.jpg`,
        width,
        alt: alt.trim()
      });
    } catch (err) {
      setError(err?.message || "Could not save edited image");
    } finally {
      setBusy(false);
    }
  }

  const cropInfo = img && crop ? `${Math.round(crop.w)} × ${Math.round(crop.h)} px` : "—";
  const approxKb =
    img && crop ? Math.max(8, Math.round((crop.w * crop.h * 3 * quality) / 1024)) : 0;

  if (!open) return null;

  return (
    <div className="cms-modal-backdrop bie-backdrop" role="dialog" aria-modal="true" aria-label="Edit photo">
      <div className="cms-modal bie-modal bie-modal-adv">
        <div className="cms-modal-head">
          <div>
            <h2 style={{ margin: 0 }}>Edit photo</h2>
            <p className="cms-muted" style={{ margin: "6px 0 0" }}>
              Crop, straighten, adjust colour, apply filters — then set article width.
            </p>
          </div>
          <button type="button" className="cms-btn cms-btn-ghost" onClick={onCancel} disabled={busy}>
            Close
          </button>
        </div>

        <div className="bie-tabs" role="tablist">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={`bie-tab${tab === item.id ? " is-active" : ""}`}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="bie-layout">
          <div className="bie-stage-wrap">
            <div className="bie-stage" ref={stageRef}>
              {!img && !error ? <p className="bie-loading">Loading image…</p> : null}
              {error ? <p className="bie-error">{error}</p> : null}
              {img && layout ? (
                <>
                  <img
                    className="bie-source"
                    src={previewUrl || img.src}
                    alt=""
                    draggable={false}
                    style={{
                      width: layout.drawW,
                      height: layout.drawH,
                      left: layout.imgLeft,
                      top: layout.imgTop,
                      filter: filterCss || undefined,
                      transform: straighten ? `rotate(${straighten}deg)` : undefined,
                      transformOrigin: `${crop.x * layout.scaleX + (crop.w * layout.scaleX) / 2}px ${
                        crop.y * layout.scaleY + (crop.h * layout.scaleY) / 2
                      }px`
                    }}
                  />
                  <div
                    className="bie-crop"
                    style={{
                      left: layout.cropBox.left,
                      top: layout.cropBox.top,
                      width: layout.cropBox.width,
                      height: layout.cropBox.height
                    }}
                    onPointerDown={(e) => beginDrag(e, "move")}
                  >
                    <span className="bie-crop-grid" aria-hidden="true" />
                    {HANDLES.map((h) => (
                      <span
                        key={h}
                        className={`bie-crop-handle bie-h-${h}`}
                        onPointerDown={(e) => beginDrag(e, h)}
                      />
                    ))}
                  </div>
                </>
              ) : null}
            </div>

            <div className="bie-stage-meta">
              <span>{cropInfo}</span>
              <span>~{approxKb ? `${approxKb} KB` : "—"}</span>
              {img ? (
                <span>
                  Original {img.naturalWidth} × {img.naturalHeight}
                </span>
              ) : null}
            </div>

            <div className="bie-article-preview" aria-hidden="true">
              <div className="bie-article-preview-label">Article preview</div>
              <div className="bie-article-preview-frame">
                <div className="bie-article-preview-lines">
                  <i />
                  <i />
                  <i />
                </div>
                <div
                  className="bie-article-preview-img"
                  style={{
                    width,
                    backgroundImage: previewUrl ? `url(${previewUrl})` : undefined,
                    filter: filterCss || undefined
                  }}
                />
                <div className="bie-article-preview-lines">
                  <i />
                  <i />
                </div>
              </div>
            </div>
          </div>

          <aside className="bie-side">
            {tab === "crop" ? (
              <>
                <label className="cms-field">
                  Aspect ratio
                  <div className="bie-chip-row">
                    {ASPECTS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className={`bie-chip${aspectId === item.id ? " is-active" : ""}`}
                        onClick={() => setAspectId(item.id)}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </label>

                <label className="cms-field">
                  Zoom {Math.round(zoom * 100)}%
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.05"
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                  />
                </label>

                <label className="cms-field">
                  Straighten {straighten > 0 ? `+${straighten}` : straighten}°
                  <input
                    type="range"
                    min="-45"
                    max="45"
                    step="1"
                    value={straighten}
                    onChange={(e) => setStraighten(Number(e.target.value))}
                  />
                </label>

                <div className="bie-tool-row">
                  <button
                    type="button"
                    className="cms-btn"
                    title="Rotate left 90°"
                    onClick={() => applyBake({ rotate90: 3 })}
                    disabled={busy || !img}
                  >
                    ↺ 90°
                  </button>
                  <button
                    type="button"
                    className="cms-btn"
                    title="Rotate right 90°"
                    onClick={() => applyBake({ rotate90: 1 })}
                    disabled={busy || !img}
                  >
                    ↻ 90°
                  </button>
                  <button
                    type="button"
                    className="cms-btn"
                    title="Flip horizontal"
                    onClick={() => applyBake({ flipX: true })}
                    disabled={busy || !img}
                  >
                    ⇆ Flip
                  </button>
                  <button
                    type="button"
                    className="cms-btn"
                    title="Flip vertical"
                    onClick={() => applyBake({ flipY: true })}
                    disabled={busy || !img}
                  >
                    ⇅ Flip
                  </button>
                </div>

                <button
                  type="button"
                  className="cms-btn bie-reset-btn"
                  onClick={() => {
                    if (!img) return;
                    setCrop(defaultCrop(img.naturalWidth, img.naturalHeight, aspect));
                    setZoom(1);
                    setStraighten(0);
                  }}
                  disabled={!img}
                >
                  Reset crop
                </button>
              </>
            ) : null}

            {tab === "adjust" ? (
              <>
                <label className="cms-field">
                  Brightness {Math.round(brightness * 100)}%
                  <input
                    type="range"
                    min="0.5"
                    max="1.5"
                    step="0.01"
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                  />
                </label>
                <label className="cms-field">
                  Contrast {Math.round(contrast * 100)}%
                  <input
                    type="range"
                    min="0.5"
                    max="1.5"
                    step="0.01"
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                  />
                </label>
                <label className="cms-field">
                  Saturation {Math.round(saturate * 100)}%
                  <input
                    type="range"
                    min="0"
                    max="2"
                    step="0.01"
                    value={saturate}
                    onChange={(e) => setSaturate(Number(e.target.value))}
                  />
                </label>
                <label className="cms-field">
                  Warmth {warmth > 0 ? `+${warmth}` : warmth}
                  <input
                    type="range"
                    min="-50"
                    max="50"
                    step="1"
                    value={warmth}
                    onChange={(e) => setWarmth(Number(e.target.value))}
                  />
                </label>
                <button
                  type="button"
                  className="cms-btn bie-reset-btn"
                  onClick={() => {
                    setBrightness(1);
                    setContrast(1);
                    setSaturate(1);
                    setWarmth(0);
                  }}
                >
                  Reset adjustments
                </button>
              </>
            ) : null}

            {tab === "filters" ? (
              <div className="bie-filter-grid">
                {FILTERS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`bie-filter-card${filterId === item.id ? " is-active" : ""}`}
                    onClick={() => setFilterId(item.id)}
                  >
                    <span
                      className="bie-filter-thumb"
                      style={{
                        backgroundImage: previewUrl ? `url(${previewUrl})` : undefined,
                        filter: buildFilterCss({
                          brightness: 1,
                          contrast: 1,
                          saturate: 1,
                          warmth: 0,
                          filterId: item.id
                        })
                      }}
                    />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            ) : null}

            <div className="bie-side-divider" />

            <label className="cms-field">
              Article size
              <div className="bie-chip-row">
                {SIZES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    title={item.title}
                    className={`bie-chip${width === item.id ? " is-active" : ""}`}
                    onClick={() => setWidth(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </label>

            <label className="cms-field">
              Export quality {Math.round(quality * 100)}%
              <input
                type="range"
                min="0.7"
                max="0.98"
                step="0.01"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
              />
            </label>

            <label className="cms-field">
              Alt text
              <input value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Describe the photo" />
            </label>
          </aside>
        </div>

        <div className="cms-actions bie-actions">
          <button
            type="button"
            className="cms-btn cms-btn-ghost"
            onClick={() => {
              resetAdjustments();
              if (img) setCrop(defaultCrop(img.naturalWidth, img.naturalHeight, null));
              setAspectId("free");
            }}
            disabled={busy || !img}
          >
            Reset all
          </button>
          <div className="bie-actions-right">
            <button type="button" className="cms-btn cms-btn-ghost" onClick={onCancel} disabled={busy}>
              Cancel
            </button>
            <button
              type="button"
              className="cms-btn cms-btn-primary"
              onClick={handleApply}
              disabled={busy || !img || !crop}
            >
              {busy ? "Saving…" : "Apply & insert"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
