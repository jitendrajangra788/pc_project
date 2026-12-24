import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, writeAudit } from "@/lib/cms";
import { serializePayment } from "@/lib/commerce";

const schema = z.object({
  id: z.string().min(1),
  status: z.enum(["PENDING", "SUCCESS", "FAILED", "REFUNDED"]).optional(),
  method: z.string().min(1).max(32).optional(),
  amount: z.string().min(1).max(32).optional(),
  notes: z.string().optional().nullable()
});

const recordBookingPaymentSchema = z.object({
  bookingId: z.string().min(1),
  amount: z.string().trim().min(1).max(32),
  method: z.enum(["UPI", "CASH", "CARD", "ONLINE"]).default("UPI"),
  status: z.enum(["PENDING", "SUCCESS", "FAILED", "REFUNDED"]).default("SUCCESS"),
  notes: z.string().trim().max(240).optional()
});

export async function GET() {
  try {
    await requireAdmin();
    const rows = await prisma.payment.findMany({
      include: { order: { select: { orderNumber: true } } },
      orderBy: { createdAt: "desc" }
    });
    return Response.json({ items: rows.map(serializePayment) });
  } catch (error) {
    return jsonError(error.message || "Failed to load payments", error.status || 500);
  }
}

export async function PUT(request) {
  try {
    const session = await requireAdmin();
    const body = schema.parse(await request.json());
    const updated = await prisma.payment.update({
      where: { id: body.id },
      data: {
        status: body.status,
        notes: body.notes === undefined ? undefined : body.notes || null
      },
      include: { order: { select: { orderNumber: true } } }
    });
    if (body.status === "SUCCESS" && updated.orderId) {
      await prisma.order.update({
        where: { id: updated.orderId },
        data: { paymentStatus: "PAID" }
      });
    }
    await writeAudit({ userId: session.user.id, action: "payment.update", entity: "Payment", entityId: updated.id });
    return Response.json({ item: serializePayment(updated) });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid payment payload", 400);
    return jsonError(error.message || "Failed to update payment", error.status || 500);
  }
}

export async function POST(request) {
  try {
    const session = await requireAdmin();
    const body = recordBookingPaymentSchema.parse(await request.json());
    const booking = await prisma.booking.findUnique({ where: { id: body.bookingId } });
    if (!booking) return jsonError("Booking not found", 404);

    const txnId = `BK-${booking.id}`;
    const cleanAmount = body.amount.startsWith("₹") ? body.amount : `₹${body.amount.replace(/^₹+/, "")}`;
    const noteText =
      body.notes ||
      [booking.service, booking.device].filter(Boolean).join(" · ") ||
      "SKYPC Doorstep Service";

    const saved = await prisma.payment.upsert({
      where: { txnId },
      update: {
        amount: cleanAmount,
        method: body.method,
        status: body.status,
        customerName: booking.name || null,
        customerPhone: booking.mobile || null,
        notes: noteText
      },
      create: {
        txnId,
        amount: cleanAmount,
        method: body.method,
        status: body.status,
        customerName: booking.name || null,
        customerPhone: booking.mobile || null,
        notes: noteText
      },
      include: { order: { select: { orderNumber: true } } }
    });

    await writeAudit({
      userId: session.user.id,
      action: "payment.record",
      entity: "Payment",
      entityId: saved.id,
      meta: { bookingId: booking.id, amount: cleanAmount, method: body.method, status: body.status }
    });

    return Response.json({ ok: true, item: serializePayment(saved) });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Enter a valid amount, method and status.", 400);
    return jsonError(error.message || "Failed to record payment", error.status || 500);
  }
}
