"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { NodeViewWrapper } from "@tiptap/react";

function parseWidthPercent(width) {
  const raw = String(width || "100%").trim();
  if (raw.endsWith("%")) {
    const n = Number.parseFloat(raw);
    return Number.isFinite(n) ? clamp(n, 15, 100) : 100;
  }
  const px = Number.parseFloat(raw);
  if (Number.isFinite(px) && px > 0) return null; // absolute px — keep as-is for display
  return 100;
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

/**
 * TipTap NodeView: drag corner/edge handles to resize, drag body to move in doc.
 */
export default function BlogResizableImageView({ node, updateAttributes, selected, editor }) {
  const { src, alt, width, align, height } = node.attrs;
  const wrapRef = useRef(null);
  const dragRef = useRef(null);
  const [liveWidth, setLiveWidth] = useState(width || "100%");
  const [liveHeight, setLiveHeight] = useState(height || "auto");

  useEffect(() => {
    setLiveWidth(width || "100%");
    setLiveHeight(height || "auto");
  }, [width, height]);

  const onResizeMove = useCallback((e) => {
    const drag = dragRef.current;
    if (!drag || !wrapRef.current) return;
    const parent = wrapRef.current.closest(".ProseMirror") || wrapRef.current.parentElement;
    const parentW = parent?.clientWidth || 640;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (drag.mode === "width" || drag.mode === "corner") {
      const dir = drag.edge?.includes("w") ? -1 : 1;
      const nextPct = clamp(drag.startPct + (dir * dx * 100) / parentW, 15, 100);
      const next = `${Math.round(nextPct)}%`;
      setLiveWidth(next);
      drag.nextWidth = next;
    }

    if (drag.mode === "height" || drag.mode === "corner") {
      const startH = drag.startHeightPx || drag.naturalH || 200;
      const yDir = drag.edge?.includes("n") ? -1 : 1;
      const nextH = clamp(Math.round(startH + yDir * dy), 80, 1200);
      setLiveHeight(`${nextH}px`);
      drag.nextHeight = `${nextH}px`;
    }
  }, []);

  const onResizeEnd = useCallback(() => {
    const drag = dragRef.current;
    if (!drag) return;
    const next = {};
    if (drag.nextWidth) next.width = drag.nextWidth;
    if (drag.nextHeight) next.height = drag.nextHeight;
    if (Object.keys(next).length) updateAttributes(next);
    dragRef.current = null;
    window.removeEventListener("pointermove", onResizeMove);
    window.removeEventListener("pointerup", onResizeEnd);
  }, [onResizeMove, updateAttributes]);

  function startResize(e, mode, edge = "") {
    if (!editor?.isEditable) return;
    e.preventDefault();
    e.stopPropagation();
    const pct = parseWidthPercent(liveWidth) ?? 100;
    const img = wrapRef.current?.querySelector("img");
    const startHeightPx =
      liveHeight && liveHeight !== "auto"
        ? Number.parseFloat(liveHeight)
        : img?.getBoundingClientRect().height || 200;
    dragRef.current = {
      mode,
      edge,
      startX: e.clientX,
      startY: e.clientY,
      startPct: pct,
      startHeightPx,
      naturalH: img?.naturalHeight || 200,
      nextWidth: null,
      nextHeight: null
    };
    window.addEventListener("pointermove", onResizeMove);
    window.addEventListener("pointerup", onResizeEnd);
  }

  const alignClass =
    align === "left" ? " is-left" : align === "right" ? " is-right" : " is-center";

  const style = {
    width: "100%",
    maxWidth: "100%",
    height: liveHeight && liveHeight !== "auto" ? liveHeight : "auto",
    objectFit: liveHeight && liveHeight !== "auto" ? "cover" : "contain"
  };

  return (
    <NodeViewWrapper
      as="div"
      className={`bpe-img-node${selected ? " is-selected" : ""}${alignClass}`}
      style={{ width: liveWidth || "100%", maxWidth: "100%" }}
      data-drag-handle
      draggable
    >
      <div className="bpe-img-frame" ref={wrapRef} contentEditable={false}>
        <img src={src} alt={alt || "Blog image"} className="bpe-inline-img" style={style} draggable={false} />
        {selected && editor?.isEditable ? (
          <>
            <span className="bpe-img-handle bpe-img-h-e" title="Drag width" onPointerDown={(e) => startResize(e, "width", "e")} />
            <span className="bpe-img-handle bpe-img-h-w" title="Drag width" onPointerDown={(e) => startResize(e, "width", "w")} />
            <span className="bpe-img-handle bpe-img-h-s" title="Drag height (taller)" onPointerDown={(e) => startResize(e, "height", "s")} />
            <span className="bpe-img-handle bpe-img-h-n" title="Drag height" onPointerDown={(e) => startResize(e, "height", "n")} />
            <span className="bpe-img-handle bpe-img-h-se" title="Drag resize" onPointerDown={(e) => startResize(e, "corner", "se")} />
            <span className="bpe-img-handle bpe-img-h-sw" title="Drag resize" onPointerDown={(e) => startResize(e, "corner", "sw")} />
            <span className="bpe-img-handle bpe-img-h-ne" title="Drag resize" onPointerDown={(e) => startResize(e, "corner", "ne")} />
            <span className="bpe-img-handle bpe-img-h-nw" title="Drag resize" onPointerDown={(e) => startResize(e, "corner", "nw")} />
            <div className="bpe-img-hint">Corners/sides = size · drag image = move</div>
          </>
        ) : null}
      </div>
    </NodeViewWrapper>
  );
}
