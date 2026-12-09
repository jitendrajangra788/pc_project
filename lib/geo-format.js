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

/** True if a token looks like a house / flat / plot number. */
export function looksLikePlotToken(value) {
  const token = String(value || "").trim();
  if (!token || token.length > 40) return false;
  if (/^(?:plot|flat|house|shop|office|gh)\b/i.test(token)) return true;
  if (/^(?:plot\s*)?#?\d/i.test(token)) return true;
  if (/^[A-Za-z]{1,4}-?\d+[A-Za-z]?$/i.test(token)) return true;
  if (/^\d+[A-Za-z]?(?:\s*[-/]\s*[A-Za-z0-9]+)?$/i.test(token)) return true;
  return false;
}

/** Split a saved "301, Street, City" string back into plot + street. */
export function splitStoredAddress(fullAddress) {
  const raw = String(fullAddress || "").trim();
  if (!raw) return { plotNo: "", streetAddress: "" };
  const comma = raw.indexOf(",");
  if (comma > 0 && comma <= 40) {
    const head = raw.slice(0, comma).trim();
    const rest = raw.slice(comma + 1).trim();
    if (looksLikePlotToken(head) && rest) {
      return {
        plotNo: head.slice(0, 40),
        streetAddress: rest.slice(0, 200)
      };
    }
  }
  return { plotNo: "", streetAddress: raw.slice(0, 200) };
}

/** Remove a leading plot (and repeats) from a street string before re-joining. */
export function stripLeadingPlot(streetAddress, plotNo) {
  let street = String(streetAddress || "").trim();
  const plot = String(plotNo || "").trim();
  if (!street) return "";
  if (plot) {
    const escaped = plot.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp("^" + escaped + "\\s*,\\s*", "i");
    let guard = 0;
    while (re.test(street) && guard < 5) {
      street = street.replace(re, "").trim();
      guard += 1;
    }
  }
  // Drop a leftover house-number prefix when street still starts with one.
  const comma = street.indexOf(",");
  if (comma > 0 && comma <= 40) {
    const head = street.slice(0, comma).trim();
    const rest = street.slice(comma + 1).trim();
    if (looksLikePlotToken(head) && rest && (!plot || head.toLowerCase() !== plot.toLowerCase())) {
      // Keep as-is if it's a different meaningful prefix; only strip exact plot matches above.
    }
  }
  return street.slice(0, 200);
}

export function formatFullAddress(plotNo, streetAddress) {
  const plot = String(plotNo || "").trim();
  const street = stripLeadingPlot(streetAddress, plot);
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
