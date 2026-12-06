import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, slugify, writeAudit } from "@/lib/cms";
import { serializeProduct } from "@/lib/catalog";
import { revalidateCmsProducts } from "@/lib/cms-revalidate";

const schema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  slug: z.string().optional(),
  sku: z.string().optional().nullable(),
  shortDescription: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  price: z.string().optional().nullable(),
  stock: z.number().int().optional(),
  sortOrder: z.number().int().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  categoryId: z.string().optional().nullable(),
  brandId: z.string().optional().nullable()
});

const include = {
  category: { select: { id: true, name: true, slug: true } },
  brand: { select: { id: true, name: true, slug: true } }
};

export async function GET() {
  try {
    await requireAdmin();
    const rows = await prisma.product.findMany({
      include,
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    });
    return Response.json({ items: rows.map(serializeProduct) });
  } catch (error) {
    return jsonError(error.message || "Failed to load products", error.status || 500);
  }
}

export async function POST(request) {
  try {
    const session = await requireAdmin();
    const body = schema.parse(await request.json());
    const created = await prisma.product.create({
      data: {
        name: body.name.trim(),
        slug: slugify(body.slug || body.name),
        sku: body.sku || null,
        shortDescription: body.shortDescription || "",
        imageUrl: body.imageUrl || null,
        price: body.price || null,
        stock: body.stock ?? 0,
        sortOrder: body.sortOrder ?? 0,
        status: body.status || "PUBLISHED",
        categoryId: body.categoryId || null,
        brandId: body.brandId || null
      },
      include
    });
    await writeAudit({ userId: session.user.id, action: "product.create", entity: "Product", entityId: created.id });
    revalidateCmsProducts();
    return Response.json({ item: serializeProduct(created) }, { status: 201 });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid product payload", 400);
    if (error?.code === "P2002") return jsonError("Product slug already exists", 409);
    return jsonError(error.message || "Failed to create product", error.status || 500);
  }
}

export async function PUT(request) {
  try {
    const session = await requireAdmin();
    const body = schema.parse(await request.json());
    if (!body.id) return jsonError("Product id is required", 400);
    const updated = await prisma.product.update({
      where: { id: body.id },
      data: {
        name: body.name.trim(),
        slug: slugify(body.slug || body.name),
        sku: body.sku === undefined ? undefined : body.sku || null,
        shortDescription: body.shortDescription ?? "",
        imageUrl: body.imageUrl === undefined ? undefined : body.imageUrl || null,
        price: body.price === undefined ? undefined : body.price || null,
        stock: body.stock ?? 0,
        sortOrder: body.sortOrder ?? 0,
        status: body.status || "PUBLISHED",
        categoryId: body.categoryId === undefined ? undefined : body.categoryId || null,
        brandId: body.brandId === undefined ? undefined : body.brandId || null
      },
      include
    });
    await writeAudit({ userId: session.user.id, action: "product.update", entity: "Product", entityId: updated.id });
    revalidateCmsProducts();
    return Response.json({ item: serializeProduct(updated) });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid product payload", 400);
    if (error?.code === "P2002") return jsonError("Product slug already exists", 409);
    return jsonError(error.message || "Failed to update product", error.status || 500);
  }
}

export async function DELETE(request) {
  try {
    const session = await requireAdmin();
    const id = String(new URL(request.url).searchParams.get("id") || "").trim();
    if (!id) return jsonError("Product id is required", 400);
    await prisma.product.delete({ where: { id } });
    await writeAudit({ userId: session.user.id, action: "product.delete", entity: "Product", entityId: id });
    revalidateCmsProducts();
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error.message || "Failed to delete product", error.status || 500);
  }
}
