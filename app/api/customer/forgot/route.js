import { z } from "zod";
import { jsonError } from "@/lib/cms";
import { dispatchOtp, isMsg91Configured, normalizeIndianMobile } from "@/lib/msg91";
import { getPrisma, isCmsDatabaseReady, publicDbError } from "@/lib/prisma";

const schema = z.object({
  phone: z.string().trim().min(10).max(15),
  resend: z.boolean().optional()
});

const lastSendByPhone = new Map();
const COOLDOWN_MS = 45 * 1000;

export async function POST(request) {
  try {
    if (!isMsg91Configured()) {
      return jsonError("OTP is not configured. Add MSG91 keys to enable forgot password.", 503);
    }
    const body = schema.parse(await request.json());
    const phone = normalizeIndianMobile(body.phone);
    if (!phone) return jsonError("Enter a valid 10-digit mobile number.", 400);

    if (!isCmsDatabaseReady()) {
      return jsonError("Password reset is unavailable right now.", 503);
    }

    const prisma = getPrisma();
    const existing = await prisma.customer.findUnique({ where: { phone } });
    if (!existing) {
      return jsonError("No account found for this phone number. Please sign up.", 404);
    }

    const now = Date.now();
    const last = lastSendByPhone.get(phone) || 0;
    if (now - last < COOLDOWN_MS) {
      const waitSec = Math.ceil((COOLDOWN_MS - (now - last)) / 1000);
      return jsonError(`Please wait ${waitSec}s before requesting another OTP.`, 429);
    }

    const result = await dispatchOtp(phone, { resend: Boolean(body.resend) });
    if (!result.ok) {
      return jsonError(result.error || "Could not send OTP.", 502);
    }

    lastSendByPhone.set(phone, now);
    return Response.json({
      ok: true,
      message: result.message || "OTP sent. Enter OTP and set a new password.",
      cooldownSec: Math.ceil(COOLDOWN_MS / 1000),
      ...(result.debugOtp ? { debugOtp: result.debugOtp } : {})
    });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Enter a valid mobile number.", 400);
    console.error("customer forgot failed", error);
    return jsonError(publicDbError(error, "Failed to start reset."), 503);
  }
}
