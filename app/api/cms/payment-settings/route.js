import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, writeAudit } from "@/lib/cms";
import { ensurePaymentSettings, serializePaymentSettings } from "@/lib/commerce";

const schema = z.object({
  provider: z.string().optional(),
  keyId: z.string().optional().nullable(),
  keySecret: z.string().optional().nullable(),
  webhookSecret: z.string().optional().nullable(),
  enabled: z.boolean().optional(),
  testMode: z.boolean().optional()
});

export async function GET() {
  try {
    await requireAdmin();
    const row = await ensurePaymentSettings();
    return Response.json({ item: serializePaymentSettings(row) });
  } catch (error) {
    return jsonError(error.message || "Failed to load payment settings", error.status || 500);
  }
}

export async function PUT(request) {
  try {
    const session = await requireAdmin();
    const body = schema.parse(await request.json());
    await ensurePaymentSettings();
    const updated = await prisma.paymentSettings.update({
      where: { id: "default" },
      data: {
        provider: body.provider,
        keyId: body.keyId === undefined ? undefined : body.keyId || null,
        keySecret: body.keySecret === undefined ? undefined : body.keySecret || null,
        webhookSecret: body.webhookSecret === undefined ? undefined : body.webhookSecret || null,
        enabled: body.enabled,
        testMode: body.testMode
      }
    });
    await writeAudit({ userId: session.user.id, action: "paymentSettings.update", entity: "PaymentSettings", entityId: "default" });
    return Response.json({ item: serializePaymentSettings(updated) });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid settings payload", 400);
    return jsonError(error.message || "Failed to save payment settings", error.status || 500);
  }
}
