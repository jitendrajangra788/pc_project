import { jsonError } from "@/lib/cms";
import { formatGoogleGeocodeResult, getGoogleMapsApiKey } from "@/lib/google-maps";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = String(searchParams.get("q") || "").trim();
    if (q.length < 2) {
      return Response.json({ ok: true, items: [] });
    }

    const key = getGoogleMapsApiKey();
    if (!key) {
      return jsonError("Google Maps API key is not configured.", 503);
    }

    const query = q.toLowerCase().includes("jaipur") ? q : `${q}, Jaipur`;
    const url =
      "https://maps.googleapis.com/maps/api/geocode/json?address=" +
      encodeURIComponent(query) +
      "&components=country:IN" +
      "&bounds=26.7,75.6|27.1,76.1" +
      "&key=" +
      encodeURIComponent(key);

    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: 0 }
    });

    if (!response.ok) {
      return jsonError("Could not search addresses.", 502);
    }

    const data = await response.json();
    if (data.status === "REQUEST_DENIED") {
      return jsonError(data.error_message || "Google Maps request denied.", 502);
    }

    const items = (Array.isArray(data.results) ? data.results : []).slice(0, 6).map((row) => {
      const formatted = formatGoogleGeocodeResult(row);
      return {
        ...formatted,
        label: formatted.label || row.formatted_address || ""
      };
    });

    return Response.json({ ok: true, items });
  } catch (error) {
    console.error("geo search failed", error);
    return jsonError(error.message || "Address search failed", 500);
  }
}
