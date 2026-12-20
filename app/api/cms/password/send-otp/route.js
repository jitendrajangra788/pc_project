import { z } from "zod";
import { jsonError, requireAdmin } from "@/lib/cms";
import { dispatchOtp, isMsg91Configured, normalizeIndianMobile } from "@/lib/msg91";
import { getPrisma, isCmsDatabaseReady, publicDbError } from "@/lib/prisma";

const schema = z.object({
  resend: z.boolean().optional()
});

const lastSendByUser = new Map();
const COOLDOWN_MS = 45 * 1000;

export async function resolveAdminOtpPhone() {
  const fromEnv = normalizeIndianMobile(process.env.ADMIN_OTP_PHONE);
  if (fromEnv) return fromEnv;

  if (isCmsDatabaseReady()) {
    try {
      const prisma = getPrisma();
      const settings = await prisma.siteSettings.findUnique({
        where: { id: "default" },
        select: { phone: true, whatsapp: true }
      });
      const fromSettings =
        normalizeIndianMobile(settings?.phone) ||
        normalizeIndianMobile(settings?.whatsapp);
      if (fromSettings) return fromSettings;
    } catch {
      // Fallback below
    }
  }
  return "9024683436";
}

export function maskIndianMobile(tenDigit) {
  const clean = String(tenDigit || "").replace(/\D/g, "").slice(-10);
  if (clean.length < 4) return "+91 ••••••••••";
  return `+91 ••••••${clean.slice(-4)}`;
}

export async function POST(request) {
  try {
    const session = await requireAdmin();

    if (!isMsg91Configured()) {
      return jsonError(
        "OTP service configure nahi hai (MSG91_AUTH_KEY / MSG91_TEMPLATE_ID missing).",
        503
      );
    }

    const raw = await request.json().catch(() => ({}));
    const body = schema.parse(raw);

    const userKey = String(session.user.id || session.user.email || "admin");
    const now = Date.now();
    const last = lastSendByUser.get(userKey) || 0;
    if (now - last < COOLDOWN_MS) {
      const waitSec = Math.ceil((COOLDOWN_MS - (now - last)) / 1000);
      return jsonError(`Naya OTP bhejne se pehle ${waitSec}s wait karein.`, 429);
    }

    const phone = await resolveAdminOtpPhone();
    const result = await dispatchOtp(phone, { resend: Boolean(body.resend) });
    if (!result.ok) {
      return jsonError(result.error || "OTP nahi bheja ja saka.", 502);
    }

    lastSendByUser.set(userKey, now);
    return Response.json({
      ok: true,
      maskedPhone: maskIndianMobile(phone),
      cooldownSec: Math.ceil(COOLDOWN_MS / 1000),
      message: result.message || "OTP bhej diya gaya hai.",
      ...(result.debugOtp ? { debugOtp: result.debugOtp } : {})
    });
  } catch (error) {
    if (error?.status === 401) return jsonError("Unauthorized", 401);
    if (error?.name === "ZodError") return jsonError("Invalid request.", 400);
    console.error("admin password send-otp failed", error);
    return jsonError(publicDbError(error, "OTP bhejne me problem aayi."), 500);
  }
}
