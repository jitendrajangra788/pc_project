import { z } from "zod";
import { jsonError } from "@/lib/cms";
import { isMsg91Configured, normalizeIndianMobile, resendMsg91Otp, sendMsg91Otp } from "@/lib/msg91";
import { getPrisma, isCmsDatabaseReady } from "@/lib/prisma";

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

    if (isCmsDatabaseReady()) {
      const prisma = getPrisma();
      const existing = await prisma.customer.findUnique({ where: { phone } });
      if (!existing) {
        // Same response to avoid phone enumeration
        return Response.json({
          ok: true,
          message: "If this number is registered, an OTP has been sent.",
          cooldownSec: Math.ceil(COOLDOWN_MS / 1000)
        });
      }
    }

    const now = Date.now();
    const last = lastSendByPhone.get(phone) || 0;
    if (now - last < COOLDOWN_MS) {
      const waitSec = Math.ceil((COOLDOWN_MS - (now - last)) / 1000);
      return jsonError(`Please wait ${waitSec}s before requesting another OTP.`, 429);
    }

    let result = body.resend
      ? await resendMsg91Otp(phone)
      : await sendMsg91Otp(phone, { otpLength: 4, otpExpiry: 5 });

    const retryMiss =
      body.resend &&
      !result.ok &&
      /no otp request found/i.test(String(result.data?.message || ""));
    if (retryMiss) {
      result = await sendMsg91Otp(phone, { otpLength: 4, otpExpiry: 5 });
    }
    if (!result.ok) {
      return jsonError(String(result.data?.message || "Could not send OTP."), 502);
    }

    lastSendByPhone.set(phone, now);
    return Response.json({
      ok: true,
      message: "OTP sent. Enter OTP and set a new password.",
      cooldownSec: Math.ceil(COOLDOWN_MS / 1000)
    });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Enter a valid mobile number.", 400);
    console.error("customer forgot failed", error);
    return jsonError(error.message || "Failed to start reset", 500);
  }
}
