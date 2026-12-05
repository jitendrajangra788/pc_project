"use client";

import { Suspense } from "react";
import CustomerAccount from "@/components/CustomerAccount";

/**
 * Eager account UI — avoids the "Opening login…" waterfall from a second dynamic chunk.
 * Suspense covers useSearchParams used inside CustomerAccount for production prerender.
 */
export default function CustomerAccountGate({ section = null }) {
  return (
    <Suspense fallback={<main className="account-shell" style={{ minHeight: "40vh" }} />}>
      <CustomerAccount section={section} />
    </Suspense>
  );
}
