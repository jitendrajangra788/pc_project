import crypto from "crypto";

const MSG91_SEND_URL = "https://control.msg91.com/api/v5/otp";
const MSG91_VERIFY_URL = "https://control.msg91.com/api/v5/otp/verify";
const MSG91_RESEND_URL = "https://control.msg91.com/api/v5/otp/retry";

/** In-memory OTP backup when SMS delivery is delayed/fails (same Node process). */
const localOtpByPhone = new Map();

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

export function getMsg91OtpLength() {
  const n = Number(process.env.MSG91_OTP_LENGTH || 6);
  if (!Number.isFinite(n)) return 6;
  return Math.min(8, Math.max(4, Math.round(n)));
}

export function generateOtpCode(length = getMsg91OtpLength()) {
  const max = 10 ** length;
  return String(crypto.randomInt(0, max)).padStart(length, "0");
}

export function rememberLocalOtp(tenDigit, otp, ttlMs = 5 * 60 * 1000) {
  const phone = normalizeIndianMobile(tenDigit);
  if (!phone) return;
  localOtpByPhone.set(phone, {
    otp: String(otp || "").replace(/\D/g, ""),
    exp: Date.now() + ttlMs
  });
}

export function verifyLocalOtp(tenDigit, otp, { consume = true } = {}) {
  const phone = normalizeIndianMobile(tenDigit);
  const code = String(otp || "").replace(/\D/g, "");
  if (!phone || !code) return false;
  const row = localOtpByPhone.get(phone);
  if (!row) return false;
  if (Date.now() > row.exp) {
    localOtpByPhone.delete(phone);
    return false;
  }
  if (row.otp !== code) return false;
  if (consume) localOtpByPhone.delete(phone);
  return true;
}

export function shouldExposeDevOtp() {
  return (
    process.env.NODE_ENV === "development" ||
    String(process.env.MSG91_DEV_OTP_HINT || "").trim() === "1"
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

export async function sendMsg91Otp(
  tenDigit,
  { otpLength = getMsg91OtpLength(), otpExpiry = 5, otp = "" } = {}
) {
  const authkey = requiredEnv("MSG91_AUTH_KEY");
  const templateId = requiredEnv("MSG91_TEMPLATE_ID");
  const mobile = toMsg91Mobile(tenDigit);
  const url = new URL(MSG91_SEND_URL);
  url.searchParams.set("authkey", authkey);
  url.searchParams.set("template_id", templateId);
  url.searchParams.set("mobile", mobile);
  url.searchParams.set("otp_length", String(otpLength));
  url.searchParams.set("otp_expiry", String(otpExpiry));
  const fixedOtp = String(otp || "").replace(/\D/g, "");
  if (fixedOtp) url.searchParams.set("otp", fixedOtp);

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
  const code = String(otp || "").replace(/\D/g, "");
  // Prefer local backup first (works even when SMS never arrives).
  if (verifyLocalOtp(tenDigit, code, { consume: false })) {
    verifyLocalOtp(tenDigit, code, { consume: true });
    return { ok: true, data: { type: "success", message: "OTP verified" }, status: 200, local: true };
  }

  const authkey = requiredEnv("MSG91_AUTH_KEY");
  const mobile = toMsg91Mobile(tenDigit);
  const url = new URL(MSG91_VERIFY_URL);
  url.searchParams.set("authkey", authkey);
  url.searchParams.set("mobile", mobile);
  url.searchParams.set("otp", code);

  const response = await fetch(url, {
    method: "GET",
    headers: {
      authkey,
      Accept: "application/json"
    }
  });
  return parseMsg91(response);
}

/** Send OTP via MSG91 and keep a local copy for reliable verify. */
export async function dispatchOtp(tenDigit, { resend = false } = {}) {
  const phone = normalizeIndianMobile(tenDigit);
  if (!phone) {
    return { ok: false, error: "Enter a valid 10-digit mobile number." };
  }
  const otpLength = getMsg91OtpLength();
  const otp = generateOtpCode(otpLength);
  rememberLocalOtp(phone, otp);

  // Always use Send OTP with a known code so local verify works even if SMS is delayed.
  const result = await sendMsg91Otp(phone, { otpLength, otpExpiry: 5, otp });

  if (!result.ok) {
    // Local OTP still remembered — allow verify in development / when SMS vendor fails.
    if (shouldExposeDevOtp()) {
      console.warn("[otp] MSG91 send failed; using local OTP fallback", result.data);
      return {
        ok: true,
        fallback: true,
        message: "OTP ready (SMS provider failed — use on-screen code).",
        debugOtp: otp,
        requestId: null
      };
    }
    return {
      ok: false,
      error: String(result.data?.message || (resend ? "Could not resend OTP." : "Could not send OTP."))
    };
  }

  const payload = {
    ok: true,
    message: resend ? "OTP resent." : "OTP sent to your mobile.",
    requestId: result.data?.request_id || null
  };
  if (shouldExposeDevOtp()) {
    payload.debugOtp = otp;
    console.info(`[otp] ${phone} debug OTP ${otp}`);
  }
  return payload;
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
  const value =
    String(process.env.OTP_TOKEN_SECRET || "").trim() ||
    String(process.env.AUTH_SECRET || "").trim();
  if (value) return value;
  if (process.env.NODE_ENV === "production" || process.env.VERCEL) {
    throw new Error("AUTH_SECRET is required for OTP verify tokens");
  }
  return "skypc-dev-otp-secret";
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
