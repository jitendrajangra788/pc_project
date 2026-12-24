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
  name: z.string().trim().min(2, "Category name must be at least 2 characters"),
  slug: z.string().trim().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  pickerLabel: z.string().optional().nullable(),
  showInAll: z.boolean().optional(),
  sortOrder: z.coerce.number().int().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional()
});

function zodMessage(error, fallback) {
  const issue = error?.issues?.[0];
  if (!issue) return fallback;
  const field = issue.path?.join(".");
  return field ? `${field}: ${issue.message}` : issue.message || fallback;
}

/**
 * A slug typed by the admin must be free (409 otherwise); an auto-generated one
 * gets a -2, -3… suffix so "Add category" never fails just because the name repeats.
 */
async function resolveCategorySlug(body, excludeId) {
  const typed = slugify(body.slug || "");
  const base = typed || slugify(body.name) || `category-${Date.now().toString(36)}`;
  const taken = async (slug) =>
    Boolean(
      await prisma.category.findFirst({
        where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
        select: { id: true }
      })
    );
  if (!(await taken(base))) return { slug: base };
  if (typed) return { error: `Slug "${base}" is already used by another category. Choose a different slug.` };
  for (let n = 2; n < 50; n += 1) {
    const next = `${base}-${n}`;
    if (!(await taken(next))) return { slug: next };
  }
  return { slug: `${base}-${Date.now().toString(36)}` };
}

function categoryData(body, slug) {
  return {
    name: body.name.trim(),
    slug,
    imageUrl: body.imageUrl || null,
    pickerLabel: body.pickerLabel?.trim() || null,
    showInAll: body.showInAll !== false,
    sortOrder: body.sortOrder ?? 0,
    status: body.status || "PUBLISHED"
  };
}

function categoryError(error, fallback) {
  if (error?.name === "ZodError") return jsonError(zodMessage(error, "Invalid category payload"), 400);
  if (error?.code === "P2002") return jsonError("A category with this slug already exists.", 409);
  if (error?.code === "P2025") return jsonError("Category not found. Refresh the page and try again.", 404);
  if (error?.status) return jsonError(error.message, error.status);
  console.error(fallback, error);
  return jsonError(fallback, 500);
}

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
    const { slug, error: slugError } = await resolveCategorySlug(body);
    if (slugError) return jsonError(slugError, 409);
    const created = await prisma.category.create({
      data: categoryData(body, slug),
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
    return categoryError(error, "Failed to create category");
  }
}

export async function PUT(request) {
  try {
    const session = await requireAdmin();
    const body = categorySchema.extend({ id: z.string().min(1) }).parse(await request.json());
    const { slug, error: slugError } = await resolveCategorySlug(body, body.id);
    if (slugError) return jsonError(slugError, 409);
    const updated = await prisma.category.update({
      where: { id: body.id },
      data: categoryData(body, slug),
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
    return categoryError(error, "Failed to update category");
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
