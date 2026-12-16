import { z } from "zod";
import { getPrisma, isCmsDatabaseReady } from "@/lib/prisma";
import { jsonError } from "@/lib/cms";
import { readCustomerSession } from "@/lib/customer-session";
import { normalizeIndianMobile } from "@/lib/msg91";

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

function isJaipurArea(area) {
  return /\bjaipur\b/i.test(String(area || ""));
}

const SUPPORT_EMAIL = process.env.SUPPORT_EMAIL || "Sales.skypc@gmail.com";

/** Skip Neon for a few minutes after quota/unreachable errors (avoids 30s+ stalls). */
let neonBlockedUntil = 0;

function isDbQuotaOrDown(error) {
  const message = String(error?.message || error || "");
  const status = Number(error?.status || error?.statusCode || 0);
  return (
    status === 402 ||
    /exceeded its limits/i.test(message) ||
    /HTTP status 402/i.test(message) ||
    /payment required/i.test(message) ||
    /quota/i.test(message) ||
    /can't reach database server/i.test(message) ||
    /P1001/i.test(message) ||
    error?.code === "P1001"
  );
}

function markNeonBlocked() {
  neonBlockedUntil = Date.now() + 5 * 60_000;
}

function syntheticBookingItem(body, mobile, lat, lng, hasCoords) {
  const createdAt = new Date();
  return {
    id: `local-${createdAt.getTime()}`,
    name: body.name.trim(),
    mobile,
    service: body.service,
    device: body.device || null,
    area: String(body.area || "").trim(),
    issue: body.issue || null,
    plan: body.plan || null,
    status: "NEW",
    createdAt,
    ...(hasCoords ? { latitude: lat, longitude: lng } : {})
  };
}

function bookingEmailText(booking) {
  return [
    "New SKYPC website booking",
    "",
    `Name: ${booking.name}`,
    `Mobile: ${booking.mobile}`,
    `Service: ${booking.service}`,
    `Device: ${booking.device || "-"}`,
    `Area: ${booking.area || "-"}`,
    `Issue: ${booking.issue || "-"}`,
    `Plan: ${booking.plan || "-"}`,
    `Booking ID: ${booking.id || "-"}`,
    booking.latitude != null && booking.longitude != null
      ? `Map: https://www.google.com/maps/search/?api=1&query=${booking.latitude},${booking.longitude}`
      : "",
    `Created: ${booking.createdAt ? new Date(booking.createdAt).toISOString() : new Date().toISOString()}`
  ]
    .filter(Boolean)
    .join("\n");
}

async function sendViaResend(booking) {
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
      subject: `SKYPC NEW Booking — ${booking.name} — ${booking.service}`,
      text: bookingEmailText(booking)
    })
  });
  if (!response.ok) {
    throw new Error((await response.text()) || "Resend email failed");
  }
  return true;
}

async function sendViaFormSubmit(booking) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(SUPPORT_EMAIL)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      signal: controller.signal,
      body: JSON.stringify({
        name: booking.name,
        mobile: booking.mobile,
        service: booking.service,
        device: booking.device || "",
        area: booking.area || "",
        latitude: booking.latitude != null ? String(booking.latitude) : "",
        longitude: booking.longitude != null ? String(booking.longitude) : "",
        maps:
          booking.latitude != null && booking.longitude != null
            ? `https://www.google.com/maps/search/?api=1&query=${booking.latitude},${booking.longitude}`
            : "",
        issue: booking.issue || "",
        plan: booking.plan || "",
        bookingId: booking.id || "",
        status: booking.status || "NEW",
        createdAt: booking.createdAt ? new Date(booking.createdAt).toISOString() : new Date().toISOString(),
        _subject: `SKYPC NEW Booking — ${booking.name} — ${booking.service}`,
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
    if (!response.ok || data.success === "false" || data.success === false) {
      throw new Error(data.message || data.error || text || "Form email failed");
    }
    return true;
  } finally {
    clearTimeout(timer);
  }
}

async function notifyBookingEmail(booking) {
  try {
    if (await sendViaResend(booking)) return "resend";
  } catch (error) {
    console.warn("booking resend failed", error?.message || error);
  }
  await sendViaFormSubmit(booking);
  return "formsubmit";
}

export async function POST(request) {
  try {
    const body = bookingSchema.parse(await request.json());
    const area = String(body.area || "").trim();
    if (!area || area.length < 2) {
      return jsonError("Enter a Jaipur location.", 400);
    }
    if (!isJaipurArea(area)) {
      return jsonError("Bookings are available in Jaipur only.", 400);
    }
    const lat = body.lat == null || body.lat === "" ? null : Number(body.lat);
    const lng = body.lng == null || body.lng === "" ? null : Number(body.lng);
    const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);
    const mobile = normalizeIndianMobile(body.mobile) || body.mobile.replace(/\D/g, "").slice(-10);

    let item = null;
    let dbSaved = false;
    const skipDb = Date.now() < neonBlockedUntil || !isCmsDatabaseReady();
    const prisma = skipDb ? null : getPrisma();

    if (prisma) {
      try {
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
            if (isDbQuotaOrDown(error)) {
              markNeonBlocked();
              throw error;
            }
            console.warn("booking customer link skipped", error?.message || error);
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
          item = await prisma.booking.create({
            data: hasCoords ? { ...baseData, latitude: lat, longitude: lng } : baseData
          });
        } catch (error) {
          if (isDbQuotaOrDown(error)) {
            markNeonBlocked();
            throw error;
          }
          // Older DB without lat/lng/customer columns — still save the booking.
          console.error("booking create with coords failed, retrying without", error);
          const { customerId: _cid, ...legacyData } = baseData;
          item = await prisma.booking.create({ data: legacyData });
          if (hasCoords) {
            item = { ...item, latitude: lat, longitude: lng };
          }
        }
        dbSaved = Boolean(item?.id);
      } catch (error) {
        if (!isDbQuotaOrDown(error)) {
          throw error;
        }
        markNeonBlocked();
        console.warn("booking db unavailable — offline fallback", error?.message || error);
        item = null;
      }
    }

    if (!item) {
      item = syntheticBookingItem(body, mobile, lat, lng, hasCoords);
    }

    let emailed = false;
    let emailChannel = "";
    try {
      emailChannel = await notifyBookingEmail(item);
      emailed = true;
    } catch (error) {
      console.error("booking email failed", error?.message || error);
    }

    // Always accept the booking: browser already keeps a local copy, and
    // Neon/FormSubmit outages must not block the customer checkout.
    return Response.json(
      {
        item,
        emailed,
        dbSaved,
        emailChannel: emailChannel || null,
        offline: !dbSaved
      },
      { status: 201 }
    );
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid booking payload", 400);
    return jsonError(error.message || "Failed to save booking", 500);
  }
}
