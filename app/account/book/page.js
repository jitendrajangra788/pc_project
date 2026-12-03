import CustomerAccountGate from "@/components/CustomerAccountGate";

export const metadata = {
  title: "Book a service | SKYPC",
  description: "Choose a SKYPC service and book a doorstep visit in Jaipur.",
  robots: { index: false, follow: false }
};

export default function AccountBookPage() {
  return <CustomerAccountGate section="book" />;
}
