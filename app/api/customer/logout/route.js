import { jsonClearCustomerSession } from "@/lib/customer-session";

export async function POST() {
  return jsonClearCustomerSession({ ok: true });
}
