import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, writeAudit } from "@/lib/cms";
import { revalidateCmsSettings } from "@/lib/cms-revalidate";
import { ensureSiteSettings, serializeSiteSettings } from "@/lib/site-settings";

const schema = z.object({
  phone: z.string().max(32).optional(),
  whatsapp: z.string().max(32).optional(),
  email: z.string().max(120).optional().nullable(),
  address: z.string().max(240).optional().nullable(),
  social: z
    .object({
      facebook: z.string().max(240).optional(),
      instagram: z.string().max(240).optional(),
      youtube: z.string().max(240).optional()
    })
    .optional(),
  seoTitle: z.string().max(160).optional().nullable(),
  seoDescription: z.string().max(320).optional().nullable(),
  robotsTxt: z.string().max(12000).optional().nullable(),
  ga4MeasurementId: z.string().max(40).optional().nullable(),
  gtmContainerId: z.string().max(40).optional().nullable(),
  googleSiteVerification: z.string().max(120).optional().nullable()
});

export async function GET() {
  try {
    await requireAdmin();
    const row = await ensureSiteSettings();
    return Response.json({ item: serializeSiteSettings(row) });
  } catch (error) {
    return jsonError(error.message || "Failed to load settings", error.status || 500);
  }
}

export async function PUT(request) {
  try {
    const session = await requireAdmin();
    const body = schema.parse(await request.json());
    await ensureSiteSettings();

    const row = await prisma.siteSettings.update({
      where: { id: "default" },
      data: {
        phone: body.phone ?? undefined,
        whatsapp: body.whatsapp ?? undefined,
        email: body.email === undefined ? undefined : body.email || null,
        address: body.address === undefined ? undefined : body.address || null,
        socialJson: body.social ? JSON.stringify(body.social) : undefined,
        seoTitle: body.seoTitle === undefined ? undefined : body.seoTitle || null,
        seoDescription: body.seoDescription === undefined ? undefined : body.seoDescription || null,
        robotsTxt: body.robotsTxt === undefined ? undefined : body.robotsTxt || null,
        ga4MeasurementId: body.ga4MeasurementId === undefined ? undefined : body.ga4MeasurementId || null,
        gtmContainerId: body.gtmContainerId === undefined ? undefined : body.gtmContainerId || null,
        googleSiteVerification:
          body.googleSiteVerification === undefined ? undefined : body.googleSiteVerification || null
      }
    });

    await writeAudit({
      userId: session.user.id,
      action: "settings.update",
      entity: "SiteSettings",
      entityId: "default"
    });
    revalidateCmsSettings();

    return Response.json({ item: serializeSiteSettings(row) });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid settings payload", 400);
    return jsonError(error.message || "Failed to save settings", error.status || 500);
  }
}
