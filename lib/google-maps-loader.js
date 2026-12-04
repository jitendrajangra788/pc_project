const JAIPUR = { lat: 26.9124, lng: 75.7873 };

let loadPromise = null;

export function getPublicGoogleMapsKey() {
  return String(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "").trim();
}

async function resolveMapsKey() {
  const fromEnv = getPublicGoogleMapsKey();
  if (fromEnv) return fromEnv;

  const response = await fetch("/api/geo/maps-config", {
    headers: { Accept: "application/json" }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.key) {
    throw new Error(data.error || "Google Maps key missing on server.");
  }
  return String(data.key).trim();
}

export function loadGoogleMaps() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Maps only loads in the browser."));
  }
  if (window.google?.maps) return Promise.resolve(window.google.maps);

  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    const key = await resolveMapsKey();
    if (!key) {
      loadPromise = null;
      throw new Error("Google Maps key missing. Set GOOGLE_MAPS_API_KEY.");
    }

    await new Promise((resolve, reject) => {
      const existing = document.querySelector("script[data-skypc-google-maps]");
      if (existing) {
        if (window.google?.maps) {
          resolve();
          return;
        }
        existing.addEventListener("load", () => resolve());
        existing.addEventListener("error", () =>
          reject(new Error("Google Maps failed to load."))
        );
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
      script.onload = () => resolve();
      script.onerror = () => {
        loadPromise = null;
        reject(new Error("Google Maps script blocked or invalid API key."));
      };
      document.head.appendChild(script);
    });

    if (!window.google?.maps) {
      loadPromise = null;
      throw new Error("Google Maps loaded without maps namespace.");
    }
    return window.google.maps;
  })().catch((error) => {
    loadPromise = null;
    throw error;
  });

  return loadPromise;
}

export { JAIPUR };
