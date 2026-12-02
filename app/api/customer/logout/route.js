import { clearCustomerSessionCookie } from "@/lib/customer-session";

export async function POST() {
  await clearCustomerSessionCookie();
  return Response.json({ ok: true });
}
