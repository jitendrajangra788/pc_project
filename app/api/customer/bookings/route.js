import { jsonError } from "@/lib/cms";
import { readCustomerSession } from "@/lib/customer-session";
import { getPrisma, isCmsDatabaseReady, publicDbError } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await readCustomerSession();
    if (!session?.phone) {
      return jsonError("Login required", 401);
    }
    if (!isCmsDatabaseReady()) {
      return Response.json({ items: [], customer: session });
    }
    const prisma = getPrisma();
    const customer =
      (session.id
        ? await prisma.customer.findUnique({ where: { id: session.id } })
        : null) ||
      (await prisma.customer.findUnique({ where: { phone: session.phone } }));

    const items = await prisma.booking.findMany({
      where: {
        OR: [
          ...(customer?.id ? [{ customerId: customer.id }] : []),
          ...(session.id ? [{ customerId: session.id }] : []),
          { mobile: session.phone }
        ]
      },
      orderBy: { createdAt: "desc" }
    });
    return Response.json({
      ok: true,
      customer: {
        id: customer?.id || session.id,
        phone: customer?.phone || session.phone,
        name: customer?.name || session.name || "",
        address: customer?.address || "",
        pincode: customer?.pincode || ""
      },
      items
    });
  } catch (error) {
    console.error("customer bookings failed", error);
    return jsonError(publicDbError(error, "Failed to load bookings."), 503);
  }
}
