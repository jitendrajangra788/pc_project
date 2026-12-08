import { jsonError } from "@/lib/cms";
import {
  formatGoogleGeocodeResult,
  getGoogleMapsApiKey,
  pickBestGeocodeResult
} from "@/lib/google-maps";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const lat = Number(searchParams.get("lat"));
    const lng = Number(searchParams.get("lng"));
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return jsonError("Invalid coordinates.", 400);
    }
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return jsonError("Coordinates out of range.", 400);
    }

    const key = getGoogleMapsApiKey();
    if (!key) {
      return jsonError("Google Maps API key is not configured.", 503);
    }

    const base =
      "https://maps.googleapis.com/maps/api/geocode/json?latlng=" +
      encodeURIComponent(`${lat},${lng}`) +
      "&language=en&region=in&key=" +
      encodeURIComponent(key);

    async function fetchGeocode(extra) {
      const response = await fetch(base + (extra || ""), {
        headers: { Accept: "application/json" },
        next: { revalidate: 0 }
      });
      if (!response.ok) return null;
      const data = await response.json();
      if (data.status === "REQUEST_DENIED") {
        const err = new Error(data.error_message || "Google Maps request denied.");
        err.code = "REQUEST_DENIED";
        throw err;
      }
      if (data.status === "ZERO_RESULTS" || !Array.isArray(data.results)) return [];
      return data.results;
    }

    let results = [];
    try {
      const [allResults, preciseResults] = await Promise.all([
        fetchGeocode(""),
        fetchGeocode("&result_type=street_address|premise|subpremise")
      ]);
      const merged = [];
      const seen = new Set();
      for (const row of [...(preciseResults || []), ...(allResults || [])]) {
        const keyId = String(row?.place_id || row?.formatted_address || "");
        if (!keyId || seen.has(keyId)) continue;
        seen.add(keyId);
        merged.push(row);
      }
      results = merged;
    } catch (error) {
      if (error?.code === "REQUEST_DENIED") {
        return jsonError(error.message || "Google Maps request denied.", 502);
      }
      throw error;
    }

    if (!results.length) {
      return Response.json({
        ok: true,
        plotNo: "",
        streetAddress: "Jaipur",
        label: "Jaipur",
        pincode: "",
        lat,
        lng
      });
    }

    const best = pickBestGeocodeResult(results, lat, lng) || results[0];
    const formatted = formatGoogleGeocodeResult(best, lat, lng);
    return Response.json({
      ok: true,
      displayName: best.formatted_address || "",
      plotNo: formatted.plotNo,
      streetAddress: formatted.streetAddress,
      label: formatted.label,
      pincode: formatted.pincode,
      lat: formatted.lat ?? lat,
      lng: formatted.lng ?? lng
    });
  } catch (error) {
    console.error("geo reverse failed", error);
    return jsonError(error.message || "Location lookup failed", 500);
  }
}
