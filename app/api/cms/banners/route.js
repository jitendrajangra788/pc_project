import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, writeAudit } from "@/lib/cms";
import { serializeBanner } from "@/lib/commerce";
import { revalidateCmsBanners } from "@/lib/cms-revalidate";

const schema = z.object({
  id: z.string().optional(),
  title: z.string().min(1),
  imageUrl: z.string().optional().nullable(),
  imageAlt: z.string().optional().nullable(),
  href: z.string().optional().nullable(),
  placement: z.string().optional(),
  sortOrder: z.number().int().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional()
});

export async function GET() {
  try {
    await requireAdmin();
    const rows = await prisma.banner.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }] });
    return Response.json({ items: rows.map(serializeBanner) });
  } catch (error) {
    return jsonError(error.message || "Failed to load banners", error.status || 500);
  }
}

export async function POST(request) {
  try {
    const session = await requireAdmin();
    const body = schema.parse(await request.json());
    const created = await prisma.banner.create({
      data: {
        title: body.title.trim(),
        imageUrl: body.imageUrl || null,
        imageAlt: body.imageAlt || null,
        href: body.href || null,
        placement: body.placement || "home",
        sortOrder: body.sortOrder ?? 0,
        status: body.status || "PUBLISHED"
      }
    });
    await writeAudit({ userId: session.user.id, action: "banner.create", entity: "Banner", entityId: created.id });
    if ((created.placement || "home") === "home") {
      try {
        const { syncHeroSlidesFromHomeBanners } = await import("@/lib/commerce");
        await syncHeroSlidesFromHomeBanners();
      } catch (syncError) {
        console.error("banner→hero sync failed", syncError);
      }
    }
    revalidateCmsBanners();
    return Response.json({ item: serializeBanner(created) }, { status: 201 });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid banner payload", 400);
    return jsonError(error.message || "Failed to create banner", error.status || 500);
  }
}

export async function PUT(request) {
  try {
    const session = await requireAdmin();
    const body = schema.parse(await request.json());
    if (!body.id) return jsonError("Banner id is required", 400);
    const updated = await prisma.banner.update({
      where: { id: body.id },
      data: {
        title: body.title.trim(),
        imageUrl: body.imageUrl === undefined ? undefined : body.imageUrl || null,
        imageAlt: body.imageAlt === undefined ? undefined : body.imageAlt || null,
        href: body.href === undefined ? undefined : body.href || null,
        placement: body.placement || "home",
        sortOrder: body.sortOrder ?? 0,
        status: body.status || "PUBLISHED"
      }
    });
    await writeAudit({ userId: session.user.id, action: "banner.update", entity: "Banner", entityId: updated.id });
    if ((updated.placement || "home") === "home") {
      try {
        const { syncHeroSlidesFromHomeBanners } = await import("@/lib/commerce");
        await syncHeroSlidesFromHomeBanners();
      } catch (syncError) {
        console.error("banner→hero sync failed", syncError);
      }
    }
    revalidateCmsBanners();
    return Response.json({ item: serializeBanner(updated) });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid banner payload", 400);
    return jsonError(error.message || "Failed to update banner", error.status || 500);
  }
}

export async function DELETE(request) {
  try {
    const session = await requireAdmin();
    const id = String(new URL(request.url).searchParams.get("id") || "").trim();
    if (!id) return jsonError("Banner id is required", 400);
    const existing = await prisma.banner.findUnique({ where: { id } });
    if (!existing) return jsonError("Banner not found", 404);
    await prisma.banner.delete({ where: { id } });
    await writeAudit({
      userId: session.user.id,
      action: "banner.delete",
      entity: "Banner",
      entityId: id,
      meta: { title: existing.title, placement: existing.placement }
    });
    // Always sync hero slides (empty list clears live hero) so deleted banners stay deleted.
    if ((existing.placement || "home") === "home") {
      try {
        const { syncHeroSlidesFromHomeBanners } = await import("@/lib/commerce");
        await syncHeroSlidesFromHomeBanners();
      } catch (syncError) {
        console.error("banner→hero sync failed", syncError);
      }
    }
    revalidateCmsBanners();
    return Response.json({ ok: true, deletedId: id });
  } catch (error) {
    return jsonError(error.message || "Failed to delete banner", error.status || 500);
  }
}
