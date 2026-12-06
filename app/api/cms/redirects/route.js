import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, writeAudit } from "@/lib/cms";
import { normalizeRedirectPath, serializeRedirect } from "@/lib/seo-automation";
import { revalidateCmsRedirects } from "@/lib/cms-revalidate";

const schema = z.object({
  id: z.string().optional(),
  fromPath: z.string().min(1),
  toPath: z.string().min(1),
  statusCode: z.number().int().optional(),
  enabled: z.boolean().optional(),
  note: z.string().optional().nullable()
});

export async function GET() {
  try {
    await requireAdmin();
    const rows = await prisma.redirect.findMany({ orderBy: { updatedAt: "desc" } });
    return Response.json({ items: rows.map(serializeRedirect) });
  } catch (error) {
    return jsonError(error.message || "Failed to load redirects", error.status || 500);
  }
}

export async function POST(request) {
  try {
    const session = await requireAdmin();
    const body = schema.parse(await request.json());
    const fromPath = normalizeRedirectPath(body.fromPath);
    const toPath = normalizeRedirectPath(body.toPath);
    if (!fromPath || !toPath) return jsonError("From and To paths are required", 400);
    if (fromPath === toPath) return jsonError("From and To cannot be the same", 400);

    const created = await prisma.redirect.create({
      data: {
        fromPath,
        toPath,
        statusCode: body.statusCode === 302 ? 302 : 301,
        enabled: body.enabled !== false,
        note: body.note || null
      }
    });
    await writeAudit({ userId: session.user.id, action: "redirect.create", entity: "Redirect", entityId: created.id });
    revalidateCmsRedirects();
    return Response.json({ item: serializeRedirect(created) }, { status: 201 });
  } catch (error) {
    if (error?.code === "P2002") return jsonError("That Old URL already has a redirect", 400);
    if (error?.name === "ZodError") return jsonError("Invalid redirect payload", 400);
    return jsonError(error.message || "Failed to create redirect", error.status || 500);
  }
}

export async function PUT(request) {
  try {
    const session = await requireAdmin();
    const body = schema.parse(await request.json());
    if (!body.id) return jsonError("Redirect id is required", 400);
    const fromPath = normalizeRedirectPath(body.fromPath);
    const toPath = normalizeRedirectPath(body.toPath);
    if (!fromPath || !toPath) return jsonError("From and To paths are required", 400);

    const updated = await prisma.redirect.update({
      where: { id: body.id },
      data: {
        fromPath,
        toPath,
        statusCode: body.statusCode === 302 ? 302 : 301,
        enabled: body.enabled !== false,
        note: body.note === undefined ? undefined : body.note || null
      }
    });
    await writeAudit({ userId: session.user.id, action: "redirect.update", entity: "Redirect", entityId: updated.id });
    revalidateCmsRedirects();
    return Response.json({ item: serializeRedirect(updated) });
  } catch (error) {
    if (error?.code === "P2002") return jsonError("That Old URL already has a redirect", 400);
    if (error?.name === "ZodError") return jsonError("Invalid redirect payload", 400);
    return jsonError(error.message || "Failed to update redirect", error.status || 500);
  }
}

export async function DELETE(request) {
  try {
    const session = await requireAdmin();
    const id = String(new URL(request.url).searchParams.get("id") || "").trim();
    if (!id) return jsonError("Redirect id is required", 400);
    await prisma.redirect.delete({ where: { id } });
    await writeAudit({ userId: session.user.id, action: "redirect.delete", entity: "Redirect", entityId: id });
    revalidateCmsRedirects();
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error.message || "Failed to delete redirect", error.status || 500);
  }
}
