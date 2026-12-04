"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { formatFullAddress } from "@/lib/geo-format";
import "leaflet/dist/leaflet.css";

const JAIPUR = { lat: 26.9124, lng: 75.7873 };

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
  const mapObj = useRef(null);
  const markerObj = useRef(null);
  const searchTimer = useRef(null);
  const syncRef = useRef(null);

  const [mounted, setMounted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [hints, setHints] = useState([]);
  const [plotNo, setPlotNo] = useState(initialPlotNo || "");
  const [street, setStreet] = useState(initialStreet || "");
  const [pincode, setPincode] = useState("");
  const [coords, setCoords] = useState({
    lat: Number.isFinite(Number(initialLat)) ? Number(initialLat) : JAIPUR.lat,
    lng: Number.isFinite(Number(initialLng)) ? Number(initialLng) : JAIPUR.lng
  });
  const [error, setError] = useState("");
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    setPlotNo(initialPlotNo || "");
    setStreet(initialStreet || "");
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
    return () => {
      document.body.classList.remove("has-map-picker");
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
    // onClose is stable enough for Escape; omit from deps to avoid remount loops.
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
      setStreet(data.streetAddress || data.label || "");
      setPincode(data.pincode || "");
      if (data.plotNo && !opts.keepPlot) {
        setPlotNo((prev) => prev || data.plotNo);
      } else if (data.plotNo && opts.forcePlot) {
        setPlotNo(data.plotNo);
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
    let map = null;

    const boot = async () => {
      // Wait until portal DOM node exists.
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      if (cancelled || !mapRef.current) return;

      const L = (await import("leaflet")).default;
      if (cancelled || !mapRef.current) return;

      if (mapObj.current) {
        try {
          mapObj.current.remove();
        } catch {
          /* ignore */
        }
        mapObj.current = null;
        markerObj.current = null;
      }

      const startLat = Number.isFinite(Number(initialLat)) ? Number(initialLat) : JAIPUR.lat;
      const startLng = Number.isFinite(Number(initialLng)) ? Number(initialLng) : JAIPUR.lng;

      map = L.map(mapRef.current, {
        zoomControl: false,
        attributionControl: true
      }).setView([startLat, startLng], 16);

      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        maxZoom: 20,
        attribution: "&copy; OpenStreetMap &copy; CARTO"
      }).addTo(map);

      L.control.zoom({ position: "bottomright" }).addTo(map);

      const pinIcon = L.divIcon({
        className: "map-picker-pin",
        html: '<span class="map-picker-pin-dot"></span>',
        iconSize: [28, 28],
        iconAnchor: [14, 28]
      });

      const marker = L.marker([startLat, startLng], {
        draggable: true,
        icon: pinIcon
      }).addTo(map);

      mapObj.current = map;
      markerObj.current = marker;
      setCoords({ lat: startLat, lng: startLng });
      setMapReady(true);

      const go = (latlng, keepPlot) => {
        marker.setLatLng(latlng);
        map.panTo(latlng);
        syncRef.current?.(latlng.lat, latlng.lng, { keepPlot });
      };

      map.on("click", (event) => go(event.latlng, true));
      marker.on("dragend", () => go(marker.getLatLng(), true));

      setTimeout(() => {
        map.invalidateSize();
        const hasStart =
          Number.isFinite(Number(initialLat)) && Number.isFinite(Number(initialLng));
        if (hasStart) {
          if (!initialStreet) syncRef.current?.(startLat, startLng, { forcePlot: true });
          return;
        }
        // No saved pin yet — jump to GPS automatically.
        if (!navigator.geolocation) {
          syncRef.current?.(startLat, startLng, { forcePlot: true });
          return;
        }
        navigator.geolocation.getCurrentPosition(
          (position) => {
            if (cancelled) return;
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            marker.setLatLng([lat, lng]);
            map.setView([lat, lng], 17);
            syncRef.current?.(lat, lng, { forcePlot: true });
          },
          () => {
            if (cancelled) return;
            syncRef.current?.(startLat, startLng, { forcePlot: true });
          },
          { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
        );
      }, 120);
    };

    boot();

    return () => {
      cancelled = true;
      setMapReady(false);
      if (mapObj.current) {
        try {
          mapObj.current.remove();
        } catch {
          /* ignore */
        }
        mapObj.current = null;
        markerObj.current = null;
      } else if (map) {
        try {
          map.remove();
        } catch {
          /* ignore */
        }
      }
    };
  }, [open, mounted, initialLat, initialLng, initialStreet]);

  function movePin(lat, lng, reverse = true) {
    if (!mapObj.current || !markerObj.current) {
      setCoords({ lat, lng });
      if (reverse) reverseAt(lat, lng, { forcePlot: true });
      return;
    }
    markerObj.current.setLatLng([lat, lng]);
    mapObj.current.setView([lat, lng], Math.max(mapObj.current.getZoom(), 17));
    setCoords({ lat, lng });
    if (reverse) reverseAt(lat, lng, { forcePlot: true });
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setError("Location not supported on this device.");
      return;
    }
    setBusy(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        movePin(position.coords.latitude, position.coords.longitude, true);
      },
      () => {
        setBusy(false);
        setError("Allow location permission to use current spot.");
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 20000 }
    );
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
    if (item.plotNo) setPlotNo(item.plotNo);
    if (item.streetAddress) setStreet(item.streetAddress);
    else if (item.label) setStreet(item.label);
    if (item.pincode) setPincode(item.pincode);
    if (Number.isFinite(item.lat) && Number.isFinite(item.lng)) {
      movePin(item.lat, item.lng, !item.streetAddress);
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
    <div className="map-picker" role="dialog" aria-modal="true" aria-label="Pick location on map">
      <div className="map-picker-top">
        <button type="button" className="map-picker-back" onClick={onClose} aria-label="Close">
          ←
        </button>
        <label className="map-picker-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={query}
            placeholder="Search address"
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
        {!mapReady ? <div className="map-picker-loading">Loading map…</div> : null}
        <button
          type="button"
          className="map-picker-locate"
          onClick={useMyLocation}
          aria-label="Use current location"
          disabled={busy}
        >
          <span aria-hidden="true">◎</span>
        </button>
      </div>

      <div className="map-picker-sheet">
        <p className="map-picker-kicker">{busy ? "Updating address…" : "Selected location"}</p>
        <label className="map-picker-field">
          Plot / Flat no
          <input
            type="text"
            maxLength={40}
            placeholder="e.g. GH-2, A-302, Plot 14"
            value={plotNo}
            onChange={(event) => setPlotNo(event.target.value.slice(0, 40))}
          />
        </label>
        <label className="map-picker-field">
          Address
          <textarea
            rows={3}
            maxLength={200}
            value={street}
            onChange={(event) => setStreet(event.target.value.slice(0, 200))}
            placeholder="Street, area, Jaipur"
          />
        </label>
        {error ? <p className="map-picker-error">{error}</p> : null}
        <button type="button" className="map-picker-confirm" onClick={confirm} disabled={busy}>
          Use this location
        </button>
      </div>
    </div>,
    document.body
  );
}
