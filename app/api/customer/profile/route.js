import { z } from "zod";
import { jsonError } from "@/lib/cms";
import { publicCustomer, validatePincode } from "@/lib/customer-auth";
import { readCustomerSession, writeCustomerSessionCookie } from "@/lib/customer-session";
import { getPrisma, isCmsDatabaseReady } from "@/lib/prisma";

const schema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  address: z.string().trim().min(5).max(200).optional(),
  pincode: z.string().trim().min(6).max(10).optional()
});

export async function PATCH(request) {
  try {
    const session = await readCustomerSession();
    if (!session?.phone) return jsonError("Login required", 401);
    const body = schema.parse(await request.json());
    const name = body.name != null ? String(body.name).trim() : undefined;
    const address = body.address != null ? String(body.address).trim() : undefined;
    const pincode = body.pincode != null ? String(body.pincode).replace(/\D/g, "").slice(0, 6) : undefined;

    if (name != null && name.length < 2) return jsonError("Enter your name.", 400);
    if (address != null && address.length < 5) return jsonError("Enter your address.", 400);
    if (pincode != null) {
      const pinError = validatePincode(pincode);
      if (pinError) return jsonError(pinError, 400);
    }

    let customer = {
      id: session.id,
      phone: session.phone,
      name: name ?? session.name ?? "",
      address: address || "",
      pincode: pincode || ""
    };

    if (isCmsDatabaseReady()) {
      try {
        const prisma = getPrisma();
        const saved = await prisma.customer.upsert({
          where: { phone: session.phone },
          update: {
            ...(name != null ? { name } : {}),
            ...(address != null ? { address } : {}),
            ...(pincode != null ? { pincode } : {})
          },
          create: {
            phone: session.phone,
            name: name || session.name || null,
            address: address || null,
            pincode: pincode || null
          }
        });
        customer = publicCustomer(saved);
      } catch (error) {
        console.warn("customer profile update skipped", error?.message || error);
      }
    }

    await writeCustomerSessionCookie(customer);
    return Response.json({ ok: true, customer });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid profile details.", 400);
    return jsonError(error.message || "Failed to update profile", 500);
  }
}
