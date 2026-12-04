export function extractPlotNo(address) {
  const a = address || {};
  return String(
    a.house_number ||
      a.building ||
      a.amenity ||
      ""
  )
    .trim()
    .slice(0, 40);
}

export function formatStreetAddress(address, displayName) {
  const a = address || {};
  const parts = [
    a.road || a.pedestrian || a.path,
    a.neighbourhood || a.suburb || a.residential || a.quarter,
    a.city_district || a.county,
    a.city || a.town || a.state_district || "Jaipur",
    a.state,
    a.postcode ? String(a.postcode) : ""
  ].filter(Boolean);
  const label = parts.join(", ");
  if (label) return label.slice(0, 200);
  const display = String(displayName || "")
    .split(",")
    .slice(0, 5)
    .join(",")
    .trim();
  return display.slice(0, 200) || "Jaipur";
}

export function formatFullAddress(plotNo, streetAddress) {
  const plot = String(plotNo || "").trim();
  const street = String(streetAddress || "").trim();
  if (plot && street) {
    if (street.toLowerCase().startsWith(plot.toLowerCase())) return street.slice(0, 200);
    return `${plot}, ${street}`.slice(0, 200);
  }
  return (street || plot || "").slice(0, 200);
}

export function formatGeoResult(data) {
  const address = data?.address || null;
  const displayName = data?.display_name || data?.displayName || "";
  const plotNo = extractPlotNo(address);
  const streetAddress = formatStreetAddress(address, displayName);
  return {
    plotNo,
    streetAddress,
    address: formatFullAddress(plotNo, streetAddress),
    pincode: String(address?.postcode || "").replace(/\D/g, "").slice(0, 6),
    lat: Number(data?.lat),
    lng: Number(data?.lon ?? data?.lng)
  };
}
