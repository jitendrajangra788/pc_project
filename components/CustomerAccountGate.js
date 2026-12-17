"use client";

import { Suspense } from "react";
import CustomerAccount from "@/components/CustomerAccount";
import AccountLoading from "@/components/AccountLoading";
/* Site CSS: /css/styles.css via app/layout.js */

/**
 * Eager account UI — avoids the "Opening login…" waterfall from a second dynamic chunk.
 * Suspense covers useSearchParams used inside CustomerAccount for production prerender.
 * Fallback must match CustomerAccount's first paint (AccountLoading) to avoid hydration mismatch.
 */
export default function CustomerAccountGate({ section = null }) {
  return (
    <Suspense fallback={<AccountLoading label="Opening…" />}>
      <CustomerAccount section={section} />
    </Suspense>
  );
}
