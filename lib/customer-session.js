import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { normalizeIndianMobile } from "@/lib/msg91";

export const CUSTOMER_COOKIE = "skypc_customer";
const SESSION_DAYS = 30;

function tokenSecret() {
  const value =
    String(process.env.OTP_TOKEN_SECRET || "").trim() ||
    String(process.env.AUTH_SECRET || "").trim();
  if (value) return value;
  if (process.env.NODE_ENV === "production" || process.env.VERCEL) {
    throw new Error("AUTH_SECRET is required for customer sessions");
  }
  return "skypc-dev-otp-secret";
}

export function sessionCookieOptions(maxAge = SESSION_DAYS * 24 * 60 * 60) {
  // Secure cookies on HTTPS hosts only. Local http://127.0.0.1 must stay non-secure
  // or the browser silently drops the session on refresh.
  const authUrl = String(process.env.AUTH_URL || process.env.NEXTAUTH_URL || "");
  const forceSecure = process.env.COOKIE_SECURE === "1";
  const forceInsecure = process.env.COOKIE_SECURE === "0";
  const looksLocal = /localhost|127\.0\.0\.1/i.test(authUrl);
  const secure = forceInsecure
    ? false
    : forceSecure || (process.env.VERCEL === "1" && !looksLocal);
  return {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge
  };
}

export function createCustomerSessionToken({ id, phone, name }, ttlSeconds = SESSION_DAYS * 24 * 60 * 60) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const safeName = String(name || "").replace(/\./g, " ").slice(0, 80);
  const payload = `${id || "guest"}.${phone}.${exp}.${safeName}`;
  const sig = crypto.createHmac("sha256", tokenSecret()).update(payload).digest("hex");
  return Buffer.from(`${payload}.${sig}`).toString("base64url");
}

export function parseCustomerSessionToken(token) {
  try {
    const raw = Buffer.from(String(token || ""), "base64url").toString("utf8");
    const parts = raw.split(".");
    if (parts.length < 5) return null;
    const sig = parts.pop();
    const [id, phone, expRaw, ...nameParts] = parts;
    const name = nameParts.join(".");
    if (!id || !phone || !expRaw || !sig) return null;
    const exp = Number(expRaw);
    if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return null;
    if (!normalizeIndianMobile(phone)) return null;
    const payload = `${id}.${phone}.${expRaw}.${name}`;
    const expected = crypto.createHmac("sha256", tokenSecret()).update(payload).digest("hex");
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    return {
      id: id === "guest" ? null : id,
      phone,
      name: name || "",
      exp
    };
  } catch {
    return null;
  }
}

export async function readCustomerSession() {
  const jar = await cookies();
  const token = jar.get(CUSTOMER_COOKIE)?.value || "";
  return parseCustomerSessionToken(token);
}

/** Prefer attaching cookies on NextResponse — more reliable than cookies().set + Response.json. */
export function jsonWithCustomerSession(body, customer, init = {}) {
  const res = NextResponse.json(body, init);
  if (customer?.phone) {
    res.cookies.set(CUSTOMER_COOKIE, createCustomerSessionToken(customer), sessionCookieOptions());
  }
  return res;
}

export function jsonClearCustomerSession(body = { ok: true }, init = {}) {
  const res = NextResponse.json(body, init);
  res.cookies.set(CUSTOMER_COOKIE, "", { ...sessionCookieOptions(0), maxAge: 0 });
  return res;
}

export async function writeCustomerSessionCookie(customer) {
  const jar = await cookies();
  const token = createCustomerSessionToken(customer);
  jar.set(CUSTOMER_COOKIE, token, sessionCookieOptions());
  return token;
}

export async function clearCustomerSessionCookie() {
  const jar = await cookies();
  jar.set(CUSTOMER_COOKIE, "", { ...sessionCookieOptions(0), maxAge: 0 });
}
