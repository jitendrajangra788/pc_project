import { jsonError } from "@/lib/cms";
import { readCustomerSession } from "@/lib/customer-session";
import { getPrisma, isCmsDatabaseReady, publicDbError } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await readCustomerSession();
    if (!session?.phone) {
      return jsonError("Login required. Phone + password se login karein.", 401);
    }
    if (!isCmsDatabaseReady()) {
      return Response.json({ items: [], customer: session });
    }
    const prisma = getPrisma();
    const customerSelect = {
      id: true,
      phone: true,
      name: true,
      email: true,
      address: true,
      pincode: true
    };
    const phone = String(session.phone || "").replace(/\D/g, "").slice(-10);
    const offlineSession = !session.id || session.id === "guest" || session.id === "offline";

    let customer = null;
    let items = [];
    try {
      if (!offlineSession) {
        customer = await prisma.customer.findUnique({
          where: { id: session.id },
          select: customerSelect
        });
      }
      if (!customer && phone) {
        customer = await prisma.customer.findUnique({
          where: { phone },
          select: customerSelect
        });
      }
      const customerId = customer?.id || null;
      items = await prisma.booking.findMany({
        where: {
          OR: [
            ...(customerId ? [{ customerId }] : []),
            ...(phone
              ? [
                  { mobile: phone },
                  { mobile: { endsWith: phone } },
                  { mobile: `+91${phone}` },
                  { mobile: `91${phone}` }
                ]
              : [])
          ]
        },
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
          area: true,
          issue: true,
          createdAt: true,
          updatedAt: true,
          customerId: true
        }
      });
    } catch (error) {
      // Neon quota / outage — still return the signed session so login stays intact.
      console.warn("customer bookings db skipped", error?.message || error);
      return Response.json({
        ok: true,
        offline: true,
        customer: {
          id: session.id,
          phone: session.phone,
          name: session.name || "",
          email: "",
          address: "",
          pincode: ""
        },
        items: []
      });
    }

    return Response.json({
      ok: true,
      customer: {
        id: customer?.id || session.id,
        phone: customer?.phone || session.phone,
        name: customer?.name || session.name || "",
        email: customer?.email || "",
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
