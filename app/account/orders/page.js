import CustomerAccountGate from "@/components/CustomerAccountGate";

export const metadata = {
  title: "My orders | SKYPC",
  description: "Check open and completed SKYPC bookings in Jaipur.",
  robots: { index: false, follow: false }
};

export default function AccountOrdersPage() {
  return <CustomerAccountGate section="orders" />;
}
