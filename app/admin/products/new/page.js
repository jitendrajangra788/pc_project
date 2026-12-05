import { redirect } from "next/navigation";

export default function AdminNewProductRedirect() {
  redirect("/admin/products?create=1");
}
