import { z } from "zod";
import { jsonError } from "@/lib/cms";
import { dispatchOtp, isMsg91Configured, normalizeIndianMobile } from "@/lib/msg91";

const schema = z.object({
  phone: z.string().trim().min(10).max(15),
  resend: z.boolean().optional()
});

const lastSendByPhone = new Map();
const COOLDOWN_MS = 45 * 1000;

export async function POST(request) {
  try {
    if (!isMsg91Configured()) {
      return jsonError("OTP abhi available nahi hai. Password se Login / Sign up karein.", 503);
    }

    const body = schema.parse(await request.json());
    const phone = normalizeIndianMobile(body.phone);
    if (!phone) return jsonError("Enter a valid 10-digit mobile number.", 400);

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
      message: result.message || (body.resend ? "OTP resent." : "OTP sent to your mobile."),
      cooldownSec: Math.ceil(COOLDOWN_MS / 1000),
      ...(result.debugOtp ? { debugOtp: result.debugOtp } : {})
    });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Enter a valid mobile number.", 400);
    if (error?.code === "MSG91_NOT_CONFIGURED") {
      return jsonError("OTP abhi available nahi hai. Password se Login / Sign up karein.", 503);
    }
    console.error("otp send failed", error);
    return jsonError("OTP send nahi ho paya. Thodi der baad try karein.", 500);
  }
}
