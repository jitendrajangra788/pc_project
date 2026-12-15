export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.skypc.in";

export const ADMIN_LANDING_URL =
  process.env.NEXT_PUBLIC_ADMIN_LANDING_URL || "https://admin.skypc.in";

export const ADMIN_LANDING_HOSTS = new Set(
  String(process.env.ADMIN_LANDING_HOSTS || "admin.skypc.in")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
);

export function getRequestHost(request) {
  const raw = request.headers.get("x-forwarded-host") || request.headers.get("host") || "";
  return String(raw).split(",")[0].trim().split(":")[0].toLowerCase();
}

export function isAdminLandingHost(host) {
  if (!host) return false;
  if (ADMIN_LANDING_HOSTS.has(host)) return true;
  if (host === "admin.localhost") return true;
  return false;
}
