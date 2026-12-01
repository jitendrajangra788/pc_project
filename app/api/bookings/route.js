import { z } from "zod";
import { getPrisma, isCmsDatabaseReady } from "@/lib/prisma";
import { jsonError } from "@/lib/cms";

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

async function notifyBookingEmail(booking) {
  const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(SUPPORT_EMAIL)}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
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
      _subject: `SKYPC Booking — ${booking.name} — ${booking.service}`,
      _template: "table",
      _captcha: "false"
    })
  });
  if (!response.ok) {
    throw new Error((await response.text()) || "Booking email failed");
  }
}

export async function POST(request) {
  try {
    if (!isCmsDatabaseReady()) {
      return jsonError("Booking inbox is not configured on this host yet.", 503);
    }
    const prisma = getPrisma();
    if (!prisma) return jsonError("Booking inbox is unavailable.", 503);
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
    const baseData = {
      name: body.name.trim(),
      mobile: body.mobile.replace(/\D/g, "").slice(-10),
      service: body.service,
      device: body.device || null,
      area,
      issue: body.issue || null,
      plan: body.plan || null,
      status: "NEW"
    };
    let item;
    try {
      item = await prisma.booking.create({
        data: hasCoords ? { ...baseData, latitude: lat, longitude: lng } : baseData
      });
    } catch (error) {
      // Older DB without lat/lng columns — still save the booking.
      console.error("booking create with coords failed, retrying without", error);
      item = await prisma.booking.create({ data: baseData });
      if (hasCoords) {
        item = { ...item, latitude: lat, longitude: lng };
      }
    }

    let emailed = false;
    try {
      await notifyBookingEmail(item);
      emailed = true;
    } catch (error) {
      console.error("booking email failed", error);
    }

    return Response.json({ item, emailed }, { status: 201 });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid booking payload", 400);
    return jsonError(error.message || "Failed to save booking", 500);
  }
}
