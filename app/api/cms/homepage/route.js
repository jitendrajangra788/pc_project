import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, writeAudit } from "@/lib/cms";
import { ensureHomepage, serializeHomepage } from "@/lib/homepage";
import { revalidateCmsHome } from "@/lib/cms-revalidate";

const sectionSchema = z.object({
  id: z.string().optional(),
  type: z.string().min(2),
  title: z.string().optional().nullable(),
  visible: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  content: z.any().optional()
});

const saveSchema = z.object({
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
  h1: z.string().optional().nullable(),
  h2: z.string().optional().nullable(),
  h3: z.string().optional().nullable(),
  canonicalUrl: z.string().optional().nullable(),
  noIndex: z.boolean().optional(),
  schemaJson: z.string().optional().nullable(),
  sections: z.array(sectionSchema).min(1),
  asDraft: z.boolean().optional(),
  publish: z.boolean().optional()
});

function isTempId(id) {
  return !id || String(id).startsWith("temp-");
}

export async function GET() {
  try {
    await requireAdmin();
    const page = await ensureHomepage();
    return Response.json({ page: serializeHomepage(page) });
  } catch (error) {
    return jsonError(error.message || "Failed to load homepage", error.status || 500);
  }
}

export async function PUT(request) {
  try {
    const session = await requireAdmin();
    const body = saveSchema.parse(await request.json());
    const page = await ensureHomepage();

    const shouldPublish = body.publish === true;

    await prisma.$transaction(async (tx) => {
      await tx.page.update({
        where: { id: page.id },
        data: {
          seoTitle: body.seoTitle || null,
          seoDescription: body.seoDescription || null,
          h1: body.h1 || null,
          h2: body.h2 || null,
          h3: body.h3 || null,
          canonicalUrl: body.canonicalUrl || null,
          noIndex: Boolean(body.noIndex),
          schemaJson: body.schemaJson || null,
          // Save draft must not unpublish a live homepage — only Publish flips status.
          ...(shouldPublish
            ? { status: "PUBLISHED", publishedAt: new Date() }
            : {})
        }
      });

      const keepIds = body.sections.map((section) => section.id).filter((id) => id && !isTempId(id));
      if (keepIds.length) {
        await tx.pageSection.deleteMany({
          where: {
            pageId: page.id,
            id: { notIn: keepIds }
          }
        });
      } else {
        await tx.pageSection.deleteMany({ where: { pageId: page.id } });
      }

      for (const [index, section] of body.sections.entries()) {
        const data = {
          type: section.type,
          title: section.title || null,
          visible: section.visible ?? true,
          sortOrder: section.sortOrder ?? index + 1,
          contentJson: JSON.stringify(section.content || {})
        };

        if (!isTempId(section.id)) {
          const exists = page.sections.some((row) => row.id === section.id);
          if (exists) {
            await tx.pageSection.update({
              where: { id: section.id },
              data
            });
            continue;
          }
        }

        await tx.pageSection.create({
          data: {
            pageId: page.id,
            ...data
          }
        });
      }

      if (shouldPublish) {
        const snapshot = {
          seoTitle: body.seoTitle || null,
          seoDescription: body.seoDescription || null,
          h1: body.h1 || null,
          h2: body.h2 || null,
          h3: body.h3 || null,
          canonicalUrl: body.canonicalUrl || null,
          noIndex: Boolean(body.noIndex),
          schemaJson: body.schemaJson || null,
          sections: body.sections
        };
        await tx.pageRevision.create({
          data: {
            pageId: page.id,
            snapshotJson: JSON.stringify(snapshot),
            note: "Published homepage",
            createdBy: session.user.id
          }
        });
      }
    });

    const fresh = await ensureHomepage();
    if (shouldPublish) {
      try {
        const { syncHomeBannersFromHeroSlides } = await import("@/lib/commerce");
        const { parseJson } = await import("@/lib/cms");
        const hero = (fresh.sections || []).find((row) => row.type === "hero");
        const content = parseJson(hero?.contentJson, {});
        // Force replace so live hero matches Homepage Builder after Publish.
        await syncHomeBannersFromHeroSlides(content?.slides || [], { force: true });
      } catch (syncError) {
        console.error("homepage banner sync failed", syncError);
      }
    }
    await writeAudit({
      userId: session.user.id,
      action: shouldPublish ? "homepage.publish" : "homepage.save",
      entity: "Page",
      entityId: page.id,
      meta: { status: fresh.status, sections: body.sections.length }
    });
    revalidateCmsHome();

    return Response.json({ page: serializeHomepage(fresh) });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid homepage payload", 400);
    return jsonError(error.message || "Failed to save homepage", error.status || 500);
  }
}

export async function POST(request) {
  try {
    const session = await requireAdmin();
    const body = await request.json().catch(() => ({}));
    const action = String(body.action || "publish");
    const page = await ensureHomepage();

    if (action === "publish") {
      const snapshot = serializeHomepage(page);
      await prisma.pageRevision.create({
        data: {
          pageId: page.id,
          snapshotJson: JSON.stringify(snapshot),
          note: "Published homepage",
          createdBy: session.user.id
        }
      });
      const updated = await prisma.page.update({
        where: { id: page.id },
        data: {
          status: "PUBLISHED",
          publishedAt: new Date()
        },
        include: { sections: { orderBy: { sortOrder: "asc" } } }
      });
      try {
        const { syncHomeBannersFromHeroSlides } = await import("@/lib/commerce");
        const { parseJson } = await import("@/lib/cms");
        const hero = (updated.sections || []).find((row) => row.type === "hero");
        const content = parseJson(hero?.contentJson, {});
        await syncHomeBannersFromHeroSlides(content?.slides || [], { force: true });
      } catch (syncError) {
        console.error("homepage banner sync failed", syncError);
      }
      await writeAudit({
        userId: session.user.id,
        action: "homepage.publish",
        entity: "Page",
        entityId: page.id
      });
      revalidateCmsHome();
      return Response.json({ page: serializeHomepage(updated) });
    }

    if (action === "unpublish") {
      const updated = await prisma.page.update({
        where: { id: page.id },
        data: { status: "DRAFT" },
        include: { sections: { orderBy: { sortOrder: "asc" } } }
      });
      await writeAudit({
        userId: session.user.id,
        action: "homepage.unpublish",
        entity: "Page",
        entityId: page.id
      });
      revalidateCmsHome();
      return Response.json({ page: serializeHomepage(updated) });
    }

    return jsonError("Unknown action", 400);
  } catch (error) {
    return jsonError(error.message || "Failed to update homepage status", error.status || 500);
  }
}
