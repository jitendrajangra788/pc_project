/** Offer discount in percent (0 = no offer), capped at 90. */
export function normalizeDiscount(value) {
  const n = Number(String(value == null ? "" : value).replace(/[^\d.]/g, ""));
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(90, Math.round(n * 100) / 100);
}

function formatRupee(amount) {
  return "₹" + Math.max(0, Math.round(amount)).toLocaleString("en-IN");
}

/**
 * "₹1,999" + 10 → { mrp: "₹1,999", offer: "₹1,799", save: "₹200" }.
 * Returns null when there is no discount or the price is not a single amount.
 */
export function computeOfferPrice(price, discount) {
  const pct = normalizeDiscount(discount);
  const amounts = String(price || "").match(/\d[\d,]*/g) || [];
  if (!pct || amounts.length !== 1) return null;
  const base = Number(amounts[0].replace(/,/g, ""));
  if (!base) return null;
  const offer = Math.round((base * (100 - pct)) / 100);
  return {
    discount: pct,
    mrp: formatRupee(base),
    offer: formatRupee(offer),
    save: formatRupee(base - offer)
  };
}
