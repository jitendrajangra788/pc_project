import { jsonError } from "@/lib/cms";
import { readCustomerSession } from "@/lib/customer-session";
import { getPrisma, isCmsDatabaseReady } from "@/lib/prisma";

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
    const items = await prisma.booking.findMany({
      where: {
        OR: [
          ...(session.id ? [{ customerId: session.id }] : []),
          { mobile: session.phone }
        ]
      },
      orderBy: { createdAt: "desc" }
    });
    return Response.json({
      ok: true,
      customer: {
        id: session.id,
        phone: session.phone,
        name: session.name || ""
      },
      items
    });
  } catch (error) {
    console.error("customer bookings failed", error);
    return jsonError(error.message || "Failed to load bookings", 500);
  }
}
