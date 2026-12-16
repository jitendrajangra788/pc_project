import { z } from "zod";
import { jsonError } from "@/lib/cms";
import {
  hashCustomerPassword,
  publicCustomer,
  validatePassword
} from "@/lib/customer-auth";
import { jsonWithCustomerSession } from "@/lib/customer-session";
import { isMsg91Configured, normalizeIndianMobile, verifyMsg91Otp } from "@/lib/msg91";
import { getPrisma, isCmsDatabaseReady, publicDbError } from "@/lib/prisma";

const schema = z.object({
  phone: z.string().trim().min(10).max(15),
  otp: z.string().trim().min(4).max(9),
  password: z.string().min(6).max(72)
});

export async function POST(request) {
  try {
    if (!isCmsDatabaseReady()) {
      return jsonError(
        "Password reset abhi available nahi hai. Login try karein, ya thodi der baad dubara try karein.",
        503
      );
    }
    if (!isMsg91Configured()) {
      return jsonError(
        "OTP reset abhi available nahi hai. Login try karein (phone + password), ya SKYPC se contact karein.",
        503
      );
    }

    const body = schema.parse(await request.json());
    const phone = normalizeIndianMobile(body.phone);
    const otp = String(body.otp || "").replace(/\D/g, "");
    const password = String(body.password || "");

    if (!phone) return jsonError("Enter a valid 10-digit mobile number.", 400);
    if (!/^\d{4,9}$/.test(otp)) return jsonError("Enter the OTP sent to your phone.", 400);
    const passError = validatePassword(password);
    if (passError) return jsonError(passError, 400);

    const result = await verifyMsg91Otp(phone, otp);
    if (!result.ok) {
      return jsonError(String(result.data?.message || "OTP verification failed."), 400);
    }

    const prisma = getPrisma();
    const existing = await prisma.customer.findUnique({ where: { phone } });
    if (!existing) {
      return jsonError("No account found for this phone number. Please sign up.", 404);
    }

    const passwordHash = await hashCustomerPassword(password);
    const customer = await prisma.customer.update({
      where: { phone },
      data: {
        passwordHash,
        lastLogin: new Date()
      }
    });

    const sessionCustomer = publicCustomer(customer);
    return jsonWithCustomerSession({
      ok: true,
      customer: sessionCustomer,
      message: "Password updated. You are logged in."
    }, sessionCustomer);
  } catch (error) {
    if (error?.name === "ZodError") {
      return jsonError("Enter phone, OTP and new password.", 400);
    }
    console.error("customer reset password failed", error);
    return jsonError(publicDbError(error, "Failed to reset password."), 503);
  }
}
