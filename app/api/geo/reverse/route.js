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

    const url =
      "https://maps.googleapis.com/maps/api/geocode/json?latlng=" +
      encodeURIComponent(`${lat},${lng}`) +
      "&key=" +
      encodeURIComponent(key);

    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: 0 }
    });

    if (!response.ok) {
      return jsonError("Could not reverse-geocode location.", 502);
    }

    const data = await response.json();
    if (data.status === "REQUEST_DENIED") {
      return jsonError(data.error_message || "Google Maps request denied.", 502);
    }
    if (data.status === "ZERO_RESULTS" || !Array.isArray(data.results) || !data.results.length) {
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

    const best = pickBestGeocodeResult(data.results) || data.results[0];
    const formatted = formatGoogleGeocodeResult(best, lat, lng);
    return Response.json({
      ok: true,
      displayName: best.formatted_address || "",
      plotNo: formatted.plotNo,
      streetAddress: formatted.streetAddress,
      label: formatted.label,
      pincode: formatted.pincode,
      plotConfidence: formatted.plotConfidence || "none",
      lat: formatted.lat ?? lat,
      lng: formatted.lng ?? lng
    });
  } catch (error) {
    console.error("geo reverse failed", error);
    return jsonError(error.message || "Location lookup failed", 500);
  }
}
