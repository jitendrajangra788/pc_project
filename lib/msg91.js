import crypto from "crypto";

const MSG91_SEND_URL = "https://control.msg91.com/api/v5/otp";
const MSG91_VERIFY_URL = "https://control.msg91.com/api/v5/otp/verify";
const MSG91_RESEND_URL = "https://control.msg91.com/api/v5/otp/retry";

function requiredEnv(name) {
  const value = String(process.env[name] || "").trim();
  if (!value) {
    const error = new Error(`${name} is not configured`);
    error.code = "MSG91_NOT_CONFIGURED";
    throw error;
  }
  return value;
}

export function normalizeIndianMobile(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  const ten = digits.slice(-10);
  if (!/^[6-9]\d{9}$/.test(ten)) return null;
  return ten;
}

export function toMsg91Mobile(tenDigit) {
  return `91${tenDigit}`;
}

export function isMsg91Configured() {
  return Boolean(
    String(process.env.MSG91_AUTH_KEY || "").trim() &&
      String(process.env.MSG91_TEMPLATE_ID || "").trim()
  );
}

async function parseMsg91(response) {
  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text || "Invalid MSG91 response" };
  }
  const ok = response.ok && data.type === "success";
  return { ok, data, status: response.status };
}

export async function sendMsg91Otp(tenDigit, { otpLength = 4, otpExpiry = 5 } = {}) {
  const authkey = requiredEnv("MSG91_AUTH_KEY");
  const templateId = requiredEnv("MSG91_TEMPLATE_ID");
  const mobile = toMsg91Mobile(tenDigit);
  const url = new URL(MSG91_SEND_URL);
  url.searchParams.set("template_id", templateId);
  url.searchParams.set("mobile", mobile);
  url.searchParams.set("otp_length", String(otpLength));
  url.searchParams.set("otp_expiry", String(otpExpiry));

  const response = await fetch(url, {
    method: "POST",
    headers: {
      authkey,
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify({})
  });
  return parseMsg91(response);
}

export async function verifyMsg91Otp(tenDigit, otp) {
  const authkey = requiredEnv("MSG91_AUTH_KEY");
  const mobile = toMsg91Mobile(tenDigit);
  const url = new URL(MSG91_VERIFY_URL);
  url.searchParams.set("mobile", mobile);
  url.searchParams.set("otp", String(otp || "").trim());

  const response = await fetch(url, {
    method: "GET",
    headers: {
      authkey,
      Accept: "application/json"
    }
  });
  return parseMsg91(response);
}

export async function resendMsg91Otp(tenDigit, { retryType = "text" } = {}) {
  const authkey = requiredEnv("MSG91_AUTH_KEY");
  const mobile = toMsg91Mobile(tenDigit);
  const url = new URL(MSG91_RESEND_URL);
  url.searchParams.set("authkey", authkey);
  url.searchParams.set("mobile", mobile);
  url.searchParams.set("retrytype", retryType);

  const response = await fetch(url, {
    method: "GET",
    headers: {
      authkey,
      Accept: "application/json"
    }
  });
  return parseMsg91(response);
}

function tokenSecret() {
  return (
    String(process.env.OTP_TOKEN_SECRET || "").trim() ||
    String(process.env.AUTH_SECRET || "").trim() ||
    "skypc-dev-otp-secret"
  );
}

export function createPhoneVerifyToken(tenDigit, ttlSeconds = 15 * 60) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = `${tenDigit}.${exp}`;
  const sig = crypto.createHmac("sha256", tokenSecret()).update(payload).digest("hex");
  return Buffer.from(`${payload}.${sig}`).toString("base64url");
}

export function assertPhoneVerifyToken(token, tenDigit) {
  try {
    const raw = Buffer.from(String(token || ""), "base64url").toString("utf8");
    const [phone, expRaw, sig] = raw.split(".");
    if (!phone || !expRaw || !sig) return false;
    if (phone !== tenDigit) return false;
    const exp = Number(expRaw);
    if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
    const expected = crypto
      .createHmac("sha256", tokenSecret())
      .update(`${phone}.${exp}`)
      .digest("hex");
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
