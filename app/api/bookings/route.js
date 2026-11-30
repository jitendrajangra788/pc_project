import { z } from "zod";
import { getPrisma, isCmsDatabaseReady } from "@/lib/prisma";
import { jsonError } from "@/lib/cms";

const bookingSchema = z.object({
  name: z.string().min(2),
  mobile: z.string().min(10).max(15),
  service: z.string().min(2),
  device: z.string().optional(),
  area: z.string().optional(),
  issue: z.string().optional(),
  plan: z.string().optional()
});

export async function POST(request) {
  try {
    if (!isCmsDatabaseReady()) {
      return jsonError("Booking inbox is not configured on this host yet.", 503);
    }
    const prisma = getPrisma();
    if (!prisma) return jsonError("Booking inbox is unavailable.", 503);
    const body = bookingSchema.parse(await request.json());
    const item = await prisma.booking.create({
      data: {
        name: body.name.trim(),
        mobile: body.mobile.replace(/\D/g, "").slice(-10),
        service: body.service,
        device: body.device || null,
        area: body.area || null,
        issue: body.issue || null,
        plan: body.plan || null,
        status: "NEW"
      }
    });
    return Response.json({ item }, { status: 201 });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid booking payload", 400);
    return jsonError(error.message || "Failed to save booking", 500);
  }
}
