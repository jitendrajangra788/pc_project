import bcrypt from "bcryptjs";
import { z } from "zod";
import { jsonError, requireAdmin, writeAudit } from "@/lib/cms";
import { isMsg91Configured, verifyMsg91Otp } from "@/lib/msg91";
import { getPrisma, isCmsDatabaseReady, publicDbError } from "@/lib/prisma";
import { resolveAdminOtpPhone } from "../send-otp/route";

const schema = z.object({
  otp: z.string().trim().min(4).max(9),
  newPassword: z.string().min(6).max(72),
  confirmPassword: z.string().min(6).max(72)
});

export async function POST(request) {
  try {
    const session = await requireAdmin();

    if (!isCmsDatabaseReady()) {
      return jsonError("Database ready nahi hai.", 503);
    }
    if (!isMsg91Configured()) {
      return jsonError(
        "OTP service configure nahi hai (MSG91_AUTH_KEY / MSG91_TEMPLATE_ID missing).",
        503
      );
    }

    const body = schema.parse(await request.json());
    const otp = String(body.otp || "").replace(/\D/g, "");
    const newPassword = String(body.newPassword || "");
    const confirmPassword = String(body.confirmPassword || "");

    if (!/^\d{4,9}$/.test(otp)) {
      return jsonError("Sahi OTP daalein.", 400);
    }
    if (newPassword.length < 6) {
      return jsonError("Naya password kam se kam 6 characters ka hona chahiye.", 400);
    }
    if (newPassword !== confirmPassword) {
      return jsonError("Dono password match nahi kar rahe.", 400);
    }

    const phone = await resolveAdminOtpPhone();
    const verified = await verifyMsg91Otp(phone, otp);
    if (!verified.ok) {
      return jsonError(
        String(verified.data?.message || "OTP galat hai ya expire ho gaya hai."),
        400
      );
    }

    const prisma = getPrisma();
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.adminUser.update({
      where: { id: session.user.id },
      data: { passwordHash }
    });

    await writeAudit({
      userId: session.user.id,
      action: "admin.password.change",
      entity: "AdminUser",
      entityId: session.user.id,
      meta: { via: "otp" }
    });

    return Response.json({
      ok: true,
      message: "Password change ho gaya hai. Agli baar naye password se login karein."
    });
  } catch (error) {
    if (error?.status === 401) return jsonError("Unauthorized", 401);
    if (error?.name === "ZodError") {
      return jsonError("OTP aur kam se kam 6 character ka naya password daalein.", 400);
    }
    console.error("admin password change failed", error);
    return jsonError(publicDbError(error, "Password change nahi ho paya."), 500);
  }
}
