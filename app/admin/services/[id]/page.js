import { redirect } from "next/navigation";

export default async function AdminEditServiceRedirect({ params }) {
  const { id } = await params;
  redirect(`/admin/services?edit=${encodeURIComponent(id)}`);
}
