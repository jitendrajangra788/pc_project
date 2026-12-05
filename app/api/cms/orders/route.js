import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, writeAudit } from "@/lib/cms";
import { serializeOrder } from "@/lib/orders";

const statusSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["NEW", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"]).optional(),
  paymentStatus: z.enum(["PENDING", "PAID", "REFUNDED"]).optional(),
  notes: z.string().optional().nullable()
});

export async function GET(request) {
  try {
    await requireAdmin();
    const id = String(new URL(request.url).searchParams.get("id") || "").trim();
    if (id) {
      const row = await prisma.order.findUnique({ where: { id } });
      if (!row) return jsonError("Order not found", 404);
      return Response.json({ item: serializeOrder(row) });
    }
    const rows = await prisma.order.findMany({ orderBy: { createdAt: "desc" } });
    return Response.json({ items: rows.map(serializeOrder) });
  } catch (error) {
    return jsonError(error.message || "Failed to load orders", error.status || 500);
  }
}

export async function PUT(request) {
  try {
    const session = await requireAdmin();
    const body = statusSchema.parse(await request.json());
    const updated = await prisma.order.update({
      where: { id: body.id },
      data: {
        status: body.status,
        paymentStatus: body.paymentStatus,
        notes: body.notes === undefined ? undefined : body.notes || null
      }
    });
    await writeAudit({
      userId: session.user.id,
      action: "order.update",
      entity: "Order",
      entityId: updated.id,
      meta: { status: updated.status, paymentStatus: updated.paymentStatus }
    });
    return Response.json({ item: serializeOrder(updated) });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid order payload", 400);
    return jsonError(error.message || "Failed to update order", error.status || 500);
  }
}

export async function DELETE(request) {
  try {
    const session = await requireAdmin();
    const id = String(new URL(request.url).searchParams.get("id") || "").trim();
    if (!id) return jsonError("Order id is required", 400);
    await prisma.order.delete({ where: { id } });
    await writeAudit({
      userId: session.user.id,
      action: "order.delete",
      entity: "Order",
      entityId: id
    });
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error.message || "Failed to delete order", error.status || 500);
  }
}
