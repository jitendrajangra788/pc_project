"use client";

import { computeOfferPrice } from "@/lib/offer-price";

export default function CmsOfferField({ price, discount, onChange }) {
  const offer = computeOfferPrice(price, discount);
  const hasMultipleAmounts = (String(price || "").match(/\d[\d,]*/g) || []).length > 1;
  return (
    <div className="cms-split-3">
      <label className="cms-field">
        Offer discount (%)
        <input
          type="number"
          min="0"
          max="90"
          step="1"
          inputMode="numeric"
          value={discount ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="10"
        />
      </label>
      <div className="cms-field" style={{ gridColumn: "span 2" }}>
        <span>Offer price (auto)</span>
        {offer ? (
          <p style={{ margin: "8px 0 0", fontWeight: 700 }}>
            {offer.offer}{" "}
            <s className="cms-muted" style={{ fontWeight: 500 }}>{offer.mrp}</s>{" "}
            <span style={{ color: "#12804a" }}>
              {offer.discount}% OFF · customer saves {offer.save}
            </span>
          </p>
        ) : (
          <p className="cms-muted" style={{ margin: "8px 0 0", fontSize: 13 }}>
            {hasMultipleAmounts && Number(discount) > 0
              ? "Discount ke liye price me ek hi amount rakhein (jaise ₹1,999)."
              : "Discount 0 / khali = koi offer nahi, normal price dikhega."}
          </p>
        )}
      </div>
    </div>
  );
}
