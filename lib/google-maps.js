import { formatFullAddress } from "@/lib/geo-format";

export function getGoogleMapsApiKey() {
  return (
    String(process.env.GOOGLE_MAPS_API_KEY || "").trim() ||
    String(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "").trim()
  );
}

function pickComponent(components, type, short = false) {
  const row = (Array.isArray(components) ? components : []).find((item) =>
    Array.isArray(item.types) && item.types.includes(type)
  );
  if (!row) return "";
  return String((short ? row.short_name : row.long_name) || "").trim();
}

/** Normalize a Google Geocoding / Places result into SKYPC address fields. */
export function formatGoogleGeocodeResult(result, fallbackLat, fallbackLng) {
  const components = result?.address_components || [];
  const plotNo = (
    pickComponent(components, "street_number") ||
    pickComponent(components, "premise") ||
    pickComponent(components, "subpremise")
  ).slice(0, 40);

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
  const streetAddress = (streetParts.join(", ") || result?.formatted_address || "Jaipur").slice(0, 200);
  const lat = Number(result?.geometry?.location?.lat ?? fallbackLat);
  const lng = Number(result?.geometry?.location?.lng ?? fallbackLng);

  return {
    plotNo,
    streetAddress,
    address: formatFullAddress(plotNo, streetAddress),
    pincode,
    label: (result?.formatted_address || streetAddress).slice(0, 200),
    lat: Number.isFinite(lat) ? lat : null,
    lng: Number.isFinite(lng) ? lng : null
  };
}
