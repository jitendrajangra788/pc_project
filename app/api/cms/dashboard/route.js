import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin } from "@/lib/cms";

export async function GET() {
  try {
    await requireAdmin();

    const [services, bookingsNew, bookingsTotal, faqs, pages, media, logs, recentBookings] =
      await Promise.all([
        prisma.service.count({ where: { status: "PUBLISHED" } }),
        prisma.booking.count({ where: { status: "NEW" } }),
        prisma.booking.count(),
        prisma.faq.count({ where: { status: "PUBLISHED" } }),
        prisma.page.count(),
        prisma.mediaAsset.count(),
        prisma.auditLog.findMany({
          take: 8,
          orderBy: { createdAt: "desc" },
          include: { user: { select: { name: true, email: true } } }
        }),
        prisma.booking.findMany({
          take: 6,
          orderBy: { createdAt: "desc" }
        })
      ]);

    const home = await prisma.page.findUnique({ where: { slug: "home" } });

    return Response.json({
      stats: {
        services,
        bookingsNew,
        bookingsTotal,
        faqs,
        pages,
        media
      },
      publishing: {
        homepage: home?.status || "DRAFT",
        publishedAt: home?.publishedAt || null
      },
      recentBookings,
      recentChanges: logs
    });
  } catch (error) {
    return jsonError(error.message || "Failed to load dashboard", error.status || 500);
  }
}
