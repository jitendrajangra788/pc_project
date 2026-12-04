import { z } from "zod";
import { jsonError } from "@/lib/cms";
import {
  publicCustomer,
  validatePassword,
  verifyCustomerPassword
} from "@/lib/customer-auth";
import { writeCustomerSessionCookie } from "@/lib/customer-session";
import {
  assertPhoneVerifyToken,
  isMsg91Configured,
  normalizeIndianMobile,
  verifyMsg91Otp
} from "@/lib/msg91";
import { getPrisma, isCmsDatabaseReady, publicDbError } from "@/lib/prisma";

const schema = z.object({
  phone: z.string().trim().min(10).max(15),
  password: z.string().min(6).max(72).optional(),
  otp: z.string().trim().min(4).max(9).optional(),
  verifyToken: z.string().trim().optional(),
  name: z.string().trim().max(80).optional()
});

export async function POST(request) {
  try {
    const body = schema.parse(await request.json());
    const phone = normalizeIndianMobile(body.phone);
    const password = String(body.password || "");
    const name = String(body.name || "").trim();
    const otp = String(body.otp || "").replace(/\D/g, "");
    const verifyToken = String(body.verifyToken || "").trim();

    if (!phone) return jsonError("Enter a valid 10-digit mobile number.", 400);

    if (!isCmsDatabaseReady()) {
      return jsonError("Login is unavailable right now.", 503);
    }
    const prisma = getPrisma();
    const existing = await prisma.customer.findUnique({ where: { phone } });

    // Preferred: phone (user id) + password
    if (password) {
      const passError = validatePassword(password);
      if (passError) return jsonError(passError, 400);
      if (!existing?.passwordHash) {
        return jsonError("No password account found. Please sign up first.", 404);
      }
      const ok = await verifyCustomerPassword(password, existing.passwordHash);
      if (!ok) return jsonError("Wrong phone or password.", 401);

      const customer = await prisma.customer.update({
        where: { phone },
        data: { lastLogin: new Date() }
      });
      const sessionCustomer = publicCustomer(customer);
      await writeCustomerSessionCookie(sessionCustomer);
      return Response.json({
        ok: true,
        isNew: false,
        needsName: !sessionCustomer.name,
        customer: sessionCustomer,
        message: sessionCustomer.name
          ? `Welcome back, ${sessionCustomer.name}`
          : "Welcome back"
      });
    }

    // Fallback: OTP login (for forgot-password style quick access / legacy)
    const otpConfigured = isMsg91Configured();
    if (otpConfigured) {
      let verified = false;
      if (otp && /^\d{4,9}$/.test(otp)) {
        const result = await verifyMsg91Otp(phone, otp);
        if (!result.ok) {
          return jsonError(String(result.data?.message || "OTP verification failed."), 400);
        }
        verified = true;
      } else if (verifyToken && assertPhoneVerifyToken(verifyToken, phone)) {
        verified = true;
      }
      if (!verified) {
        return jsonError("Enter password, or verify with OTP.", 400);
      }
    } else if (!otp && !verifyToken) {
      return jsonError("Enter your password to login.", 400);
    }

    let isNew = !existing;
    const customer = existing
      ? await prisma.customer.update({
          where: { phone },
          data: {
            name: name || existing.name || null,
            lastLogin: new Date()
          }
        })
      : await prisma.customer.create({
          data: {
            phone,
            name: name || null,
            lastLogin: new Date()
          }
        });

    const sessionCustomer = publicCustomer(customer);
    await writeCustomerSessionCookie(sessionCustomer);
    return Response.json({
      ok: true,
      isNew,
      needsName: !sessionCustomer.name,
      needsPassword: !customer.passwordHash,
      customer: sessionCustomer,
      message: isNew
        ? "Welcome to SKYPC"
        : sessionCustomer.name
          ? `Welcome back, ${sessionCustomer.name}`
          : "Welcome back"
    });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Enter phone and password.", 400);
    if (error?.code === "MSG91_NOT_CONFIGURED") {
      return jsonError("MSG91 is not configured.", 503);
    }
    console.error("customer login failed", error);
    return jsonError(error.message || "Login failed", 500);
  }
}
