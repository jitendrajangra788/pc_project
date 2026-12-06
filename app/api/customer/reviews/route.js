import { z } from "zod";
import { jsonError } from "@/lib/cms";
import { serializeReview } from "@/lib/commerce";
import { revalidateCmsReviews } from "@/lib/cms-revalidate";
import { readCustomerSession } from "@/lib/customer-session";
import { getPrisma, isCmsDatabaseReady, publicDbError } from "@/lib/prisma";

const schema = z.object({
  bookingId: z.string().min(1),
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().min(3).max(2000),
  about: z.string().max(200).optional().nullable()
});

export async function POST(request) {
  try {
    const session = await readCustomerSession();
    if (!session?.phone) return jsonError("Login required", 401);
    if (!isCmsDatabaseReady()) return jsonError("Reviews unavailable right now", 503);

    const body = schema.parse(await request.json());
    const prisma = getPrisma();
    const booking = await prisma.booking.findUnique({ where: { id: body.bookingId } });
    if (!booking) return jsonError("Booking not found", 404);

    const ownsBooking =
      booking.mobile === session.phone ||
      (session.id && booking.customerId === session.id);
    if (!ownsBooking) return jsonError("Not your booking", 403);

    if (String(booking.status || "").toUpperCase() !== "DONE") {
      return jsonError("Review is available after the visit is completed", 400);
    }

    const existing = await prisma.review.findFirst({
      where: {
        comment: { contains: `booking:${booking.id}` }
      },
      orderBy: { createdAt: "desc" }
    });
    if (existing) {
      return jsonError("You already shared a review for this visit", 409);
    }

    const customer =
      (session.id ? await prisma.customer.findUnique({ where: { id: session.id } }) : null) ||
      (await prisma.customer.findUnique({ where: { phone: session.phone } }));

    const serviceLabel = String(body.about || booking.service || "Service").trim();
    const created = await prisma.review.create({
      data: {
        customerName: String(customer?.name || session.name || booking.name || "Customer").trim(),
        rating: body.rating ?? 5,
        comment: `${body.comment.trim()}\n\n[booking:${booking.id}]`,
        about: serviceLabel,
        status: "PUBLISHED"
      }
    });

    revalidateCmsReviews();
    return Response.json({ item: serializeReview(created) }, { status: 201 });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid review", 400);
    console.error("customer review failed", error);
    return jsonError(publicDbError(error, "Failed to save review."), 503);
  }
}
