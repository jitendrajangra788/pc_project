"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { formatFullAddress, stripLeadingPlot } from "@/lib/geo-format";
import { geoErrorMessage, locateUserPosition, parseCoord } from "@/lib/geo-locate";
import { JAIPUR, loadGoogleMaps } from "@/lib/google-maps-loader";

export default function LocationMapPicker({
  open,
  onClose,
  onConfirm,
  initialLat,
  initialLng,
  initialPlotNo = "",
  initialStreet = ""
}) {
  const mapRef = useRef(null);
  const dialogRef = useRef(null);
  const mapObj = useRef(null);
  const markerObj = useRef(null);
  const searchTimer = useRef(null);
  const syncRef = useRef(null);
  const listenersRef = useRef([]);
  const plotEditedRef = useRef(false);

  const [mounted, setMounted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [hints, setHints] = useState([]);
  const [plotNo, setPlotNo] = useState(initialPlotNo || "");
  const [street, setStreet] = useState(() =>
    stripLeadingPlot(initialStreet || "", initialPlotNo || "")
  );
  const [pincode, setPincode] = useState("");
  const seedLat = parseCoord(initialLat);
  const seedLng = parseCoord(initialLng);
  const hasSeedPin = seedLat != null && seedLng != null;
  const [coords, setCoords] = useState({
    lat: hasSeedPin ? seedLat : JAIPUR.lat,
    lng: hasSeedPin ? seedLng : JAIPUR.lng
  });
  const [error, setError] = useState("");
  const [mapReady, setMapReady] = useState(false);

  const fullPreview = useMemo(() => formatFullAddress(plotNo, street), [plotNo, street]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    // Fresh open: allow auto-fill again even if a previous plot was saved.
    plotEditedRef.current = false;
    const nextPlot = initialPlotNo || "";
    setPlotNo(nextPlot);
    setStreet(stripLeadingPlot(initialStreet || "", nextPlot));
    setPincode("");
    setError("");
    setHints([]);
    setQuery("");
    setMapReady(false);
    document.body.classList.add("has-map-picker");
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    // Raise into the browser top-layer above any open booking <dialog>.
    requestAnimationFrame(() => {
      const node = dialogRef.current;
      if (!node) return;
      try {
        if (typeof node.showModal === "function" && !node.open) node.showModal();
        else node.setAttribute("open", "");
      } catch {
        node.setAttribute("open", "");
      }
    });
    return () => {
      document.body.classList.remove("has-map-picker");
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      const node = dialogRef.current;
      try {
        if (node && typeof node.close === "function" && node.open) node.close();
      } catch {
        /* ignore */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialPlotNo, initialStreet]);

  async function reverseAt(lat, lng, opts = {}) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        `/api/geo/reverse?lat=${encodeURIComponent(String(lat))}&lng=${encodeURIComponent(String(lng))}`,
        { headers: { Accept: "application/json" } }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not read address.");
      const nextPlot =
        opts.forcePlot || (!opts.keepPlot && !plotEditedRef.current)
          ? String(data.plotNo || "").slice(0, 40)
          : plotNo;
      const nextStreet = stripLeadingPlot(data.streetAddress || data.label || "", nextPlot);
      setStreet(nextStreet);
      setPincode(data.pincode || "");
      // Pin/search always refreshes plot unless user just typed in the field.
      if (opts.forcePlot || (!opts.keepPlot && !plotEditedRef.current)) {
        plotEditedRef.current = false;
        setPlotNo(nextPlot);
      }
      setCoords({ lat, lng });
    } catch (err) {
      setError(err.message || "Could not read address.");
    } finally {
      setBusy(false);
    }
  }

  syncRef.current = reverseAt;

  useEffect(() => {
    if (!open || !mounted) return undefined;
    let cancelled = false;

    const clearListeners = () => {
      listenersRef.current.forEach((listener) => {
        try {
          window.google?.maps?.event?.removeListener?.(listener);
        } catch {
          /* ignore */
        }
      });
      listenersRef.current = [];
    };

    const boot = async () => {
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      if (cancelled || !mapRef.current) return;

      let maps;
      try {
        maps = await loadGoogleMaps();
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load Google Maps.");
        return;
      }
      if (cancelled || !mapRef.current) return;

      clearListeners();
      if (mapObj.current) {
        mapObj.current = null;
        markerObj.current = null;
        mapRef.current.innerHTML = "";
      }

      const pinnedLat = parseCoord(initialLat);
      const pinnedLng = parseCoord(initialLng);
      const hasPinnedStart = pinnedLat != null && pinnedLng != null;
      const startLat = hasPinnedStart ? pinnedLat : JAIPUR.lat;
      const startLng = hasPinnedStart ? pinnedLng : JAIPUR.lng;
      const start = { lat: startLat, lng: startLng };

      const map = new maps.Map(mapRef.current, {
        center: start,
        zoom: 16,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        zoomControl: true,
        zoomControlOptions: { position: maps.ControlPosition.RIGHT_TOP },
        clickableIcons: false,
        gestureHandling: "greedy"
      });

      const marker = new maps.Marker({
        map,
        position: start,
        draggable: true,
        title: "Your location"
      });

      mapObj.current = map;
      markerObj.current = marker;
      setCoords(start);
      setMapReady(true);

      const go = (latLng) => {
        const lat = typeof latLng.lat === "function" ? latLng.lat() : latLng.lat;
        const lng = typeof latLng.lng === "function" ? latLng.lng() : latLng.lng;
        marker.setPosition({ lat, lng });
        map.panTo({ lat, lng });
        // New pin → refresh Plot/Flat auto-fill from reverse geocode.
        plotEditedRef.current = false;
        syncRef.current?.(lat, lng, { forcePlot: true });
      };

      listenersRef.current.push(
        map.addListener("click", (event) => {
          if (event.latLng) go(event.latLng);
        })
      );
      listenersRef.current.push(
        marker.addListener("dragend", () => {
          const pos = marker.getPosition();
          if (pos) go(pos);
        })
      );

      maps.event.addListenerOnce(map, "idle", () => {
        maps.event.trigger(map, "resize");
        map.setCenter(marker.getPosition());
      });

      setTimeout(() => {
        if (cancelled) return;
        maps.event.trigger(map, "resize");
        if (hasPinnedStart) {
          // Re-open with old pin: still refresh address so 2nd pick isn't stale.
          syncRef.current?.(startLat, startLng, { forcePlot: true });
          return;
        }
        if (!navigator.geolocation) {
          syncRef.current?.(startLat, startLng, { forcePlot: true });
          return;
        }
        locateUserPosition()
          .then((position) => {
            if (cancelled) return;
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            marker.setPosition({ lat, lng });
            map.setCenter({ lat, lng });
            map.setZoom(17);
            syncRef.current?.(lat, lng, { forcePlot: true });
          })
          .catch(() => {
            if (cancelled) return;
            syncRef.current?.(startLat, startLng, { forcePlot: true });
          });
      }, 160);
    };

    boot();

    return () => {
      cancelled = true;
      setMapReady(false);
      clearListeners();
      if (markerObj.current) {
        markerObj.current.setMap(null);
        markerObj.current = null;
      }
      mapObj.current = null;
      if (mapRef.current) mapRef.current.innerHTML = "";
    };
  }, [open, mounted, initialLat, initialLng, initialStreet]);

  function movePin(lat, lng, reverse = true) {
    if (!mapObj.current || !markerObj.current) {
      setCoords({ lat, lng });
      if (reverse) reverseAt(lat, lng, { forcePlot: true });
      return;
    }
    markerObj.current.setPosition({ lat, lng });
    mapObj.current.setCenter({ lat, lng });
    mapObj.current.setZoom(Math.max(mapObj.current.getZoom() || 16, 17));
    setCoords({ lat, lng });
    if (reverse) reverseAt(lat, lng, { forcePlot: true });
  }

  async function useMyLocation() {
    if (!navigator.geolocation) {
      setError(geoErrorMessage({ code: 0 }));
      return;
    }
    setBusy(true);
    setError("");
    try {
      const position = await locateUserPosition();
      movePin(position.coords.latitude, position.coords.longitude, true);
    } catch (error) {
      setBusy(false);
      setError(geoErrorMessage(error));
    }
  }

  function onSearchChange(value) {
    setQuery(value);
    window.clearTimeout(searchTimer.current);
    if (value.trim().length < 2) {
      setHints([]);
      return;
    }
    searchTimer.current = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/geo/search?q=${encodeURIComponent(value.trim())}`,
          { headers: { Accept: "application/json" } }
        );
        const data = await response.json();
        setHints(Array.isArray(data.items) ? data.items : []);
      } catch {
        setHints([]);
      }
    }, 280);
  }

  function pickHint(item) {
    setHints([]);
    setQuery(item.label || "");
    plotEditedRef.current = false;
    setPlotNo(String(item.plotNo || "").slice(0, 40));
    setStreet(String(item.streetAddress || item.label || "").slice(0, 200));
    setPincode(String(item.pincode || ""));
    if (Number.isFinite(item.lat) && Number.isFinite(item.lng)) {
      // Always reverse at new coords so Selected location updates fully.
      movePin(item.lat, item.lng, true);
    }
  }

  function confirm() {
    const full = formatFullAddress(plotNo, street);
    if (full.trim().length < 5) {
      setError("Pick a location on the map, or type the address.");
      return;
    }
    onConfirm?.({
      plotNo: plotNo.trim(),
      streetAddress: street.trim(),
      address: full.trim(),
      pincode: pincode || "",
      lat: coords.lat,
      lng: coords.lng
    });
  }

  if (!mounted || !open) return null;

  return createPortal(
    <dialog
      ref={dialogRef}
      className="map-picker map-picker-v2"
      aria-label="Pick location on map"
      onCancel={(event) => {
        event.preventDefault();
        onClose?.();
      }}
    >
      <div className="map-picker-top">
        <button type="button" className="map-picker-back" onClick={onClose} aria-label="Close">
          ←
        </button>
        <label className="map-picker-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={query}
            placeholder="Search area, landmark, colony"
            onChange={(event) => onSearchChange(event.target.value)}
            autoComplete="off"
          />
        </label>
      </div>

      {hints.length ? (
        <ul className="map-picker-hints">
          {hints.map((item, index) => (
            <li key={`${item.lat}-${item.lng}-${index}`}>
              <button type="button" onClick={() => pickHint(item)}>
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="map-picker-stage">
        <div ref={mapRef} className="map-picker-map" />
        {!mapReady ? <div className="map-picker-loading">Loading Google Maps…</div> : null}
        <p className="map-picker-tip">Drag the pin or tap the map</p>
        <button
          type="button"
          className={`map-picker-locate${busy ? " is-locating" : ""}`}
          onClick={useMyLocation}
          aria-label="Use my current location"
          title="Use my current location"
          disabled={busy}
        >
          <svg className="map-picker-locate-icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
            <path
              fill="currentColor"
              d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm9 3a9.01 9.01 0 0 0-8-8V1h-2v2a9.01 9.01 0 0 0-8 8H1v2h2a9.01 9.01 0 0 0 8 8v2h2v-2a9.01 9.01 0 0 0 8-8h2v-2h-2zM12 19a7 7 0 1 1 0-14 7 7 0 0 1 0 14z"
            />
          </svg>
        </button>
      </div>

      <div className="map-picker-sheet">
        <div className="map-picker-sheet-handle" aria-hidden="true" />
        <p className="map-picker-kicker">{busy ? "Updating address…" : "Selected location"}</p>
        <p className={`map-picker-full${fullPreview ? "" : " is-empty"}`}>
          {fullPreview || "Pin a spot to fill address"}
        </p>
        <div className="map-picker-fields">
          <label className="map-picker-field">
            Plot / Flat / House no
            <input
              type="text"
              maxLength={40}
              placeholder="e.g. 145, GH-2, A-302"
              value={plotNo}
              onChange={(event) => {
                plotEditedRef.current = true;
                setPlotNo(event.target.value.slice(0, 40));
              }}
            />
            <em className="map-picker-field-hint">Auto-filled from pin · edit if needed</em>
          </label>
          <label className="map-picker-field map-picker-field-grow">
            Area address
            <textarea
              rows={2}
              maxLength={200}
              value={street}
              onChange={(event) => setStreet(event.target.value.slice(0, 200))}
              placeholder="Street, area, Jaipur"
            />
          </label>
        </div>
        {error ? <p className="map-picker-error">{error}</p> : null}
        <button type="button" className="map-picker-confirm" onClick={confirm} disabled={busy}>
          Use this location
        </button>
      </div>
    </dialog>,
    document.body
  );
}
