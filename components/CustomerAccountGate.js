"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import AccountLoading from "@/components/AccountLoading";

const loadCustomerAccount = () => import("@/components/CustomerAccount");

const CustomerAccount = dynamic(loadCustomerAccount, {
  ssr: false,
  loading: () => <AccountLoading label="Opening login…" />
});

export default function CustomerAccountGate({ section = null }) {
  useEffect(() => {
    // Warm the account chunk so Orders / Book / Profile switch feels instant.
    loadCustomerAccount();
  }, []);

  return <CustomerAccount section={section} />;
}
