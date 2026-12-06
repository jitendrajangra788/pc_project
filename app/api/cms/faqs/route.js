import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, writeAudit } from "@/lib/cms";
import { revalidateCmsFaqs } from "@/lib/cms-revalidate";
import { serializeFaq } from "@/lib/faqs";

const faqSchema = z.object({
  id: z.string().optional(),
  question: z.string().min(4),
  answer: z.string().min(4),
  category: z.string().optional().nullable(),
  sortOrder: z.number().int().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional()
});

export async function GET(request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const q = String(searchParams.get("q") || "").trim();
    const status = searchParams.get("status");
    const rows = await prisma.faq.findMany({
      where: {
        AND: [
          q
            ? {
                OR: [
                  { question: { contains: q } },
                  { answer: { contains: q } },
                  { category: { contains: q } }
                ]
              }
            : {},
          status ? { status } : {}
        ]
      },
      orderBy: [{ sortOrder: "asc" }, { question: "asc" }]
    });
    return Response.json({ items: rows.map(serializeFaq) });
  } catch (error) {
    return jsonError(error.message || "Failed to load FAQs", error.status || 500);
  }
}

export async function POST(request) {
  try {
    const session = await requireAdmin();
    const body = faqSchema.parse(await request.json());
    const created = await prisma.faq.create({
      data: {
        question: body.question.trim(),
        answer: body.answer.trim(),
        category: body.category?.trim() || "general",
        sortOrder: body.sortOrder ?? 0,
        status: body.status || "PUBLISHED"
      }
    });
    await writeAudit({
      userId: session.user.id,
      action: "faq.create",
      entity: "Faq",
      entityId: created.id
    });
    revalidateCmsFaqs();
    return Response.json({ item: serializeFaq(created) }, { status: 201 });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid FAQ payload", 400);
    return jsonError(error.message || "Failed to create FAQ", error.status || 500);
  }
}

export async function PUT(request) {
  try {
    const session = await requireAdmin();
    const body = faqSchema.extend({ id: z.string().min(1) }).parse(await request.json());
    const updated = await prisma.faq.update({
      where: { id: body.id },
      data: {
        question: body.question.trim(),
        answer: body.answer.trim(),
        category: body.category?.trim() || "general",
        sortOrder: body.sortOrder ?? 0,
        status: body.status || "PUBLISHED"
      }
    });
    await writeAudit({
      userId: session.user.id,
      action: "faq.update",
      entity: "Faq",
      entityId: updated.id
    });
    revalidateCmsFaqs();
    return Response.json({ item: serializeFaq(updated) });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid FAQ payload", 400);
    return jsonError(error.message || "Failed to update FAQ", error.status || 500);
  }
}

export async function DELETE(request) {
  try {
    const session = await requireAdmin();
    const id = String(new URL(request.url).searchParams.get("id") || "").trim();
    if (!id) return jsonError("FAQ id is required", 400);
    const existing = await prisma.faq.findUnique({ where: { id } });
    if (!existing) return jsonError("FAQ not found", 404);
    await prisma.faq.delete({ where: { id } });
    await writeAudit({
      userId: session.user.id,
      action: "faq.delete",
      entity: "Faq",
      entityId: id
    });
    revalidateCmsFaqs();
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error.message || "Failed to delete FAQ", error.status || 500);
  }
}
