import { z } from "zod";
import { jsonError } from "@/lib/cms";
import {
  publicCustomer,
  validatePassword,
  verifyCustomerPassword
} from "@/lib/customer-auth";
import { jsonWithCustomerSession } from "@/lib/customer-session";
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

function isDbUnavailable(error) {
  const message = String(error?.message || error || "");
  const status = Number(error?.status || error?.statusCode || 0);
  return (
    status === 402 ||
    /exceeded its limits/i.test(message) ||
    /HTTP status 402/i.test(message) ||
    /payment required/i.test(message) ||
    /quota/i.test(message) ||
    /can't reach database server/i.test(message) ||
    /P1001/i.test(message) ||
    error?.code === "P1001"
  );
}

/** Booking can continue when Neon is over quota — session is phone-linked only. */
function offlineLoginResponse(phone, name) {
  const sessionCustomer = publicCustomer({
    id: "offline",
    phone,
    name: name || ""
  });
  return jsonWithCustomerSession(
    {
      ok: true,
      offline: true,
      isNew: false,
      needsName: !sessionCustomer.name,
      customer: sessionCustomer,
      message: sessionCustomer.name
        ? `Welcome back, ${sessionCustomer.name}`
        : "Welcome back"
    },
    sessionCustomer
  );
}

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
      if (password) {
        const passError = validatePassword(password);
        if (passError) return jsonError(passError, 400);
        return offlineLoginResponse(phone, name);
      }
      return jsonError("Login is unavailable right now.", 503);
    }

    const prisma = getPrisma();
    let existing = null;
    try {
      existing = await prisma.customer.findUnique({ where: { phone } });
    } catch (error) {
      if (isDbUnavailable(error) && password) {
        const passError = validatePassword(password);
        if (passError) return jsonError(passError, 400);
        console.warn("customer login offline fallback", error?.message || error);
        return offlineLoginResponse(phone, name);
      }
      throw error;
    }

    // Preferred: phone (user id) + password
    if (password) {
      const passError = validatePassword(password);
      if (passError) return jsonError(passError, 400);
      if (!existing?.passwordHash) {
        return jsonError("No password account found. Please sign up first.", 404);
      }
      const ok = await verifyCustomerPassword(password, existing.passwordHash);
      if (!ok) return jsonError("Wrong phone or password.", 401);

      let customer = existing;
      try {
        customer = await prisma.customer.update({
          where: { phone },
          data: { lastLogin: new Date() }
        });
      } catch (error) {
        if (!isDbUnavailable(error)) throw error;
        console.warn("customer lastLogin skip", error?.message || error);
      }
      const sessionCustomer = publicCustomer(customer);
      return jsonWithCustomerSession(
        {
          ok: true,
          isNew: false,
          needsName: !sessionCustomer.name,
          customer: sessionCustomer,
          message: sessionCustomer.name
            ? `Welcome back, ${sessionCustomer.name}`
            : "Welcome back"
        },
        sessionCustomer
      );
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
    let customer;
    try {
      customer = existing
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
    } catch (error) {
      if (isDbUnavailable(error)) {
        console.warn("customer otp login offline fallback", error?.message || error);
        return offlineLoginResponse(phone, name);
      }
      throw error;
    }

    const sessionCustomer = publicCustomer(customer);
    return jsonWithCustomerSession(
      {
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
      },
      sessionCustomer
    );
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Enter phone and password.", 400);
    if (error?.code === "MSG91_NOT_CONFIGURED") {
      return jsonError("MSG91 is not configured.", 503);
    }
    console.error("customer login failed", error);
    return jsonError(publicDbError(error, "Login failed. Please try again."), 503);
  }
}
