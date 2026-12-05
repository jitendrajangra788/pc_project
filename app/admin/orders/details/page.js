import { redirect } from "next/navigation";

export default async function AdminOrderDetailsRedirect({ searchParams }) {
  const params = await searchParams;
  const id = String(params?.id || "").trim();
  if (id) {
    redirect(`/admin/orders?edit=${encodeURIComponent(id)}`);
  }
  redirect("/admin/orders");
}
