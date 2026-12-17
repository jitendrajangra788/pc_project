"use client";

import { useState } from "react";

export default function PanZoomCanvas({
  children,
  className = "",
  device = "desktop",
  onDeviceChange
}) {
  const [scale, setScale] = useState(100);

  function clamp(value) {
    return Math.min(110, Math.max(70, value));
  }

  return (
    <div className={`hb-stage-wrap ${className}`.trim()}>
      <div className="hb-stage-controls">
        {typeof onDeviceChange === "function" ? (
          <div className="hb-device-toggle" role="group" aria-label="Preview size">
            <button
              type="button"
              className={`hb-device-btn${device === "desktop" ? " is-active" : ""}`}
              onClick={() => onDeviceChange("desktop")}
            >
              Desktop
            </button>
            <button
              type="button"
              className={`hb-device-btn${device === "mobile" ? " is-active" : ""}`}
              onClick={() => onDeviceChange("mobile")}
            >
              Mobile
            </button>
          </div>
        ) : null}
        <button type="button" className="cms-btn cms-btn-ghost" onClick={() => setScale((s) => clamp(s - 10))}>
          −
        </button>
        <span className="hb-zoom-label">{scale}%</span>
        <button type="button" className="cms-btn cms-btn-ghost" onClick={() => setScale((s) => clamp(s + 10))}>
          +
        </button>
        <button type="button" className="cms-btn cms-btn-ghost" onClick={() => setScale(100)}>
          Reset
        </button>
        <span className="hb-pan-hint">Scroll inside · click a block to edit</span>
      </div>

      <div className={`hb-stage hb-stage-scroll${device === "mobile" ? " is-mobile" : ""}`}>
        <div className="hb-stage-frame">
          <div
            className={`hb-stage-scaled${device === "mobile" ? " is-phone" : ""}`}
            style={{ transform: `scale(${scale / 100})` }}
          >
            <div className={`hb-device${device === "mobile" ? " is-phone" : ""}`}>{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
