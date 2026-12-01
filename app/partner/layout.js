import PartnerLayout from "@/partner-landing/PartnerLayout";
import { partnerMetadata } from "@/partner-landing";

export const metadata = partnerMetadata;

export default function Layout({ children }) {
  return <PartnerLayout>{children}</PartnerLayout>;
}
