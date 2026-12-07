import crypto from "crypto";

const COOKIE = "skypc_blog_preview";
const TTL_SECONDS = 60 * 60 * 6;

function secret() {
  const value =
    String(process.env.AUTH_SECRET || "").trim() ||
    String(process.env.CRON_SECRET || "").trim();
  if (value) return value;
  if (process.env.NODE_ENV === "production" || process.env.VERCEL) {
    throw new Error("AUTH_SECRET is required for blog preview tokens");
  }
  return "skypc-blog-preview-dev";
}

export function createBlogPreviewToken(slug) {
  const exp = Math.floor(Date.now() / 1000) + TTL_SECONDS;
  const payload = `${String(slug || "").trim()}.${exp}`;
  const sig = crypto.createHmac("sha256", secret()).update(payload).digest("hex");
  return Buffer.from(`${payload}.${sig}`).toString("base64url");
}

export function parseBlogPreviewToken(token) {
  try {
    const raw = Buffer.from(String(token || ""), "base64url").toString("utf8");
    const parts = raw.split(".");
    if (parts.length !== 3) return null;
    const [slug, expRaw, sig] = parts;
    const exp = Number(expRaw);
    if (!slug || !Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return null;
    const payload = `${slug}.${expRaw}`;
    const expected = crypto.createHmac("sha256", secret()).update(payload).digest("hex");
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    return { slug, exp };
  } catch {
    return null;
  }
}

export function previewCookieName() {
  return COOKIE;
}

export function previewCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TTL_SECONDS
  };
}
