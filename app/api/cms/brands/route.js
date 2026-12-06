import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, slugify, writeAudit } from "@/lib/cms";
import { serializeBrand } from "@/lib/brands";
import { revalidateCmsBrands, revalidateCmsProducts } from "@/lib/cms-revalidate";

const brandSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  slug: z.string().min(1).optional(),
  logoUrl: z.string().optional().nullable(),
  group: z.string().optional(),
  sortOrder: z.number().int().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional()
});

export async function GET() {
  try {
    await requireAdmin();
    const rows = await prisma.brand.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    });
    return Response.json({ items: rows.map(serializeBrand) });
  } catch (error) {
    return jsonError(error.message || "Failed to load brands", error.status || 500);
  }
}

export async function POST(request) {
  try {
    const session = await requireAdmin();
    const body = brandSchema.parse(await request.json());
    const slug = slugify(body.slug || body.name);
    const created = await prisma.brand.create({
      data: {
        name: body.name.trim(),
        slug,
        logoUrl: body.logoUrl || null,
        group: body.group || "general",
        sortOrder: body.sortOrder ?? 0,
        status: body.status || "PUBLISHED"
      }
    });
    await writeAudit({
      userId: session.user.id,
      action: "brand.create",
      entity: "Brand",
      entityId: created.id
    });
    revalidateCmsProducts();
    revalidateCmsBrands();
    return Response.json({ item: serializeBrand(created) }, { status: 201 });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid brand payload", 400);
    if (error?.code === "P2002") return jsonError("Brand slug already exists", 409);
    return jsonError(error.message || "Failed to create brand", error.status || 500);
  }
}

export async function PUT(request) {
  try {
    const session = await requireAdmin();
    const body = brandSchema.parse(await request.json());
    if (!body.id) return jsonError("Brand id is required", 400);
    const updated = await prisma.brand.update({
      where: { id: body.id },
      data: {
        name: body.name.trim(),
        slug: slugify(body.slug || body.name),
        logoUrl: body.logoUrl === undefined ? undefined : body.logoUrl || null,
        group: body.group || "general",
        sortOrder: body.sortOrder ?? 0,
        status: body.status || "PUBLISHED"
      }
    });
    await writeAudit({
      userId: session.user.id,
      action: "brand.update",
      entity: "Brand",
      entityId: updated.id
    });
    revalidateCmsProducts();
    revalidateCmsBrands();
    return Response.json({ item: serializeBrand(updated) });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid brand payload", 400);
    if (error?.code === "P2002") return jsonError("Brand slug already exists", 409);
    return jsonError(error.message || "Failed to update brand", error.status || 500);
  }
}

export async function DELETE(request) {
  try {
    const session = await requireAdmin();
    const { searchParams } = new URL(request.url);
    const id = String(searchParams.get("id") || "").trim();
    if (!id) return jsonError("Brand id is required", 400);
    await prisma.brand.delete({ where: { id } });
    await writeAudit({
      userId: session.user.id,
      action: "brand.delete",
      entity: "Brand",
      entityId: id
    });
    revalidateCmsProducts();
    revalidateCmsBrands();
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error.message || "Failed to delete brand", error.status || 500);
  }
}
