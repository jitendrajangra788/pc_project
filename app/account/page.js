import CustomerAccountGate from "@/components/CustomerAccountGate";

export const metadata = {
  title: "My account | SKYPC",
  description: "Sign up or login with phone and password. See your SKYPC bookings in Jaipur.",
  robots: { index: false, follow: false }
};

export default function AccountPage() {
  return <CustomerAccountGate />;
}
