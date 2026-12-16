import { z } from "zod";
import { jsonError } from "@/lib/cms";
import {
  hashCustomerPassword,
  normalizeSignupFields,
  publicCustomer,
  validateEmail,
  validatePassword,
  validatePincode
} from "@/lib/customer-auth";
import { jsonWithCustomerSession } from "@/lib/customer-session";
import {
  assertPhoneVerifyToken,
  isMsg91Configured,
  verifyMsg91Otp
} from "@/lib/msg91";
import { getPrisma, isCmsDatabaseReady, publicDbError } from "@/lib/prisma";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(10).max(15),
  email: z.string().trim().email().max(120),
  address: z.string().trim().min(5).max(200),
  pincode: z.string().trim().max(10).optional(),
  password: z.string().min(6).max(72),
  otp: z.string().trim().min(4).max(9).optional(),
  verifyToken: z.string().trim().optional()
});

export async function POST(request) {
  try {
    if (!isCmsDatabaseReady()) {
      return jsonError(
        "Signup abhi available nahi hai. Agar pehle se account hai to Login karein (phone + password).",
        503
      );
    }
    const body = schema.parse(await request.json());
    const { phone, name, email, address, pincode, password } = normalizeSignupFields(body);
    if (!phone) return jsonError("Enter a valid 10-digit mobile number.", 400);
    if (name.length < 2) return jsonError("Enter your name.", 400);
    const emailError = validateEmail(email);
    if (emailError) return jsonError(emailError, 400);
    if (address.length < 5) return jsonError("Enter your address.", 400);
    const pinError = validatePincode(pincode);
    if (pinError) return jsonError(pinError, 400);
    const passError = validatePassword(password);
    if (passError) return jsonError(passError, 400);

    const otpConfigured = isMsg91Configured();
    if (otpConfigured) {
      const otp = String(body.otp || "").replace(/\D/g, "");
      const verifyToken = String(body.verifyToken || "").trim();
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
        return jsonError("Verify your phone with OTP before creating account.", 400);
      }
    }

    const prisma = getPrisma();
    const existing = await prisma.customer.findUnique({ where: { phone } });
    if (existing?.passwordHash) {
      return jsonError("Already signed up on this number. Please login.", 409);
    }

    const passwordHash = await hashCustomerPassword(password);
    const customer = existing
      ? await prisma.customer.update({
          where: { phone },
          data: {
            name,
            email,
            address,
            pincode: pincode || null,
            passwordHash,
            lastLogin: new Date()
          }
        })
      : await prisma.customer.create({
          data: {
            phone,
            name,
            email,
            address,
            pincode: pincode || null,
            passwordHash,
            lastLogin: new Date()
          }
        });

    const sessionCustomer = publicCustomer(customer);
    return jsonWithCustomerSession(
      {
        ok: true,
        customer: sessionCustomer,
        message: "Account created. You can login with phone & password anytime."
      },
      sessionCustomer,
      { status: 201 }
    );
  } catch (error) {
    if (error?.name === "ZodError") {
      return jsonError("Fill name, phone, email, address and password.", 400);
    }
    console.error("customer signup failed", error);
    return jsonError(
      publicDbError(
        error,
        "Signup abhi complete nahi ho paya. Pehle se account hai to Login karein."
      ),
      503
    );
  }
}
