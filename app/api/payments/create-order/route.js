import { z } from "zod";
import { getPrisma, isCmsDatabaseReady } from "@/lib/prisma";
import { jsonError } from "@/lib/cms";
import { getRazorpayClient, rupeesToPaise } from "@/lib/razorpay";

export const dynamic = "force-dynamic";

const schema = z.object({
  amount: z.number().positive().max(500000),
  method: z.enum(["online", "upi", "card"]).optional(),
  customerName: z.string().min(2).max(80),
  customerPhone: z.string().min(10).max(15),
  service: z.string().min(2).max(120).optional()
});

export async function POST(request) {
  try {
    const body = schema.parse(await request.json());
    const paise = rupeesToPaise(body.amount);
    if (paise < 100) return jsonError("Minimum online payment is ₹1", 400);

    const { client, creds } = await getRazorpayClient();
    const receipt = `skypc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`.slice(0, 40);
    const order = await client.orders.create({
      amount: paise,
      currency: "INR",
      receipt,
      notes: {
        customerName: body.customerName,
        customerPhone: body.customerPhone,
        service: body.service || "SKYPC booking",
        method: body.method || "online"
      }
    });

    if (isCmsDatabaseReady() && getPrisma()) {
      try {
        const prisma = getPrisma();
        await prisma.payment.create({
          data: {
            txnId: order.id,
            amount: String(Math.round(body.amount)),
            method: body.method === "card" ? "CARD" : "UPI",
            status: "PENDING",
            customerName: body.customerName,
            customerPhone: body.customerPhone,
            notes: JSON.stringify({
              kind: "booking",
              receipt,
              service: body.service || "",
              method: body.method || "online"
            })
          }
        });
      } catch (error) {
        console.warn("payment pending row skipped", error?.message || error);
      }
    }

    return Response.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency || "INR",
      keyId: creds.keyId,
      receipt
    });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid payment request", 400);
    console.error("razorpay create-order failed", error);
    return jsonError(error.message || "Could not start Razorpay order", error.status || 500);
  }
}
