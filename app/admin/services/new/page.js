import { redirect } from "next/navigation";

export default function AdminNewServiceRedirect() {
  redirect("/admin/services?create=1");
}
