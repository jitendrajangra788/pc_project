import { getPublicPaymentConfig } from "@/lib/razorpay";
import { jsonError } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const config = await getPublicPaymentConfig();
    return Response.json(config, {
      headers: { "Cache-Control": "no-store" }
    });
  } catch (error) {
    return jsonError(error.message || "Payment config unavailable", error.status || 500);
  }
}
