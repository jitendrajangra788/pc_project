import { jsonError } from "@/lib/cms";
import { formatGeoResult } from "@/lib/geo-format";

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

    const url =
      "https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=18&lat=" +
      encodeURIComponent(String(lat)) +
      "&lon=" +
      encodeURIComponent(String(lng));

    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "SKYPC-Website/1.0 (booking; contact=Sales.skypc@gmail.com)"
      },
      next: { revalidate: 0 }
    });

    if (!response.ok) {
      return jsonError("Could not reverse-geocode location.", 502);
    }

    const data = await response.json();
    const formatted = formatGeoResult(data);
    return Response.json({
      ok: true,
      displayName: data.display_name || "",
      address: data.address || null,
      plotNo: formatted.plotNo,
      streetAddress: formatted.streetAddress,
      label: formatted.address,
      pincode: formatted.pincode,
      lat,
      lng
    });
  } catch (error) {
    console.error("geo reverse failed", error);
    return jsonError(error.message || "Location lookup failed", 500);
  }
}
