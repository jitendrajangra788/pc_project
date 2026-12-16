import { z } from "zod";
import { getPrisma, isCmsDatabaseReady } from "@/lib/prisma";
import { jsonError } from "@/lib/cms";
import { normalizeIndianMobile } from "@/lib/msg91";
import { readCustomerSession } from "@/lib/customer-session";
import {
  getRazorpayClient,
  methodLabel,
  resolveRazorpayCredentials,
  verifyRazorpaySignature
} from "@/lib/razorpay";

export const dynamic = "force-dynamic";

const bookingSchema = z.object({
  name: z.string().min(2),
  mobile: z.string().min(10).max(15),
  service: z.string().min(2),
  device: z.string().optional(),
  area: z.string().optional(),
  lat: z.number().min(-90).max(90).optional().nullable(),
  lng: z.number().min(-180).max(180).optional().nullable(),
  issue: z.string().optional(),
  plan: z.string().optional()
});

const schema = z.object({
  razorpay_order_id: z.string().min(6),
  razorpay_payment_id: z.string().min(6),
  razorpay_signature: z.string().min(10),
  method: z.enum(["online", "upi", "card"]).optional(),
  amount: z.number().positive().optional(),
  booking: bookingSchema
});

function isJaipurArea(area) {
  return /\bjaipur\b/i.test(String(area || ""));
}

async function createPaidBooking(body) {
  if (!isCmsDatabaseReady()) {
    const error = new Error("Booking inbox is not configured on this host yet.");
    error.status = 503;
    throw error;
  }
  const prisma = getPrisma();
  if (!prisma) {
    const error = new Error("Booking inbox is unavailable.");
    error.status = 503;
    throw error;
  }

  const area = String(body.area || "").trim();
  if (!area || area.length < 2) {
    const error = new Error("Enter a Jaipur location.");
    error.status = 400;
    throw error;
  }
  if (!isJaipurArea(area)) {
    const error = new Error("Bookings are available in Jaipur only.");
    error.status = 400;
    throw error;
  }

  const lat = body.lat == null || body.lat === "" ? null : Number(body.lat);
  const lng = body.lng == null || body.lng === "" ? null : Number(body.lng);
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);
  const mobile = normalizeIndianMobile(body.mobile) || body.mobile.replace(/\D/g, "").slice(-10);
  const session = await readCustomerSession();
  let customerId = null;
  const sessionId = session?.id && session.id !== "guest" ? session.id : null;
  if (session?.phone && session.phone === mobile && sessionId) {
    customerId = sessionId;
  } else if (mobile) {
    try {
      const customer = await prisma.customer.upsert({
        where: { phone: mobile },
        update: {
          name: body.name.trim() || undefined,
          lastLogin: new Date()
        },
        create: {
          phone: mobile,
          name: body.name.trim() || null
        }
      });
      customerId = customer.id;
    } catch (error) {
      console.warn("paid booking customer link skipped", error?.message || error);
    }
  }

  const baseData = {
    name: body.name.trim(),
    mobile,
    service: body.service,
    device: body.device || null,
    area,
    issue: body.issue || null,
    plan: body.plan || null,
    status: "NEW",
    ...(customerId ? { customerId } : {})
  };

  try {
    return await prisma.booking.create({
      data: hasCoords ? { ...baseData, latitude: lat, longitude: lng } : baseData
    });
  } catch (error) {
    console.error("paid booking create with coords failed, retrying without", error);
    const { customerId: _cid, ...legacyData } = baseData;
    return prisma.booking.create({ data: legacyData });
  }
}

export async function POST(request) {
  try {
    const body = schema.parse(await request.json());
    const creds = await resolveRazorpayCredentials();
    if (!creds.enabled) return jsonError("Online payments are not enabled", 503);

    const ok = verifyRazorpaySignature({
      orderId: body.razorpay_order_id,
      paymentId: body.razorpay_payment_id,
      signature: body.razorpay_signature,
      keySecret: creds.keySecret
    });
    if (!ok) return jsonError("Payment signature mismatch", 400);

    // Confirm order still exists with Razorpay (best-effort).
    try {
      const { client } = await getRazorpayClient();
      await client.orders.fetch(body.razorpay_order_id);
    } catch (error) {
      console.warn("razorpay order fetch skipped", error?.message || error);
    }

    const payMethod = body.method || "online";
    const plan = `${methodLabel(payMethod)} · ${body.razorpay_payment_id}`;
    const booking = await createPaidBooking({
      ...body.booking,
      plan
    });

    if (isCmsDatabaseReady() && getPrisma()) {
      const prisma = getPrisma();
      try {
        await prisma.payment.update({
          where: { txnId: body.razorpay_order_id },
          data: {
            status: "PAID",
            method: payMethod === "card" ? "CARD" : "UPI",
            notes: JSON.stringify({
              kind: "booking",
              bookingId: booking.id,
              razorpay_payment_id: body.razorpay_payment_id,
              razorpay_order_id: body.razorpay_order_id,
              amount: body.amount || null
            })
          }
        });
      } catch (error) {
        try {
          await prisma.payment.create({
            data: {
              txnId: body.razorpay_payment_id,
              amount: String(Math.round(Number(body.amount) || 0) || "0"),
              method: payMethod === "card" ? "CARD" : "UPI",
              status: "PAID",
              customerName: body.booking.name,
              customerPhone: body.booking.mobile,
              notes: JSON.stringify({
                kind: "booking",
                bookingId: booking.id,
                razorpay_order_id: body.razorpay_order_id
              })
            }
          });
        } catch (createError) {
          console.warn("payment paid row skipped", createError?.message || createError);
        }
      }
    }

    return Response.json({
      ok: true,
      paymentId: body.razorpay_payment_id,
      orderId: body.razorpay_order_id,
      item: booking
    });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid payment verify payload", 400);
    console.error("razorpay verify failed", error);
    return jsonError(error.message || "Payment verification failed", error.status || 500);
  }
}
