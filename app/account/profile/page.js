import CustomerAccountGate from "@/components/CustomerAccountGate";

export const metadata = {
  title: "My profile | SKYPC",
  description: "Manage your SKYPC name, address and account details.",
  robots: { index: false, follow: false }
};

export default function AccountProfilePage() {
  return <CustomerAccountGate section="profile" />;
}
