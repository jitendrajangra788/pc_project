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
    let payments = [];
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

      if (phone) {
        try {
          payments = await prisma.payment.findMany({
            where: {
              OR: [
                { customerPhone: phone },
                { customerPhone: { endsWith: phone } },
                { customerPhone: `+91${phone}` },
                { customerPhone: `91${phone}` }
              ]
            },
            orderBy: { createdAt: "desc" },
            take: 60,
            select: {
              id: true,
              txnId: true,
              orderId: true,
              amount: true,
              method: true,
              status: true,
              notes: true,
              createdAt: true,
              order: {
                select: {
                  orderNumber: true
                }
              },
              refunds: {
                select: {
                  id: true,
                  amount: true,
                  status: true,
                  createdAt: true
                }
              }
            }
          });
        } catch (payErr) {
          console.warn("customer payments db skipped", payErr?.message || payErr);
          payments = [];
        }
      }

      // Also surface non-cancelled bookings that don't have a recorded Payment row yet
      // so "Pay after service" bookings appear in Payment History as Pending until Admin marks them Paid.
      const recordedBookingIds = new Set(
        payments
          .map((p) => (String(p.txnId || "").startsWith("BK-") ? String(p.txnId).slice(3) : ""))
          .filter(Boolean)
      );
      const extractRupees = (text) => {
        const m = String(text || "").match(/₹\s?([0-9,]+(?:\.[0-9]+)?)/);
        return m ? `₹${m[1]}` : "₹0";
      };
      const derivedPayments = items
        .filter((bk) => String(bk.status || "").toUpperCase() !== "CANCELLED" && !recordedBookingIds.has(bk.id))
        .map((bk) => ({
          id: `bk-pay-${bk.id}`,
          txnId: `BK-${bk.id}`,
          orderId: bk.id,
          amount: extractRupees(`${bk.issue || ""} ${bk.plan || ""}`),
          method: /upi|online|razor/i.test(String(bk.plan || "")) ? "UPI" : "Cash",
          status: "PENDING",
          notes: [bk.service, bk.device].filter(Boolean).join(" · ") || "SKYPC Doorstep Service",
          createdAt: bk.createdAt,
          order: {
            orderNumber: String(bk.id || "").slice(-6).toUpperCase(),
            service: [bk.service, bk.device].filter(Boolean).join(" · "),
            plan: bk.plan || "Pay after service"
          },
          refunds: []
        }));
      payments = [...payments, ...derivedPayments].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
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
        items: [],
        payments: []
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
      items,
      payments
    });
  } catch (error) {
    console.error("customer bookings failed", error);
    return jsonError(publicDbError(error, "Failed to load bookings."), 503);
  }
}

export async function PATCH(request) {
  try {
    const session = await readCustomerSession();
    if (!session?.phone) {
      return jsonError("Login required. Phone + password se login karein.", 401);
    }
    if (!isCmsDatabaseReady()) {
      return jsonError("Database unavailable. Please try again shortly.", 503);
    }
    const body = await request.json().catch(() => ({}));
    const id = String(body?.id || "").trim();
    const action = String(body?.action || "cancel").trim().toLowerCase();
    const reason = String(body?.reason || "").replace(/\s+/g, " ").trim().slice(0, 160);
    if (!id) {
      return jsonError("Booking ID is required.", 400);
    }
    if (action !== "cancel") {
      return jsonError("Unsupported action.", 400);
    }

    const prisma = getPrisma();
    const phone = String(session.phone || "").replace(/\D/g, "").slice(-10);
    const offlineSession = !session.id || session.id === "guest" || session.id === "offline";
    let customer = null;
    if (!offlineSession) {
      customer = await prisma.customer.findUnique({
        where: { id: session.id },
        select: { id: true, phone: true }
      });
    }
    if (!customer && phone) {
      customer = await prisma.customer.findUnique({
        where: { phone },
        select: { id: true, phone: true }
      });
    }

    const booking = await prisma.booking.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        mobile: true,
        issue: true,
        customerId: true
      }
    });
    if (!booking) {
      return jsonError("Booking not found.", 404);
    }

    const bookingPhone = String(booking.mobile || "").replace(/\D/g, "").slice(-10);
    const ownsBooking =
      (customer?.id && booking.customerId && booking.customerId === customer.id) ||
      (phone && bookingPhone && bookingPhone === phone);
    if (!ownsBooking) {
      return jsonError("You can only cancel your own booking.", 403);
    }

    const currentStatus = String(booking.status || "NEW").toUpperCase();
    if (currentStatus !== "NEW") {
      return jsonError(
        "Booking can only be cancelled while status is Booked. Once confirmed or assigned, please call or WhatsApp SKYPC.",
        400
      );
    }

    const changed = await prisma.booking.updateMany({
      where: { id: booking.id, status: booking.status },
      data: {
        status: "CANCELLED",
        ...(reason
          ? {
              issue: [booking.issue, `Cancelled by customer: ${reason}`]
                .filter(Boolean)
                .join("\n")
            }
          : {})
      }
    });
    if (!changed.count) {
      return jsonError(
        "This booking was just confirmed by SKYPC, so it can no longer be cancelled online. Please call or WhatsApp us.",
        409
      );
    }

    const updated = await prisma.booking.findUnique({
      where: { id: booking.id },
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

    return Response.json({ ok: true, item: updated });
  } catch (error) {
    console.error("customer booking cancel failed", error);
    return jsonError(publicDbError(error, "Could not cancel booking."), 503);
  }
}
