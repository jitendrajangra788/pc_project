import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, slugify, writeAudit } from "@/lib/cms";
import { revalidateCmsCategories } from "@/lib/cms-revalidate";

function serializeCategory(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    imageUrl: row.imageUrl || "",
    pickerLabel: row.pickerLabel || "",
    showInAll: row.showInAll !== false,
    sortOrder: row.sortOrder || 0,
    status: row.status,
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null,
    _count: row._count || undefined
  };
}

const categorySchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2),
  slug: z.string().min(2).optional(),
  imageUrl: z.string().optional().nullable(),
  pickerLabel: z.string().optional().nullable(),
  showInAll: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional()
});

export async function GET() {
  try {
    await requireAdmin();
    const rows = await prisma.category.findMany({
      include: { _count: { select: { services: true } } },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    });
    return Response.json({ items: rows.map(serializeCategory) });
  } catch (error) {
    return jsonError(error.message || "Failed to load categories", error.status || 500);
  }
}

export async function POST(request) {
  try {
    const session = await requireAdmin();
    const body = categorySchema.parse(await request.json());
    const created = await prisma.category.create({
      data: {
        name: body.name.trim(),
        slug: slugify(body.slug || body.name),
        imageUrl: body.imageUrl || null,
        pickerLabel: body.pickerLabel || null,
        showInAll: body.showInAll !== false,
        sortOrder: body.sortOrder ?? 0,
        status: body.status || "PUBLISHED"
      },
      include: { _count: { select: { services: true } } }
    });
    await writeAudit({
      userId: session.user.id,
      action: "category.create",
      entity: "Category",
      entityId: created.id
    });
    revalidateCmsCategories();
    return Response.json({ item: serializeCategory(created) }, { status: 201 });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid category payload", 400);
    return jsonError(error.message || "Failed to create category", error.status || 500);
  }
}

export async function PUT(request) {
  try {
    const session = await requireAdmin();
    const body = categorySchema.extend({ id: z.string().min(1) }).parse(await request.json());
    const updated = await prisma.category.update({
      where: { id: body.id },
      data: {
        name: body.name.trim(),
        slug: slugify(body.slug || body.name),
        imageUrl: body.imageUrl || null,
        pickerLabel: body.pickerLabel || null,
        showInAll: body.showInAll !== false,
        sortOrder: body.sortOrder ?? 0,
        status: body.status || "PUBLISHED"
      },
      include: { _count: { select: { services: true } } }
    });
    await writeAudit({
      userId: session.user.id,
      action: "category.update",
      entity: "Category",
      entityId: updated.id
    });
    revalidateCmsCategories();
    return Response.json({ item: serializeCategory(updated) });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid category payload", 400);
    return jsonError(error.message || "Failed to update category", error.status || 500);
  }
}

export async function DELETE(request) {
  try {
    const session = await requireAdmin();
    const id = String(new URL(request.url).searchParams.get("id") || "").trim();
    if (!id) return jsonError("Category id is required", 400);
    const existing = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { services: true } } }
    });
    if (!existing) return jsonError("Category not found", 404);
    if (existing._count.services > 0) {
      return jsonError(
        `Cannot delete category while ${existing._count.services} service(s) are linked. Reassign them first.`,
        409
      );
    }
    await prisma.category.delete({ where: { id } });
    revalidateCmsCategories();
    await writeAudit({
      userId: session.user.id,
      action: "category.delete",
      entity: "Category",
      entityId: id,
      meta: { name: existing.name, services: existing._count.services }
    });
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error.message || "Failed to delete category", error.status || 500);
  }
}
