import { Suspense } from "react";
import CustomerAccount from "@/components/CustomerAccount";

export const metadata = {
  title: "My account | SKYPC",
  description: "Sign up or login with phone and password. See your SKYPC bookings in Jaipur.",
  robots: { index: false, follow: false }
};

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <main className="account-page">
          <div className="account-shell">
            <p className="account-muted">Loading your account…</p>
          </div>
        </main>
      }
    >
      <CustomerAccount />
    </Suspense>
  );
}
