import { z } from "zod";
import { getPrisma, isCmsDatabaseReady } from "@/lib/prisma";
import { jsonError } from "@/lib/cms";
import { assertPhoneVerifyToken, isMsg91Configured, normalizeIndianMobile } from "@/lib/msg91";

const supportSchema = z.object({
  name: z.string().trim().min(2).max(60),
  phone: z.string().trim().min(10).max(15),
  issue: z.string().trim().min(3).max(500),
  verifyToken: z.string().trim().optional()
});

const SUPPORT_EMAIL = process.env.SUPPORT_EMAIL || "Sales.skypc@gmail.com";
const SUPPORT_WHATSAPP = (process.env.SUPPORT_WHATSAPP || "919024683436").replace(/\D/g, "");

async function sendViaResend({ name, phone, issue }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const from = process.env.SUPPORT_FROM_EMAIL || "SKYPC Website <onboarding@resend.dev>";
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from,
      to: [SUPPORT_EMAIL],
      subject: `SKYPC Support Request — ${name}`,
      text: [
        "New technical support request from the website.",
        "",
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Issue: ${issue}`
      ].join("\n")
    })
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || "Resend email failed");
  }
  return true;
}

async function sendViaFormSubmit({ name, phone, issue }) {
  const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(SUPPORT_EMAIL)}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify({
      name,
      phone,
      issue,
      _subject: `SKYPC Support Request — ${name}`,
      _template: "table",
      _captcha: "false",
      _honey: ""
    })
  });
  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text };
  }
  // FormSubmit may return HTTP 200 with success:false until the inbox is activated.
  if (!response.ok || data.success === "false" || data.success === false) {
    throw new Error(data.message || data.error || "Form email failed");
  }
  return true;
}

async function sendSupportEmail(payload) {
  if (await sendViaResend(payload)) return "resend";
  await sendViaFormSubmit(payload);
  return "formsubmit";
}

async function saveSupportBooking({ name, phone, issue }) {
  if (!isCmsDatabaseReady()) return null;
  const prisma = getPrisma();
  if (!prisma) return null;
  return prisma.booking.create({
    data: {
      name,
      mobile: phone.replace(/\D/g, "").slice(-10),
      service: "Technical Support",
      device: null,
      area: null,
      issue,
      plan: null,
      status: "NEW"
    }
  });
}

function buildWhatsAppUrl({ name, phone, issue }) {
  const text = [
    "SKYPC Support Request",
    "",
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Issue: ${issue}`
  ].join("\n");
  const url = new URL(`https://wa.me/${SUPPORT_WHATSAPP}`);
  url.searchParams.set("text", text);
  return url.toString();
}

export async function POST(request) {
  try {
    const body = supportSchema.parse(await request.json());
    const name = body.name.trim();
    const phone = normalizeIndianMobile(body.phone);
    const issue = body.issue.trim();

    if (!phone) {
      return jsonError("Enter a valid 10-digit mobile number.", 400);
    }

    if (isMsg91Configured()) {
      if (!assertPhoneVerifyToken(body.verifyToken, phone)) {
        return jsonError("Please verify your phone number with OTP first.", 403);
      }
    }

    let emailed = false;
    let provider = null;
    let emailError = null;
    try {
      provider = await sendSupportEmail({ name, phone, issue });
      emailed = true;
    } catch (error) {
      emailError = error?.message || "email failed";
      console.error("support email failed", error);
    }

    let booking = null;
    try {
      booking = await saveSupportBooking({ name, phone, issue });
    } catch (error) {
      console.error("support booking save failed", error);
    }

    // On Vercel there may be no DB and FormSubmit may be unactivated.
    // Still accept the verified request and return WhatsApp fallback for the client.
    return Response.json({
      ok: true,
      emailed,
      provider,
      saved: Boolean(booking),
      fallback: emailed ? null : "whatsapp",
      whatsappUrl: emailed ? null : buildWhatsAppUrl({ name, phone, issue }),
      emailError: emailed ? null : emailError
    }, { status: 201 });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Please fill name, phone and issue.", 400);
    return jsonError(error.message || "Failed to submit support request", 500);
  }
}
