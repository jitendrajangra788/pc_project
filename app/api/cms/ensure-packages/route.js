import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, writeAudit } from "@/lib/cms";
import { ensureNestedPackagesOnSubServices } from "@/lib/sub-services";
import { revalidateCmsSubServices, revalidateCmsServices } from "@/lib/cms-revalidate";

/** Backfill nested Screen/Battery packages on Sub Categories that have none. */
export async function POST() {
  try {
    const session = await requireAdmin();
    const result = await ensureNestedPackagesOnSubServices();
    await writeAudit({
      userId: session.user.id,
      action: "cms.ensure-packages",
      entity: "SubService",
      meta: result
    });
    revalidateCmsSubServices();
    revalidateCmsServices();
    const sample = await prisma.subService.findMany({
      where: { name: { in: ["Screen", "Battery"] } },
      select: { id: true, name: true, packagesJson: true, service: { select: { name: true } } },
      take: 8
    });
    return Response.json({
      ok: true,
      ...result,
      sample: sample.map((row) => ({
        id: row.id,
        name: row.name,
        service: row.service?.name,
        packages: (() => {
          try {
            return JSON.parse(row.packagesJson || "[]").length;
          } catch {
            return 0;
          }
        })()
      }))
    });
  } catch (error) {
    return jsonError(error.message || "Ensure packages failed", error.status || 500);
  }
}
