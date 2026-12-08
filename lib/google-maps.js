import { formatFullAddress } from "@/lib/geo-format";

export function getGoogleMapsApiKey() {
  return (
    String(process.env.GOOGLE_MAPS_API_KEY || "").trim() ||
    String(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "").trim()
  );
}

function pickComponent(components, type, short = false) {
  const row = (Array.isArray(components) ? components : []).find(
    (item) => Array.isArray(item.types) && item.types.includes(type)
  );
  if (!row) return "";
  return String((short ? row.short_name : row.long_name) || "").trim();
}

/** Pull house / plot / flat no from Indian-style formatted addresses. */
export function extractPlotFromLabel(label) {
  const text = String(label || "").replace(/\s+/g, " ").trim();
  if (!text) return "";
  const patterns = [
    /(?:plot|plt|house|h\.?\s*no\.?|flat|apartment|apt|ghar|shop|office)\s*(?:no\.?|#|number)?\s*([a-z0-9][a-z0-9\-\/]*)/i,
    /^#?\s*([0-9]+[a-z]?)\s*,/i,
    /^([0-9]+[a-z]?)\s*[-–]\s*/i
  ];
  for (const re of patterns) {
    const match = text.match(re);
    if (match && match[1]) return String(match[1]).slice(0, 40);
  }
  return "";
}

function scoreGeocodeResult(result, index) {
  const components = result?.address_components || [];
  const types = Array.isArray(result?.types) ? result.types : [];
  const locationType = String(result?.geometry?.location_type || "");
  const hasNumber = Boolean(
    pickComponent(components, "street_number") ||
      pickComponent(components, "premise") ||
      pickComponent(components, "subpremise") ||
      extractPlotFromLabel(result?.formatted_address)
  );
  let score = Math.max(0, 80 - index * 8);
  if (locationType === "ROOFTOP") score += 55;
  else if (locationType === "RANGE_INTERPOLATED") score += 25;
  else if (locationType === "GEOMETRIC_CENTER") score += 5;
  else if (locationType === "APPROXIMATE") score -= 15;
  if (types.includes("street_address") || types.includes("premise")) score += 35;
  if (types.includes("subpremise")) score += 20;
  if (types.includes("establishment") || types.includes("point_of_interest")) score += 5;
  if (types.includes("route") || types.includes("plus_code")) score -= 25;
  if (hasNumber) score += 45;
  return score;
}

/** Prefer a rooftop / street-address hit with a house number over a vague area result. */
export function pickBestGeocodeResult(results) {
  const list = Array.isArray(results) ? results.filter(Boolean) : [];
  if (!list.length) return null;
  return list
    .map((result, index) => ({ result, score: scoreGeocodeResult(result, index) }))
    .sort((a, b) => b.score - a.score)[0].result;
}

function isConfidentPlot(result, plotNo) {
  if (!plotNo) return false;
  const locationType = String(result?.geometry?.location_type || "");
  const types = Array.isArray(result?.types) ? result.types : [];
  if (locationType === "APPROXIMATE") return false;
  if (types.includes("route") || types.includes("plus_code")) return false;
  return (
    locationType === "ROOFTOP" ||
    locationType === "RANGE_INTERPOLATED" ||
    types.includes("street_address") ||
    types.includes("premise") ||
    types.includes("subpremise")
  );
}

/** Normalize a Google Geocoding / Places result into SKYPC address fields. */
export function formatGoogleGeocodeResult(result, fallbackLat, fallbackLng) {
  const components = result?.address_components || [];
  const formattedAddress = String(result?.formatted_address || "").trim();
  const fromComponents = (
    pickComponent(components, "street_number") ||
    pickComponent(components, "premise") ||
    pickComponent(components, "subpremise")
  ).slice(0, 40);
  const fromLabel = extractPlotFromLabel(formattedAddress);
  // Prefer Google component when confident; otherwise Indian formatted label (e.g. "145, ...").
  let plotNo = fromComponents || fromLabel;
  if (fromLabel && fromComponents && fromLabel.toLowerCase() !== fromComponents.toLowerCase()) {
    // Formatted address often starts with the actual house/plot for India pins.
    if (/^\s*#?\s*[0-9]+/i.test(formattedAddress)) plotNo = fromLabel;
  }
  if (!isConfidentPlot(result, plotNo)) {
    // Don't invent a wrong nearby number — user can type Plot / Flat no.
    plotNo = fromLabel && /^\s*#?\s*[0-9]+/i.test(formattedAddress) ? fromLabel : "";
  }

  const road =
    pickComponent(components, "route") ||
    pickComponent(components, "neighborhood") ||
    pickComponent(components, "sublocality_level_2");
  const area =
    pickComponent(components, "sublocality_level_1") ||
    pickComponent(components, "sublocality") ||
    pickComponent(components, "neighborhood");
  const city =
    pickComponent(components, "locality") ||
    pickComponent(components, "administrative_area_level_2") ||
    "Jaipur";
  const state = pickComponent(components, "administrative_area_level_1");
  const pincode = pickComponent(components, "postal_code").replace(/\D/g, "").slice(0, 6);

  // Area/colony first so the header short label shows locality, not a plot no.
  const streetParts = [area, road, city, state, pincode].filter(Boolean);
  const streetAddress = (streetParts.join(", ") || formattedAddress || "Jaipur").slice(0, 200);
  const lat = Number(result?.geometry?.location?.lat ?? fallbackLat);
  const lng = Number(result?.geometry?.location?.lng ?? fallbackLng);

  return {
    plotNo: String(plotNo || "").slice(0, 40),
    streetAddress,
    address: formatFullAddress(plotNo, streetAddress),
    pincode,
    label: (formattedAddress || streetAddress).slice(0, 200),
    lat: Number.isFinite(lat) ? lat : null,
    lng: Number.isFinite(lng) ? lng : null,
    plotConfidence: isConfidentPlot(result, plotNo) ? "high" : plotNo ? "medium" : "none"
  };
}
