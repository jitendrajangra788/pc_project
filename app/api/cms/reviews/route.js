import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, writeAudit } from "@/lib/cms";
import { serializeReview } from "@/lib/commerce";
import { revalidateCmsReviews } from "@/lib/cms-revalidate";

const schema = z.object({
  id: z.string().optional(),
  customerName: z.string().min(1),
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().min(1),
  about: z.string().optional().nullable(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional()
});

export async function GET() {
  try {
    await requireAdmin();
    const rows = await prisma.review.findMany({ orderBy: { createdAt: "desc" } });
    return Response.json({ items: rows.map(serializeReview) });
  } catch (error) {
    return jsonError(error.message || "Failed to load reviews", error.status || 500);
  }
}

export async function POST(request) {
  try {
    const session = await requireAdmin();
    const body = schema.parse(await request.json());
    const created = await prisma.review.create({
      data: {
        customerName: body.customerName.trim(),
        rating: body.rating ?? 5,
        comment: body.comment.trim(),
        about: body.about || null,
        status: body.status || "PUBLISHED"
      }
    });
    await writeAudit({ userId: session.user.id, action: "review.create", entity: "Review", entityId: created.id });
    revalidateCmsReviews();
    return Response.json({ item: serializeReview(created) }, { status: 201 });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid review payload", 400);
    return jsonError(error.message || "Failed to create review", error.status || 500);
  }
}

export async function PUT(request) {
  try {
    const session = await requireAdmin();
    const body = schema.parse(await request.json());
    if (!body.id) return jsonError("Review id is required", 400);
    const updated = await prisma.review.update({
      where: { id: body.id },
      data: {
        customerName: body.customerName.trim(),
        rating: body.rating ?? 5,
        comment: body.comment.trim(),
        about: body.about === undefined ? undefined : body.about || null,
        status: body.status || "PUBLISHED"
      }
    });
    await writeAudit({ userId: session.user.id, action: "review.update", entity: "Review", entityId: updated.id });
    revalidateCmsReviews();
    return Response.json({ item: serializeReview(updated) });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid review payload", 400);
    return jsonError(error.message || "Failed to update review", error.status || 500);
  }
}

export async function DELETE(request) {
  try {
    const session = await requireAdmin();
    const id = String(new URL(request.url).searchParams.get("id") || "").trim();
    if (!id) return jsonError("Review id is required", 400);
    const existing = await prisma.review.findUnique({ where: { id } });
    if (!existing) return jsonError("Review not found", 404);
    await prisma.review.delete({ where: { id } });
    await writeAudit({
      userId: session.user.id,
      action: "review.delete",
      entity: "Review",
      entityId: id,
      meta: { customerName: existing.customerName }
    });
    revalidateCmsReviews();
    return Response.json({ ok: true, deletedId: id });
  } catch (error) {
    return jsonError(error.message || "Failed to delete review", error.status || 500);
  }
}
