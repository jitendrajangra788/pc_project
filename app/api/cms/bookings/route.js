import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, writeAudit } from "@/lib/cms";

export async function GET(request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const items = await prisma.booking.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: "desc" }
    });

    return Response.json({ items });
  } catch (error) {
    return jsonError(error.message || "Failed to load bookings", error.status || 500);
  }
}

export async function PATCH(request) {
  try {
    const session = await requireAdmin();
    const body = await request.json();
    const id = String(body.id || "");
    const status = String(body.status || "");
    if (!id || !["NEW", "CONFIRMED", "ASSIGNED", "DONE", "CANCELLED"].includes(status)) {
      return jsonError("Invalid booking update", 400);
    }

    const item = await prisma.booking.update({
      where: { id },
      data: { status }
    });

    await writeAudit({
      userId: session.user.id,
      action: "booking.update",
      entity: "Booking",
      entityId: item.id,
      meta: { status }
    });

    return Response.json({ item });
  } catch (error) {
    return jsonError(error.message || "Failed to update booking", error.status || 500);
  }
}

export async function DELETE(request) {
  try {
    const session = await requireAdmin();
    const id = String(new URL(request.url).searchParams.get("id") || "").trim();
    if (!id) return jsonError("Booking id is required", 400);
    const existing = await prisma.booking.findUnique({ where: { id } });
    if (!existing) return jsonError("Booking not found", 404);
    await prisma.booking.delete({ where: { id } });
    await writeAudit({
      userId: session.user.id,
      action: "booking.delete",
      entity: "Booking",
      entityId: id,
      meta: { name: existing.name, service: existing.service }
    });
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error.message || "Failed to delete booking", error.status || 500);
  }
}
