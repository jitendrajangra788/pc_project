import { z } from "zod";
import { jsonError } from "@/lib/cms";
import {
  hashCustomerPassword,
  validatePassword,
  verifyCustomerPassword
} from "@/lib/customer-auth";
import { readCustomerSession } from "@/lib/customer-session";
import { getPrisma, isCmsDatabaseReady, publicDbError } from "@/lib/prisma";

const schema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6).max(72)
});

export async function POST(request) {
  try {
    const session = await readCustomerSession();
    if (!session?.phone) {
      return jsonError("Please login first.", 401);
    }
    if (!isCmsDatabaseReady()) {
      return jsonError("Database unavailable. Please try again shortly.", 503);
    }

    const body = schema.parse(await request.json());
    const passError = validatePassword(body.newPassword);
    if (passError) return jsonError(passError, 400);

    const prisma = getPrisma();
    const phone = String(session.phone || "").replace(/\D/g, "").slice(-10);
    const customer = await prisma.customer.findUnique({ where: { phone } });
    if (!customer) {
      return jsonError("Account not found.", 404);
    }

    if (customer.passwordHash) {
      const ok = await verifyCustomerPassword(body.currentPassword, customer.passwordHash);
      if (!ok) {
        return jsonError("Current password is incorrect.", 401);
      }
    }

    const passwordHash = await hashCustomerPassword(body.newPassword);
    await prisma.customer.update({
      where: { id: customer.id },
      data: { passwordHash }
    });

    return Response.json({ ok: true, message: "Password updated successfully." });
  } catch (error) {
    if (error?.name === "ZodError") {
      return jsonError("Enter current password and a new password (min 6 characters).", 400);
    }
    console.error("customer change password failed", error);
    return jsonError(publicDbError(error, "Could not update password."), 503);
  }
}
