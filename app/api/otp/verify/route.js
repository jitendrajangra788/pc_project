import { z } from "zod";
import { jsonError } from "@/lib/cms";
import {
  createPhoneVerifyToken,
  isMsg91Configured,
  normalizeIndianMobile,
  verifyMsg91Otp
} from "@/lib/msg91";

const schema = z.object({
  phone: z.string().trim().min(10).max(15),
  otp: z.string().trim().min(4).max(9)
});

export async function POST(request) {
  try {
    if (!isMsg91Configured()) {
      return jsonError("OTP abhi available nahi hai. Password se Login / Sign up karein.", 503);
    }

    const body = schema.parse(await request.json());
    const phone = normalizeIndianMobile(body.phone);
    const otp = String(body.otp || "").replace(/\D/g, "");

    if (!phone) return jsonError("Enter a valid 10-digit mobile number.", 400);
    if (!/^\d{4,9}$/.test(otp)) return jsonError("Enter the OTP sent to your phone.", 400);

    const result = await verifyMsg91Otp(phone, otp);
    if (!result.ok) {
      const message = result.data?.message || "OTP verification failed.";
      return jsonError(String(message), 400);
    }

    const verifyToken = createPhoneVerifyToken(phone);
    return Response.json({
      ok: true,
      verified: true,
      phone,
      verifyToken,
      message: "Phone number verified."
    });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Enter phone and OTP.", 400);
    if (error?.code === "MSG91_NOT_CONFIGURED") {
      return jsonError("OTP abhi available nahi hai. Password se Login / Sign up karein.", 503);
    }
    console.error("otp verify failed", error);
    return jsonError("OTP verify nahi ho paya. Dubara try karein.", 500);
  }
}
