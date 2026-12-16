import crypto from "crypto";
import Razorpay from "razorpay";
import { getPrisma, isCmsDatabaseReady } from "./prisma";
import { ensurePaymentSettings } from "./commerce";

function clean(value) {
  return String(value || "").trim();
}

/**
 * Resolve Razorpay credentials from env and/or CMS PaymentSettings.
 * Env wins when both are set so Vercel secrets stay easy to rotate.
 */
export async function resolveRazorpayCredentials() {
  let settings = null;
  try {
    if (isCmsDatabaseReady() && getPrisma()) {
      settings = await ensurePaymentSettings();
    }
  } catch (error) {
    console.warn("payment settings load skipped", error?.message || error);
  }

  const keyId = clean(process.env.RAZORPAY_KEY_ID) || clean(settings?.keyId);
  const keySecret = clean(process.env.RAZORPAY_KEY_SECRET) || clean(settings?.keySecret);
  const webhookSecret =
    clean(process.env.RAZORPAY_WEBHOOK_SECRET) || clean(settings?.webhookSecret);
  const hasKeys = Boolean(keyId && keySecret && /^rzp_(test|live)_/i.test(keyId));
  const envForce = String(process.env.RAZORPAY_ENABLED || "").toLowerCase();
  const cmsEnabled = settings ? Boolean(settings.enabled) : false;
  const envKeysPresent = Boolean(
    clean(process.env.RAZORPAY_KEY_ID) && clean(process.env.RAZORPAY_KEY_SECRET)
  );
  // Env keys auto-enable unless RAZORPAY_ENABLED=0. CMS keys need the Enable checkbox.
  const enabled =
    hasKeys &&
    envForce !== "0" &&
    envForce !== "false" &&
    (envForce === "1" || envForce === "true" || envKeysPresent || cmsEnabled);

  return {
    keyId,
    keySecret,
    webhookSecret,
    enabled,
    testMode: settings ? settings.testMode !== false : /rzp_test_/i.test(keyId),
    provider: settings?.provider || "razorpay",
    source: process.env.RAZORPAY_KEY_ID ? "env" : settings?.keyId ? "cms" : "none"
  };
}

export async function getPublicPaymentConfig() {
  const creds = await resolveRazorpayCredentials();
  return {
    enabled: creds.enabled && creds.provider === "razorpay",
    keyId: creds.enabled ? creds.keyId : "",
    testMode: creds.testMode,
    provider: creds.provider || "razorpay"
  };
}

export async function getRazorpayClient() {
  const creds = await resolveRazorpayCredentials();
  if (!creds.enabled) {
    const error = new Error("Online payments are not enabled. Add Razorpay keys in Admin → Payments → Settings.");
    error.status = 503;
    throw error;
  }
  return {
    client: new Razorpay({ key_id: creds.keyId, key_secret: creds.keySecret }),
    creds
  };
}

export function rupeesToPaise(amountInr) {
  const n = Math.round(Number(amountInr) || 0);
  if (!Number.isFinite(n) || n < 1) return 0;
  return n * 100;
}

export function verifyRazorpaySignature({ orderId, paymentId, signature, keySecret }) {
  const body = `${orderId}|${paymentId}`;
  const expected = crypto.createHmac("sha256", keySecret).update(body).digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(String(signature || ""), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function methodLabel(method) {
  const key = String(method || "");
  if (key === "upi") return "UPI (Razorpay)";
  if (key === "card") return "Card (Razorpay)";
  if (key === "online") return "Paid online (Razorpay)";
  if (key === "cash") return "Cash on visit";
  return "Pay after service";
}
