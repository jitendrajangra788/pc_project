import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, slugify, writeAudit } from "@/lib/cms";
import { serializeProductCategory } from "@/lib/catalog";
import { revalidateCmsProducts } from "@/lib/cms-revalidate";

const schema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  slug: z.string().optional(),
  imageUrl: z.string().optional().nullable(),
  sortOrder: z.number().int().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional()
});

export async function GET() {
  try {
    await requireAdmin();
    const rows = await prisma.productCategory.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    });
    return Response.json({ items: rows.map(serializeProductCategory) });
  } catch (error) {
    return jsonError(error.message || "Failed to load product categories", error.status || 500);
  }
}

export async function POST(request) {
  try {
    const session = await requireAdmin();
    const body = schema.parse(await request.json());
    const created = await prisma.productCategory.create({
      data: {
        name: body.name.trim(),
        slug: slugify(body.slug || body.name),
        imageUrl: body.imageUrl || null,
        sortOrder: body.sortOrder ?? 0,
        status: body.status || "PUBLISHED"
      },
      include: { _count: { select: { products: true } } }
    });
    await writeAudit({ userId: session.user.id, action: "productCategory.create", entity: "ProductCategory", entityId: created.id });
    revalidateCmsProducts();
    return Response.json({ item: serializeProductCategory(created) }, { status: 201 });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid category payload", 400);
    if (error?.code === "P2002") return jsonError("Category slug already exists", 409);
    return jsonError(error.message || "Failed to create category", error.status || 500);
  }
}

export async function PUT(request) {
  try {
    const session = await requireAdmin();
    const body = schema.parse(await request.json());
    if (!body.id) return jsonError("Category id is required", 400);
    const updated = await prisma.productCategory.update({
      where: { id: body.id },
      data: {
        name: body.name.trim(),
        slug: slugify(body.slug || body.name),
        imageUrl: body.imageUrl === undefined ? undefined : body.imageUrl || null,
        sortOrder: body.sortOrder ?? 0,
        status: body.status || "PUBLISHED"
      },
      include: { _count: { select: { products: true } } }
    });
    await writeAudit({ userId: session.user.id, action: "productCategory.update", entity: "ProductCategory", entityId: updated.id });
    revalidateCmsProducts();
    return Response.json({ item: serializeProductCategory(updated) });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid category payload", 400);
    if (error?.code === "P2002") return jsonError("Category slug already exists", 409);
    return jsonError(error.message || "Failed to update category", error.status || 500);
  }
}

export async function DELETE(request) {
  try {
    const session = await requireAdmin();
    const id = String(new URL(request.url).searchParams.get("id") || "").trim();
    if (!id) return jsonError("Category id is required", 400);
    const linked = await prisma.product.count({ where: { categoryId: id } });
    if (linked > 0) return jsonError("Move or delete products in this category first", 409);
    await prisma.productCategory.delete({ where: { id } });
    await writeAudit({ userId: session.user.id, action: "productCategory.delete", entity: "ProductCategory", entityId: id });
    revalidateCmsProducts();
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error.message || "Failed to delete category", error.status || 500);
  }
}
