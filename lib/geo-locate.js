/** Shared phone GPS helpers for map pickers. */

/** Parse a lat/lng — rejects null/"" so Number(null)===0 does not fake a pin. */
export function parseCoord(value) {
  if (value == null || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

export function geoErrorMessage(error) {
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

export function requestCurrentPosition(options) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject({ code: 0, message: "unsupported" });
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}

/** Fresh GPS first, then low-accuracy fallback (helps when phone GPS is slow). */
export async function locateUserPosition() {
  try {
    return await requestCurrentPosition({
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 0
    });
  } catch (firstError) {
    if (firstError && firstError.code === 1) throw firstError;
    if (firstError && firstError.code === 0) throw firstError;
    return requestCurrentPosition({
      enableHighAccuracy: false,
      timeout: 18000,
      maximumAge: 60000
    });
  }
}

export const LOCATE_ICON_SVG =
  '<svg class="map-picker-locate-icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">' +
  '<path fill="currentColor" d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm9 3a9.01 9.01 0 0 0-8-8V1h-2v2a9.01 9.01 0 0 0-8 8H1v2h2a9.01 9.01 0 0 0 8 8v2h2v-2a9.01 9.01 0 0 0 8-8h2v-2h-2zM12 19a7 7 0 1 1 0-14 7 7 0 0 1 0 14z"/>' +
  "</svg>";
