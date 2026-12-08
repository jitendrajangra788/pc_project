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

function toRad(value) {
  return (Number(value) * Math.PI) / 180;
}

function distanceMeters(lat1, lng1, lat2, lng2) {
  if (![lat1, lng1, lat2, lng2].every(Number.isFinite)) return Number.POSITIVE_INFINITY;
  const earth = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * earth * Math.asin(Math.min(1, Math.sqrt(a)));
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

function plotFromResult(result) {
  const components = result?.address_components || [];
  const formattedAddress = String(result?.formatted_address || "").trim();
  const fromComponents = (
    pickComponent(components, "street_number") ||
    pickComponent(components, "premise") ||
    pickComponent(components, "subpremise")
  ).slice(0, 40);
  const fromLabel = extractPlotFromLabel(formattedAddress);
  // For India, formatted address often starts with the real house/plot no.
  if (fromLabel && /^\s*#?\s*[0-9a-z]/i.test(formattedAddress)) {
    return fromLabel;
  }
  return (fromComponents || fromLabel || "").slice(0, 40);
}

function scoreGeocodeResult(result, index, pinLat, pinLng) {
  const components = result?.address_components || [];
  const types = Array.isArray(result?.types) ? result.types : [];
  const locationType = String(result?.geometry?.location_type || "");
  const plotNo = plotFromResult(result);
  const resultLat = Number(result?.geometry?.location?.lat);
  const resultLng = Number(result?.geometry?.location?.lng);
  const meters = distanceMeters(pinLat, pinLng, resultLat, resultLng);

  let score = Math.max(0, 70 - index * 6);
  if (Number.isFinite(meters)) {
    if (meters <= 25) score += 60;
    else if (meters <= 60) score += 40;
    else if (meters <= 120) score += 20;
    else if (meters <= 250) score += 5;
    else score -= Math.min(40, Math.round(meters / 20));
  }
  if (locationType === "ROOFTOP") score += 50;
  else if (locationType === "RANGE_INTERPOLATED") score += 22;
  else if (locationType === "GEOMETRIC_CENTER") score += 4;
  else if (locationType === "APPROXIMATE") score -= 12;
  if (types.includes("street_address") || types.includes("premise")) score += 30;
  if (types.includes("subpremise")) score += 18;
  if (types.includes("establishment") || types.includes("point_of_interest")) score += 8;
  if (types.includes("route") || types.includes("plus_code")) score -= 28;
  if (plotNo) score += 50;
  if (pickComponent(components, "street_number")) score += 10;
  return score;
}

/** Prefer nearest rooftop / street-address hit that carries a house or plot no. */
export function pickBestGeocodeResult(results, pinLat, pinLng) {
  const list = Array.isArray(results) ? results.filter(Boolean) : [];
  if (!list.length) return null;
  const ranked = list
    .map((result, index) => ({
      result,
      score: scoreGeocodeResult(result, index, pinLat, pinLng),
      plotNo: plotFromResult(result)
    }))
    .sort((a, b) => b.score - a.score);

  const withPlot = ranked.find((row) => row.plotNo);
  return (withPlot || ranked[0]).result;
}

/** Normalize a Google Geocoding / Places result into SKYPC address fields. */
export function formatGoogleGeocodeResult(result, fallbackLat, fallbackLng) {
  const components = result?.address_components || [];
  const formattedAddress = String(result?.formatted_address || "").trim();
  const plotNo = plotFromResult(result);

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
    lng: Number.isFinite(lng) ? lng : null
  };
}
