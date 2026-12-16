import { z } from "zod";
import { jsonError } from "@/lib/cms";
import { normalizeIndianMobile } from "@/lib/msg91";
import { getPrisma, isCmsDatabaseReady, publicDbError } from "@/lib/prisma";

const schema = z.object({
  phone: z.string().trim().min(10).max(15)
});

export async function POST(request) {
  try {
    const body = schema.parse(await request.json());
    const phone = normalizeIndianMobile(body.phone);
    if (!phone) return jsonError("Enter a valid 10-digit mobile number.", 400);

    if (!isCmsDatabaseReady()) {
      return Response.json({
        ok: true,
        exists: false,
        unavailable: true
      });
    }

    const prisma = getPrisma();
    let existing = null;
    try {
      existing = await prisma.customer.findUnique({
        where: { phone },
        select: { id: true, passwordHash: true, name: true }
      });
    } catch (error) {
      console.warn("check-phone db skipped", error?.message || error);
      return Response.json({
        ok: true,
        exists: false,
        unavailable: true
      });
    }

    const exists = Boolean(existing?.passwordHash || existing?.id);
    return Response.json({
      ok: true,
      exists,
      hasPassword: Boolean(existing?.passwordHash),
      message: exists
        ? "Already signed up on this number. Please login."
        : ""
    });
  } catch (error) {
    if (error?.name === "ZodError") {
      return jsonError("Enter a valid 10-digit mobile number.", 400);
    }
    return jsonError(publicDbError(error, "Could not check phone number."), 503);
  }
}
