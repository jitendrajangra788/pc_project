/* Shared Google Maps pin picker — Book Now + account-style flows */
(function (global) {
  const JAIPUR = { lat: 26.9124, lng: 75.7873 };
  let loadPromise = null;
  let activeRoot = null;

  // Number(null)===0 would fake Atlantic Ocean and skip auto GPS — reject empty.
  function parseCoord(value) {
    if (value == null || value === "") return null;
    const n = typeof value === "number" ? value : Number(value);
    return Number.isFinite(n) ? n : null;
  }

  function stripLeadingPlot(street, plotNo) {
    let area = String(street || "").trim();
    const plot = String(plotNo || "").trim();
    if (!area || !plot) return area.slice(0, 200);
    const escaped = plot.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp("^" + escaped + "\\s*,\\s*", "i");
    let guard = 0;
    while (re.test(area) && guard < 5) {
      area = area.replace(re, "").trim();
      guard += 1;
    }
    return area.slice(0, 200);
  }

  function formatFullAddress(plotNo, street) {
    const plot = String(plotNo || "").trim();
    const area = stripLeadingPlot(street, plot);
    if (plot && area) {
      if (area.toLowerCase().startsWith(plot.toLowerCase())) return area.slice(0, 200);
      return (plot + ", " + area).slice(0, 200);
    }
    return (area || plot || "").slice(0, 200);
  }

  const LOCATE_ICON_SVG =
    '<svg class="map-picker-locate-icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">' +
    '<path fill="currentColor" d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm9 3a9.01 9.01 0 0 0-8-8V1h-2v2a9.01 9.01 0 0 0-8 8H1v2h2a9.01 9.01 0 0 0 8 8v2h2v-2a9.01 9.01 0 0 0 8-8h2v-2h-2zM12 19a7 7 0 1 1 0-14 7 7 0 0 1 0 14z"/>' +
    "</svg>";

  function geoErrorMessage(error) {
    const code = error && error.code;
    if (code === 1) {
      return "Location Allow nahi hua. Browser → Site settings → Location = Allow, phir is icon pe dubara tap karo.";
    }
    if (code === 2) {
      return "Phone ka Location/GPS OFF hai. Settings → Location ON karo, phir icon pe tap karo.";
    }
    if (code === 3) {
      return "Location timeout. Thodi der baad try karo, ya map pe pin drag/tap karo.";
    }
    if (code === 0) {
      return "Is phone/browser pe GPS support nahi hai. Map pe pin set karo.";
    }
    return "Current location nahi mila. Map pe pin set karo.";
  }

  function requestCurrentPosition(options) {
    return new Promise(function (resolve, reject) {
      if (!navigator.geolocation) {
        reject({ code: 0, message: "unsupported" });
        return;
      }
      navigator.geolocation.getCurrentPosition(resolve, reject, options);
    });
  }

  async function locateUserPosition() {
    try {
      return await requestCurrentPosition({
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0
      });
    } catch (firstError) {
      if (firstError && (firstError.code === 1 || firstError.code === 0)) throw firstError;
      return requestCurrentPosition({
        enableHighAccuracy: false,
        timeout: 18000,
        maximumAge: 60000
      });
    }
  }

  async function resolveKey() {
    const hook = String(global.SKYPC_GOOGLE_MAPS_KEY || "").trim();
    if (hook) return hook;
    const response = await fetch("/api/geo/maps-config", {
      headers: { Accept: "application/json" }
    });
    const data = await response.json().catch(function () {
      return {};
    });
    if (!response.ok || !data.key) {
      throw new Error(data.error || "Google Maps key missing.");
    }
    return String(data.key).trim();
  }

  function loadGoogleMaps() {
    if (global.google && global.google.maps) {
      return Promise.resolve(global.google.maps);
    }
    if (loadPromise) return loadPromise;
    loadPromise = resolveKey()
      .then(function (key) {
        return new Promise(function (resolve, reject) {
          const existing = document.querySelector("script[data-skypc-google-maps]");
          if (existing) {
            if (global.google && global.google.maps) {
              resolve(global.google.maps);
              return;
            }
            existing.addEventListener("load", function () {
              resolve(global.google.maps);
            });
            existing.addEventListener("error", function () {
              reject(new Error("Google Maps failed to load."));
            });
            return;
          }
          const script = document.createElement("script");
          script.src =
            "https://maps.googleapis.com/maps/api/js?key=" +
            encodeURIComponent(key) +
            "&libraries=places&v=weekly";
          script.async = true;
          script.defer = true;
          script.dataset.skypcGoogleMaps = "1";
          script.onload = function () {
            if (global.google && global.google.maps) resolve(global.google.maps);
            else reject(new Error("Google Maps loaded without maps namespace."));
          };
          script.onerror = function () {
            loadPromise = null;
            reject(new Error("Google Maps script blocked or invalid API key."));
          };
          document.head.appendChild(script);
        });
      })
      .catch(function (error) {
        loadPromise = null;
        throw error;
      });
    return loadPromise;
  }

  function closeActive() {
    if (!activeRoot) return;
    document.body.classList.remove("has-map-picker");
    document.body.style.overflow = activeRoot._prevOverflow || "";
    try {
      if (typeof activeRoot.close === "function" && activeRoot.open) activeRoot.close();
    } catch (error) {
      /* ignore */
    }
    activeRoot.remove();
    activeRoot = null;
  }

  function openMapPicker(options) {
    const opts = options || {};
    closeActive();

    const seedLat = parseCoord(opts.lat);
    const seedLng = parseCoord(opts.lng);
    const hasSeedPin = seedLat != null && seedLng != null;
    const startLat = hasSeedPin ? seedLat : JAIPUR.lat;
    const startLng = hasSeedPin ? seedLng : JAIPUR.lng;
    let plotNo = String(opts.plotNo || "").slice(0, 40);
    let street = String(opts.streetAddress || opts.address || "").slice(0, 200);
    let pincode = String(opts.pincode || "");
    // Fresh open always allows auto-fill; only typing marks plotEdited.
    let plotEdited = false;
    let coords = { lat: startLat, lng: startLng };
    let busy = false;
    let map = null;
    let marker = null;
    let searchTimer = null;
    const listeners = [];

    // Use <dialog>.showModal() so the picker sits in the browser top-layer
    // above booking <dialog> modals (plain fixed z-index stays hidden behind them).
    const root = document.createElement("dialog");
    root.className = "map-picker map-picker-v2";
    root.setAttribute("aria-label", "Pick location on map");
    root.innerHTML =
      '<div class="map-picker-top">' +
        '<button type="button" class="map-picker-back" data-map-close aria-label="Close">←</button>' +
        '<label class="map-picker-search">' +
          '<span aria-hidden="true">⌕</span>' +
          '<input type="search" data-map-query placeholder="Search area, landmark, colony" autocomplete="off">' +
        "</label>" +
      "</div>" +
      '<ul class="map-picker-hints" data-map-hints hidden></ul>' +
      '<div class="map-picker-stage">' +
        '<div class="map-picker-map" data-map-canvas></div>' +
        '<div class="map-picker-loading" data-map-loading>Loading Google Maps…</div>' +
        '<p class="map-picker-tip" data-map-tip>Drag the pin or tap the map</p>' +
        '<button type="button" class="map-picker-locate" data-map-locate aria-label="Use my current location" title="Use my current location">' +
          LOCATE_ICON_SVG +
        "</button>" +
      "</div>" +
      '<div class="map-picker-sheet">' +
        '<div class="map-picker-sheet-handle" aria-hidden="true"></div>' +
        '<p class="map-picker-kicker" data-map-kicker>Selected location</p>' +
        '<p class="map-picker-full" data-map-full></p>' +
        '<div class="map-picker-fields">' +
          '<label class="map-picker-field">' +
            "Plot / Flat / House no" +
            '<input type="text" maxlength="40" data-map-plot placeholder="e.g. 145, GH-2, A-302">' +
            '<em class="map-picker-field-hint">Auto-filled from pin · edit if needed</em>' +
          "</label>" +
          '<label class="map-picker-field map-picker-field-grow">' +
            "Area address" +
            '<textarea rows="2" maxlength="200" data-map-street placeholder="Street, area, Jaipur"></textarea>' +
          "</label>" +
        "</div>" +
        '<p class="map-picker-error" data-map-error hidden></p>' +
        '<button type="button" class="map-picker-confirm" data-map-confirm>Use this location</button>' +
      "</div>";

    document.body.appendChild(root);
    activeRoot = root;
    root._prevOverflow = document.body.style.overflow;
    document.body.classList.add("has-map-picker");
    document.body.style.overflow = "hidden";
    try {
      if (typeof root.showModal === "function") root.showModal();
      else root.setAttribute("open", "");
    } catch (error) {
      root.setAttribute("open", "");
    }
    // Native dialog cancel (Escape / light dismiss) should clean up the same way.
    root.addEventListener("cancel", function (event) {
      event.preventDefault();
      closeActive();
      if (typeof opts.onClose === "function") opts.onClose();
    });

    const els = {
      canvas: root.querySelector("[data-map-canvas]"),
      loading: root.querySelector("[data-map-loading]"),
      tip: root.querySelector("[data-map-tip]"),
      query: root.querySelector("[data-map-query]"),
      hints: root.querySelector("[data-map-hints]"),
      plot: root.querySelector("[data-map-plot]"),
      street: root.querySelector("[data-map-street]"),
      full: root.querySelector("[data-map-full]"),
      kicker: root.querySelector("[data-map-kicker]"),
      error: root.querySelector("[data-map-error]"),
      confirm: root.querySelector("[data-map-confirm]")
    };

    els.plot.value = plotNo;
    els.street.value = street;
    els.plot.addEventListener("input", function () {
      plotEdited = true;
      plotNo = String(els.plot.value || "").slice(0, 40);
      syncFull();
    });

    function syncFull() {
      const full = formatFullAddress(els.plot.value, els.street.value);
      els.full.textContent = full || "Pin a spot to fill address";
      els.full.classList.toggle("is-empty", !full);
    }

    function setError(message) {
      if (!message) {
        els.error.hidden = true;
        els.error.textContent = "";
        return;
      }
      els.error.hidden = false;
      els.error.textContent = message;
    }

    function setBusy(next) {
      busy = Boolean(next);
      els.kicker.textContent = busy ? "Updating address…" : "Selected location";
      els.confirm.disabled = busy;
      root.querySelector("[data-map-locate]").disabled = busy;
    }

    async function reverseAt(lat, lng, keepPlot) {
      setBusy(true);
      setError("");
      try {
        const response = await fetch(
          "/api/geo/reverse?lat=" +
            encodeURIComponent(String(lat)) +
            "&lng=" +
            encodeURIComponent(String(lng)),
          { headers: { Accept: "application/json" } }
        );
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not read address.");
        street = data.streetAddress || data.label || "";
        pincode = data.pincode || "";
        els.street.value = street;
        // Pin/search refreshes plot unless user typed in the field this session.
        if (!keepPlot || !plotEdited) {
          plotEdited = false;
          plotNo = String(data.plotNo || "").slice(0, 40);
          els.plot.value = plotNo;
        }
        coords = { lat: lat, lng: lng };
        syncFull();
      } catch (error) {
        setError(error.message || "Could not read address.");
      } finally {
        setBusy(false);
      }
    }

    function movePin(lat, lng, reverse, keepPlot) {
      coords = { lat: lat, lng: lng };
      if (marker) marker.setPosition({ lat: lat, lng: lng });
      if (map) {
        map.panTo({ lat: lat, lng: lng });
        map.setZoom(Math.max(map.getZoom() || 16, 17));
      }
      if (reverse) reverseAt(lat, lng, keepPlot);
    }

    const RECENT_KEY = "skypc-recent-locations";

    function readRecentLocations() {
      try {
        const raw = localStorage.getItem(RECENT_KEY);
        const list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list.filter(function (row) { return row && row.label; }) : [];
      } catch (error) {
        return [];
      }
    }

    function saveRecentLocation(entry) {
      const label = String(entry && (entry.address || entry.label || entry.streetAddress) || "").trim();
      if (!label || /^jaipur$/i.test(label)) return;
      try {
        const nextItem = {
          label: label,
          streetAddress: String((entry && entry.streetAddress) || label).trim(),
          plotNo: String((entry && entry.plotNo) || "").trim(),
          pincode: String((entry && entry.pincode) || "").trim(),
          lat: Number.isFinite(Number(entry && entry.lat)) ? Number(entry.lat) : null,
          lng: Number.isFinite(Number(entry && entry.lng)) ? Number(entry.lng) : null
        };
        const key = label.toLowerCase().replace(/\s+/g, " ");
        const prev = readRecentLocations().filter(function (row) {
          return String(row.label || "").toLowerCase().replace(/\s+/g, " ") !== key;
        });
        prev.unshift(nextItem);
        localStorage.setItem(RECENT_KEY, JSON.stringify(prev.slice(0, 5)));
      } catch (error) {
        /* ignore */
      }
    }

    function renderHints(items, options) {
      const list = Array.isArray(items) ? items : [];
      const isRecent = Boolean(options && options.recent);
      if (!list.length) {
        els.hints.hidden = true;
        els.hints.innerHTML = "";
        els.hints._items = [];
        return;
      }
      els.hints.hidden = false;
      const head = isRecent
        ? '<li class="map-picker-hints-head">Recent locations</li>'
        : "";
      const clockSvg =
        '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8zm.5-13H11v6l5.2 3.1.8-1.2-4.5-2.7z"/></svg>';
      els.hints.innerHTML =
        head +
        list
          .map(function (item, index) {
            const safe = String(item.label || "")
              .replace(/&/g, "&amp;")
              .replace(/</g, "&lt;");
            return (
              '<li><button type="button" class="' +
              (isRecent ? "map-picker-hint-recent" : "") +
              '" data-hint-index="' +
              index +
              '">' +
              (isRecent ? '<span class="map-picker-hint-ico">' + clockSvg + "</span>" : "") +
              "<span>" + safe + "</span>" +
              "</button></li>"
            );
          })
          .join("");
      els.hints._items = list;
    }

    function showRecentHintsIfEmpty() {
      if (String(els.query.value || "").trim().length >= 2) return;
      renderHints(readRecentLocations(), { recent: true });
    }

    els.plot.addEventListener("input", function () {
      plotNo = els.plot.value.slice(0, 40);
      syncFull();
    });
    els.street.addEventListener("input", function () {
      street = els.street.value.slice(0, 200);
      syncFull();
    });
    els.query.addEventListener("focus", showRecentHintsIfEmpty);
    els.query.addEventListener("click", showRecentHintsIfEmpty);
    els.query.addEventListener("input", function () {
      const value = els.query.value;
      clearTimeout(searchTimer);
      if (String(value || "").trim().length < 2) {
        showRecentHintsIfEmpty();
        return;
      }
      searchTimer = setTimeout(async function () {
        try {
          const response = await fetch(
            "/api/geo/search?q=" + encodeURIComponent(String(value).trim()),
            { headers: { Accept: "application/json" } }
          );
          const data = await response.json();
          renderHints(data.items || []);
        } catch (error) {
          renderHints([]);
        }
      }, 280);
    });
    els.hints.addEventListener("click", function (event) {
      const btn = event.target.closest("[data-hint-index]");
      if (!btn) return;
      const item = (els.hints._items || [])[Number(btn.getAttribute("data-hint-index"))];
      if (!item) return;
      renderHints([]);
      els.query.value = item.label || "";
      plotEdited = false;
      plotNo = String(item.plotNo || "").slice(0, 40);
      els.plot.value = plotNo;
      street = String(item.streetAddress || item.label || "").slice(0, 200);
      els.street.value = street;
      pincode = String(item.pincode || "");
      syncFull();
      if (Number.isFinite(item.lat) && Number.isFinite(item.lng)) {
        // Always reverse at new coords so Selected location updates on 2nd pick.
        movePin(item.lat, item.lng, true, false);
      }
    });

    root.addEventListener("click", function (event) {
      if (event.target.closest("[data-map-close]")) {
        closeActive();
        if (typeof opts.onClose === "function") opts.onClose();
        return;
      }
      if (event.target.closest("[data-map-locate]")) {
        const locateBtn = root.querySelector("[data-map-locate]");
        if (!navigator.geolocation) {
          setError(geoErrorMessage({ code: 0 }));
          return;
        }
        setError("");
        setBusy(true);
        if (locateBtn) locateBtn.classList.add("is-locating");
        locateUserPosition()
          .then(function (position) {
            if (activeRoot !== root) return;
            movePin(position.coords.latitude, position.coords.longitude, true, false);
          })
          .catch(function (error) {
            if (activeRoot !== root) return;
            setBusy(false);
            setError(geoErrorMessage(error));
          })
          .finally(function () {
            if (locateBtn) locateBtn.classList.remove("is-locating");
          });
        return;
      }
      if (event.target.closest("[data-map-confirm]")) {
        const full = formatFullAddress(els.plot.value, els.street.value);
        if (full.trim().length < 5) {
          setError("Pick a location on the map, or type the address.");
          return;
        }
        const result = {
          plotNo: String(els.plot.value || "").trim(),
          streetAddress: String(els.street.value || "").trim(),
          address: full.trim(),
          pincode: pincode || "",
          lat: coords.lat,
          lng: coords.lng
        };
        saveRecentLocation(result);
        closeActive();
        if (typeof opts.onConfirm === "function") opts.onConfirm(result);
      }
      if (!event.target.closest(".map-picker-top") && !event.target.closest("[data-map-hints]")) {
        renderHints([]);
      }
    });

    function onKey(event) {
      if (event.key === "Escape") {
        closeActive();
        if (typeof opts.onClose === "function") opts.onClose();
      }
    }
    document.addEventListener("keydown", onKey);
    const prevRemove = root.remove.bind(root);
    root.remove = function () {
      document.removeEventListener("keydown", onKey);
      listeners.forEach(function (listener) {
        try {
          if (global.google && global.google.maps && global.google.maps.event) {
            global.google.maps.event.removeListener(listener);
          }
        } catch (error) {
          /* ignore */
        }
      });
      if (marker) marker.setMap(null);
      marker = null;
      map = null;
      prevRemove();
    };

    syncFull();

    loadGoogleMaps()
      .then(function (maps) {
        if (activeRoot !== root) return;
        map = new maps.Map(els.canvas, {
          center: { lat: startLat, lng: startLng },
          zoom: 16,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          // Keep Google zoom away from our locate button (bottom-right).
          zoomControl: true,
          zoomControlOptions: { position: maps.ControlPosition.RIGHT_TOP },
          clickableIcons: false,
          gestureHandling: "greedy"
        });
        marker = new maps.Marker({
          map: map,
          position: { lat: startLat, lng: startLng },
          draggable: true,
          title: "Your location"
        });
        els.loading.hidden = true;
        listeners.push(
          map.addListener("click", function (event) {
            if (!event.latLng) return;
            plotEdited = false;
            movePin(event.latLng.lat(), event.latLng.lng(), true, false);
          })
        );
        listeners.push(
          marker.addListener("dragend", function () {
            const pos = marker.getPosition();
            if (!pos) return;
            plotEdited = false;
            movePin(pos.lat(), pos.lng(), true, false);
          })
        );
        maps.event.addListenerOnce(map, "idle", function () {
          maps.event.trigger(map, "resize");
          map.setCenter(marker.getPosition());
        });

        if (hasSeedPin) {
          // Re-open with previous pin still refreshes fields for a clean 2nd edit.
          reverseAt(startLat, startLng, false);
          return;
        }
        if (!navigator.geolocation) {
          reverseAt(startLat, startLng, false);
          return;
        }
        locateUserPosition()
          .then(function (position) {
            if (activeRoot !== root) return;
            movePin(position.coords.latitude, position.coords.longitude, true, false);
          })
          .catch(function () {
            if (activeRoot !== root) return;
            reverseAt(startLat, startLng, false);
          });
      })
      .catch(function (error) {
        els.loading.textContent = error.message || "Could not load Google Maps.";
        setError(error.message || "Could not load Google Maps.");
      });

    return { close: closeActive };
  }

  global.SkypcMapPicker = {
    open: openMapPicker,
    close: closeActive,
    formatFullAddress: formatFullAddress,
    stripLeadingPlot: stripLeadingPlot
  };
})(typeof window !== "undefined" ? window : globalThis);
