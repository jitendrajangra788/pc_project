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
    const customer = session.id
      ? await prisma.customer.findUnique({
          where: { id: session.id },
          select: {
            id: true,
            phone: true,
            name: true,
            address: true,
            pincode: true
          }
        })
      : await prisma.customer.findUnique({
          where: { phone: session.phone },
          select: {
            id: true,
            phone: true,
            name: true,
            address: true,
            pincode: true
          }
        });

    const customerId = customer?.id || session.id || null;
    const items = await prisma.booking.findMany({
      where: customerId
        ? {
            OR: [{ customerId }, { mobile: session.phone }]
          }
        : { mobile: session.phone },
      orderBy: { createdAt: "desc" },
      take: 40,
      select: {
        id: true,
        service: true,
        device: true,
        plan: true,
        status: true,
        mobile: true,
        name: true,
        address: true,
        createdAt: true,
        updatedAt: true,
        customerId: true
      }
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
