import { z } from "zod";
import { jsonError } from "@/lib/cms";
import { publicCustomer, validateEmail, validatePincode } from "@/lib/customer-auth";
import { jsonWithCustomerSession, readCustomerSession } from "@/lib/customer-session";
import { normalizeIndianMobile } from "@/lib/msg91";
import { getPrisma, isCmsDatabaseReady, publicDbError } from "@/lib/prisma";

const schema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  email: z.union([z.literal(""), z.string().trim().email().max(120)]).optional(),
  phone: z.string().trim().max(15).optional(),
  address: z.string().trim().min(5).max(200).optional(),
  pincode: z.string().trim().max(10).optional()
});

export async function PATCH(request) {
  try {
    const session = await readCustomerSession();
    if (!session?.phone) return jsonError("Login required. Phone + password se login karein.", 401);
    const body = schema.parse(await request.json());
    const name = body.name != null ? String(body.name).trim() : undefined;
    const email =
      body.email != null ? String(body.email).trim().toLowerCase() : undefined;
    const address = body.address != null ? String(body.address).trim() : undefined;
    const pincode =
      body.pincode != null
        ? String(body.pincode).replace(/\D/g, "").slice(0, 6)
        : undefined;
    const nextPhone =
      body.phone != null ? normalizeIndianMobile(body.phone) : undefined;

    if (name != null && name.length < 2) return jsonError("Enter your name.", 400);
    if (email != null && email !== "") {
      const emailError = validateEmail(email);
      if (emailError) return jsonError(emailError, 400);
    }
    if (body.phone != null && !nextPhone) {
      return jsonError("Enter a valid 10-digit phone number.", 400);
    }
    if (address != null && address.length < 5) return jsonError("Enter your address.", 400);
    if (pincode != null && pincode !== "") {
      const pinError = validatePincode(pincode);
      if (pinError) return jsonError(pinError, 400);
    }

    let customer = {
      id: session.id,
      phone: nextPhone || session.phone,
      name: name ?? session.name ?? "",
      email: email ?? session.email ?? "",
      address: address || session.address || "",
      pincode: pincode ?? session.pincode ?? ""
    };

    const offlineId =
      !session.id || session.id === "guest" || session.id === "offline";

    if (isCmsDatabaseReady() && !offlineId) {
      try {
        const prisma = getPrisma();
        const current = await prisma.customer.findUnique({
          where: { phone: session.phone }
        });
        if (current) {
          if (nextPhone && nextPhone !== current.phone) {
            const taken = await prisma.customer.findUnique({ where: { phone: nextPhone } });
            if (taken) return jsonError("This phone number is already registered.", 409);
          }

          const saved = await prisma.customer.update({
            where: { id: current.id },
            data: {
              ...(name != null ? { name } : {}),
              ...(email != null ? { email: email || null } : {}),
              ...(address != null ? { address } : {}),
              ...(pincode != null ? { pincode: pincode || null } : {}),
              ...(nextPhone && nextPhone !== current.phone ? { phone: nextPhone } : {})
            }
          });
          customer = publicCustomer(saved);
        }
      } catch (error) {
        // Neon down — still refresh the signed cookie so booking can continue.
        console.warn("customer profile update failed", error?.message || error);
      }
    }

    return jsonWithCustomerSession({ ok: true, customer }, customer);
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid profile details.", 400);
    return jsonError(publicDbError(error, "Failed to update profile."), 503);
  }
}
