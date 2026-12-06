import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, slugify, writeAudit } from "@/lib/cms";
import { serializeAttribute } from "@/lib/catalog";

const schema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  slug: z.string().optional(),
  values: z.array(z.string()).optional(),
  sortOrder: z.number().int().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional()
});

export async function GET() {
  try {
    await requireAdmin();
    const rows = await prisma.attribute.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
    return Response.json({ items: rows.map(serializeAttribute) });
  } catch (error) {
    return jsonError(error.message || "Failed to load attributes", error.status || 500);
  }
}

export async function POST(request) {
  try {
    const session = await requireAdmin();
    const body = schema.parse(await request.json());
    const created = await prisma.attribute.create({
      data: {
        name: body.name.trim(),
        slug: slugify(body.slug || body.name),
        valuesJson: JSON.stringify((body.values || []).map((v) => String(v).trim()).filter(Boolean)),
        sortOrder: body.sortOrder ?? 0,
        status: body.status || "PUBLISHED"
      }
    });
    await writeAudit({ userId: session.user.id, action: "attribute.create", entity: "Attribute", entityId: created.id });
    return Response.json({ item: serializeAttribute(created) }, { status: 201 });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid attribute payload", 400);
    if (error?.code === "P2002") return jsonError("Attribute slug already exists", 409);
    return jsonError(error.message || "Failed to create attribute", error.status || 500);
  }
}

export async function PUT(request) {
  try {
    const session = await requireAdmin();
    const body = schema.parse(await request.json());
    if (!body.id) return jsonError("Attribute id is required", 400);
    const updated = await prisma.attribute.update({
      where: { id: body.id },
      data: {
        name: body.name.trim(),
        slug: slugify(body.slug || body.name),
        valuesJson: JSON.stringify((body.values || []).map((v) => String(v).trim()).filter(Boolean)),
        sortOrder: body.sortOrder ?? 0,
        status: body.status || "PUBLISHED"
      }
    });
    await writeAudit({ userId: session.user.id, action: "attribute.update", entity: "Attribute", entityId: updated.id });
    return Response.json({ item: serializeAttribute(updated) });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid attribute payload", 400);
    if (error?.code === "P2002") return jsonError("Attribute slug already exists", 409);
    return jsonError(error.message || "Failed to update attribute", error.status || 500);
  }
}

export async function DELETE(request) {
  try {
    const session = await requireAdmin();
    const id = String(new URL(request.url).searchParams.get("id") || "").trim();
    if (!id) return jsonError("Attribute id is required", 400);
    await prisma.attribute.delete({ where: { id } });
    await writeAudit({ userId: session.user.id, action: "attribute.delete", entity: "Attribute", entityId: id });
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error.message || "Failed to delete attribute", error.status || 500);
  }
}
