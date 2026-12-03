import { auth } from "@/lib/auth";
import AdminSession from "@/components/AdminSession";

export default async function AdminLayout({ children }) {
  const session = await auth();
  return <AdminSession session={session}>{children}</AdminSession>;
}
