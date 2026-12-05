import { redirect } from "next/navigation";

export default async function AdminEditSubServiceRedirect({ params }) {
  const { id } = await params;
  redirect(`/admin/sub-services?edit=${encodeURIComponent(id)}`);
}
