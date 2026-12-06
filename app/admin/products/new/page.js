import { redirect } from "next/navigation";

export default function AdminNewProductPage() {
  redirect("/admin/sub-services?create=1");
}
