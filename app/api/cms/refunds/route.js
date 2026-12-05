import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, writeAudit } from "@/lib/cms";
import { serializeRefund } from "@/lib/commerce";

const schema = z.object({
  id: z.string().min(1),
  status: z.enum(["PENDING", "PROCESSED", "REJECTED"]).optional(),
  reason: z.string().optional().nullable()
});

export async function GET() {
  try {
    await requireAdmin();
    const rows = await prisma.refund.findMany({
      include: { payment: { select: { txnId: true } } },
      orderBy: { createdAt: "desc" }
    });
    return Response.json({ items: rows.map(serializeRefund) });
  } catch (error) {
    return jsonError(error.message || "Failed to load refunds", error.status || 500);
  }
}

export async function PUT(request) {
  try {
    const session = await requireAdmin();
    const body = schema.parse(await request.json());
    const updated = await prisma.refund.update({
      where: { id: body.id },
      data: {
        status: body.status,
        reason: body.reason === undefined ? undefined : body.reason || null
      },
      include: { payment: { select: { txnId: true } } }
    });
    await writeAudit({ userId: session.user.id, action: "refund.update", entity: "Refund", entityId: updated.id });
    return Response.json({ item: serializeRefund(updated) });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid refund payload", 400);
    return jsonError(error.message || "Failed to update refund", error.status || 500);
  }
}
