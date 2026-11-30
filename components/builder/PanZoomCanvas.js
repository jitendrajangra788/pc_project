"use client";

import { useState } from "react";

export default function PanZoomCanvas({ children, className = "" }) {
  const [scale, setScale] = useState(100);

  function clamp(value) {
    return Math.min(120, Math.max(70, value));
  }

  return (
    <div className={`hb-stage-wrap ${className}`.trim()}>
      <div className="hb-stage-controls">
        <button
          type="button"
          className="cms-btn cms-btn-ghost"
          onClick={() => setScale((s) => clamp(s - 10))}
        >
          −
        </button>
        <span className="hb-zoom-label">{scale}%</span>
        <button
          type="button"
          className="cms-btn cms-btn-ghost"
          onClick={() => setScale((s) => clamp(s + 10))}
        >
          +
        </button>
        <button type="button" className="cms-btn cms-btn-ghost" onClick={() => setScale(100)}>
          100%
        </button>
        <span className="hb-pan-hint">Scroll inside preview · click any block to edit</span>
      </div>

      <div className="hb-stage hb-stage-scroll">
        <div
          className="hb-stage-scroll-inner"
          style={{ width: `${scale}%`, maxWidth: "920px" }}
        >
          <div className="hb-device">{children}</div>
        </div>
      </div>
    </div>
  );
}
