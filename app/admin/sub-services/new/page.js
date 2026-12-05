import { redirect } from "next/navigation";

export default async function AdminNewSubServiceRedirect({ searchParams }) {
  const params = await searchParams;
  const serviceId = String(params?.serviceId || "").trim();
  const qs = new URLSearchParams({ create: "1" });
  if (serviceId) qs.set("serviceId", serviceId);
  redirect(`/admin/sub-services?${qs.toString()}`);
}
