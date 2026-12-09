import { publicCustomer } from "@/lib/customer-auth";
import { readCustomerSession } from "@/lib/customer-session";
import { getPrisma, isCmsDatabaseReady } from "@/lib/prisma";

export async function GET() {
  const session = await readCustomerSession();
  if (!session) {
    return Response.json(
      { ok: true, customer: null },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  if (isCmsDatabaseReady() && session.phone) {
    try {
      const prisma = getPrisma();
      const row = await prisma.customer.findUnique({ where: { phone: session.phone } });
      if (row) {
        return Response.json(
          { ok: true, customer: publicCustomer(row) },
          { headers: { "Cache-Control": "no-store" } }
        );
      }
    } catch (error) {
      console.warn("customer me lookup skipped", error?.message || error);
    }
  }

  // Cookie is valid even if DB lookup fails — never drop the session on a transient DB error.
  return Response.json(
    {
      ok: true,
      customer: {
        id: session.id,
        phone: session.phone,
        name: session.name || "",
        address: "",
        pincode: ""
      }
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
