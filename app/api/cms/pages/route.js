import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, slugify, writeAudit } from "@/lib/cms";
import { serializeSitePage } from "@/lib/commerce";
import { revalidateCmsPages } from "@/lib/cms-revalidate";

const schema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).optional(),
  slug: z.string().optional().nullable(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
  h1: z.string().optional().nullable(),
  h2: z.string().optional().nullable(),
  h3: z.string().optional().nullable(),
  canonicalUrl: z.string().optional().nullable(),
  noIndex: z.boolean().optional(),
  schemaJson: z.string().optional().nullable()
});

export async function GET() {
  try {
    await requireAdmin();
    const rows = await prisma.page.findMany({
      include: { _count: { select: { sections: true } } },
      orderBy: [{ slug: "asc" }]
    });
    return Response.json({ items: rows.map(serializeSitePage) });
  } catch (error) {
    return jsonError(error.message || "Failed to load pages", error.status || 500);
  }
}

export async function PUT(request) {
  try {
    const session = await requireAdmin();
    const body = schema.parse(await request.json());
    const existing = await prisma.page.findUnique({ where: { id: body.id } });
    if (!existing) return jsonError("Page not found", 404);

    const nextSlug =
      existing.slug === "home"
        ? "home"
        : body.slug
          ? slugify(body.slug)
          : existing.slug;

    const updated = await prisma.page.update({
      where: { id: body.id },
      data: {
        title: body.title?.trim() || existing.title,
        slug: nextSlug,
        status: body.status || existing.status,
        seoTitle: body.seoTitle === undefined ? undefined : body.seoTitle || null,
        seoDescription: body.seoDescription === undefined ? undefined : body.seoDescription || null,
        h1: body.h1 === undefined ? undefined : body.h1 || null,
        h2: body.h2 === undefined ? undefined : body.h2 || null,
        h3: body.h3 === undefined ? undefined : body.h3 || null,
        canonicalUrl: body.canonicalUrl === undefined ? undefined : body.canonicalUrl || null,
        noIndex: body.noIndex === undefined ? undefined : Boolean(body.noIndex),
        schemaJson: body.schemaJson === undefined ? undefined : body.schemaJson || null,
        publishedAt:
          (body.status || existing.status) === "PUBLISHED"
            ? existing.publishedAt || new Date()
            : existing.publishedAt
      },
      include: { _count: { select: { sections: true } } }
    });

    await writeAudit({ userId: session.user.id, action: "page.update", entity: "Page", entityId: updated.id });
    revalidateCmsPages(updated.slug);
    return Response.json({ item: serializeSitePage(updated) });
  } catch (error) {
    if (error?.code === "P2002") return jsonError("That slug is already used", 400);
    if (error?.name === "ZodError") return jsonError("Invalid page payload", 400);
    return jsonError(error.message || "Failed to update page", error.status || 500);
  }
}
