import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, writeAudit } from "@/lib/cms";
import { serializePayment } from "@/lib/commerce";

const schema = z.object({
  id: z.string().min(1),
  status: z.enum(["PENDING", "SUCCESS", "FAILED"]).optional(),
  notes: z.string().optional().nullable()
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
