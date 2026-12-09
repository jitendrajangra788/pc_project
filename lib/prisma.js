import dns from "dns";
import { PrismaClient } from "@prisma/client";
import { PrismaNeonHttp } from "@prisma/adapter-neon";

const globalForPrisma = globalThis;

/**
 * Local ISPs often refuse Neon DNS / poison A records.
 * Prefer Cloudflare DNS and pin Neon hosts to real AWS IPs (3.x).
 */
function hardenLocalNeonDns() {
  if (process.env.NODE_ENV === "production" || process.env.VERCEL === "1") return;
  if (globalForPrisma.__skypcNeonDnsHardened) return;
  globalForPrisma.__skypcNeonDnsHardened = true;

  try {
    dns.setServers(["1.1.1.1", "8.8.8.8"]);
    dns.setDefaultResultOrder("ipv4first");
  } catch {
    // ignore
  }

  const originalLookup = dns.lookup.bind(dns);
  dns.lookup = (hostname, options, callback) => {
    if (typeof options === "function") {
      callback = options;
      options = {};
    }
    if (!/\.neon\.tech$/i.test(String(hostname || ""))) {
      return originalLookup(hostname, options, callback);
    }
    dns.resolve4(hostname, (err, addrs) => {
      if (err || !addrs?.length) return originalLookup(hostname, options, callback);
      const ip = addrs.find((a) => String(a).startsWith("3.")) || addrs[0];
      if (typeof options === "object" && options?.all) {
        callback(null, [{ address: ip, family: 4 }]);
      } else {
        callback(null, ip, 4);
      }
    });
  };
}

hardenLocalNeonDns();

/** Hide raw Prisma/Neon internals from API clients. */
export function publicDbError(error, fallback = "Something went wrong. Please try again.") {
  const message = String(error?.message || "");
  if (
    /can't reach database server/i.test(message) ||
    /P1001/i.test(message) ||
    /timed out/i.test(message) ||
    error?.code === "P1001"
  ) {
    return "Database is temporarily unavailable. Please try again in a minute.";
  }
  if (/unique constraint/i.test(message) || error?.code === "P2002") {
    return "This account already exists.";
  }
  if (message && !/prisma\.|invocation|neon\.tech|postgresql:\/\//i.test(message)) {
    return message;
  }
  return fallback;
}

export function isCmsDatabaseReady() {
  const url = String(process.env.DATABASE_URL || "").trim();
  if (!url) return false;
  // Active schema is Postgres (prisma/schema.postgres.prisma). SQLite file: URLs
  // make Prisma throw and surface as Internal Server Error on every DB page.
  if (url.startsWith("file:")) return false;
  if (!/^postgres(ql)?:\/\//i.test(url)) return false;
  return true;
}

/** Keep local/dev from hanging ~30–60s when Neon/pooler is unreachable. */
function databaseUrlWithTimeouts(raw) {
  const url = String(raw || "").trim();
  if (!url || !/^postgres(ql)?:\/\//i.test(url)) return url;
  try {
    const parsed = new URL(url);
    if (!parsed.searchParams.has("connect_timeout")) parsed.searchParams.set("connect_timeout", "5");
    if (!parsed.searchParams.has("pool_timeout")) parsed.searchParams.set("pool_timeout", "5");
    return parsed.toString();
  } catch {
    return url;
  }
}

function shouldUseNeonHttp(url) {
  // Native Prisma TCP uses OS DNS (often broken locally). Neon HTTP uses Node DNS.
  // Match hostname anywhere in the URL (query-string means it does not end with .neon.tech).
  if (!/\.neon\.tech/i.test(url)) return false;
  // Vercel can reach Neon over TCP; keep that path in production deploys.
  if (process.env.VERCEL === "1") return false;
  if (process.env.SKYPC_NEON_TCP === "1") return false;
  return true;
}

function createPrisma() {
  if (!isCmsDatabaseReady()) return null;
  try {
    const url = databaseUrlWithTimeouts(process.env.DATABASE_URL);
    const useHttp = shouldUseNeonHttp(url);
    if (useHttp) {
      const adapter = new PrismaNeonHttp(url, { arrayMode: false, fullResults: true });
      return new PrismaClient({
        adapter,
        log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"]
      });
    }
    return new PrismaClient({
      datasources: { db: { url } },
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"]
    });
  } catch (error) {
    console.error("prisma init failed", error);
    return null;
  }
}

export function getPrisma() {
  if (!Object.prototype.hasOwnProperty.call(globalForPrisma, "__skypcPrisma")) {
    globalForPrisma.__skypcPrisma = createPrisma();
  }
  return globalForPrisma.__skypcPrisma;
}

export const prisma = new Proxy(
  {},
  {
    get(_target, prop) {
      const client = getPrisma();
      if (!client) {
        throw new Error("CMS database is not configured for this environment");
      }
      const value = client[prop];
      return typeof value === "function" ? value.bind(client) : value;
    }
  }
);
