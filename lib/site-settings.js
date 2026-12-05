import { prisma } from "./prisma";
import { parseJson } from "./cms";
import { DEFAULT_ROBOTS_TXT } from "./seo-automation";

export function serializeSiteSettings(row) {
  if (!row) return null;
  return {
    id: row.id,
    phone: row.phone || "",
    whatsapp: row.whatsapp || "",
    email: row.email || "",
    address: row.address || "",
    social: parseJson(row.socialJson, {}),
    seoTitle: row.seoTitle || "",
    seoDescription: row.seoDescription || "",
    robotsTxt: row.robotsTxt || DEFAULT_ROBOTS_TXT,
    ga4MeasurementId: row.ga4MeasurementId || "",
    gtmContainerId: row.gtmContainerId || "",
    googleSiteVerification: row.googleSiteVerification || "",
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null
  };
}

export async function ensureSiteSettings() {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return null;

    const existing = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    if (existing) {
      if (!existing.robotsTxt) {
        return prisma.siteSettings.update({
          where: { id: "default" },
          data: { robotsTxt: DEFAULT_ROBOTS_TXT }
        });
      }
      return existing;
    }

    return prisma.siteSettings.create({
      data: {
        id: "default",
        phone: "919024683436",
        whatsapp: "919024683436",
        email: "support@skypc.in",
        address: "Durgapura, Jaipur",
        socialJson: JSON.stringify({
          facebook: "https://www.facebook.com/skypc365/",
          instagram: "https://www.instagram.com/skypc365",
          youtube: "https://www.youtube.com/@skypc365"
        }),
        seoTitle: "On-Site Laptop, Computer & Printer Repair in Jaipur | SKYPC",
        seoDescription:
          "SKYPC in Durgapura, Jaipur: computer, laptop, Apple, printer, CCTV, Wi-Fi and AMC. Call +91 90246 83436.",
        robotsTxt: DEFAULT_ROBOTS_TXT,
        ga4MeasurementId: "",
        gtmContainerId: "",
        googleSiteVerification: ""
      }
    });
  } catch (error) {
    console.error("site settings ensure failed", error);
    return null;
  }
}
