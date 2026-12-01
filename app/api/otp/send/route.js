import { z } from "zod";
import { jsonError } from "@/lib/cms";
import {
  isMsg91Configured,
  normalizeIndianMobile,
  resendMsg91Otp,
  sendMsg91Otp
} from "@/lib/msg91";

const schema = z.object({
  phone: z.string().trim().min(10).max(15),
  resend: z.boolean().optional()
});

const lastSendByPhone = new Map();
const COOLDOWN_MS = 45 * 1000;

export async function POST(request) {
  try {
    if (!isMsg91Configured()) {
      return jsonError("MSG91 is not configured. Add MSG91_AUTH_KEY and MSG91_TEMPLATE_ID.", 503);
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

    // Prefer a fresh Send OTP. MSG91 retry fails with "No OTP request found..."
    // when no active session exists, so fall back to send on retry errors.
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
      const message =
        result.data?.message ||
        (body.resend ? "Could not resend OTP." : "Could not send OTP.");
      return jsonError(String(message), 502);
    }

    lastSendByPhone.set(phone, now);
    return Response.json({
      ok: true,
      message: body.resend || retryMiss ? "OTP resent." : "OTP sent to your mobile.",
      cooldownSec: Math.ceil(COOLDOWN_MS / 1000)
    });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Enter a valid mobile number.", 400);
    if (error?.code === "MSG91_NOT_CONFIGURED") {
      return jsonError("MSG91 is not configured.", 503);
    }
    console.error("otp send failed", error);
    return jsonError(error.message || "Failed to send OTP", 500);
  }
}
