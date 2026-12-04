import { jsonError } from "@/lib/cms";
import { formatGeoResult } from "@/lib/geo-format";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = String(searchParams.get("q") || "").trim();
    if (q.length < 2) {
      return Response.json({ ok: true, items: [] });
    }

    const url =
      "https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&countrycodes=in&viewbox=75.6,26.7,76.1,27.1&bounded=0&q=" +
      encodeURIComponent(q.includes("Jaipur") ? q : `${q}, Jaipur`);

    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "SKYPC-Website/1.0 (booking; contact=Sales.skypc@gmail.com)"
      },
      next: { revalidate: 0 }
    });

    if (!response.ok) {
      return jsonError("Could not search addresses.", 502);
    }

    const rows = await response.json();
    const items = (Array.isArray(rows) ? rows : []).map((row) => {
      const formatted = formatGeoResult(row);
      return {
        ...formatted,
        lat: Number(row.lat),
        lng: Number(row.lon),
        label: formatted.address || row.display_name || ""
      };
    });

    return Response.json({ ok: true, items });
  } catch (error) {
    console.error("geo search failed", error);
    return jsonError(error.message || "Address search failed", 500);
  }
}
