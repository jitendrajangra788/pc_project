import dns from "dns";
import { PrismaClient } from "@prisma/client";
import { PrismaNeonHTTP } from "@prisma/adapter-neon";

const globalForPrisma = globalThis;

/**
 * Local ISPs often refuse Neon DNS / poison A records.
 * Prefer Cloudflare DNS, pin Neon hosts to real AWS IPs, and cache lookups.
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

  const ipCache = new Map();
  const originalLookup = dns.lookup.bind(dns);

  function pickAwsIp(addrs) {
    return (
      addrs.find((a) => String(a).startsWith("3.")) ||
      addrs.find((a) => String(a).startsWith("18.") || String(a).startsWith("52.")) ||
      addrs[0]
    );
  }

  dns.lookup = (hostname, options, callback) => {
    if (typeof options === "function") {
      callback = options;
      options = {};
    }
    const host = String(hostname || "");
    if (!/\.neon\.tech$/i.test(host)) {
      return originalLookup(hostname, options, callback);
    }

    const cached = ipCache.get(host);
    if (cached && cached.expires > Date.now()) {
      if (typeof options === "object" && options?.all) {
        callback(null, [{ address: cached.ip, family: 4 }]);
      } else {
        callback(null, cached.ip, 4);
      }
      return;
    }

    dns.resolve4(host, (err, addrs) => {
      if (err || !addrs?.length) return originalLookup(hostname, options, callback);
      const ip = pickAwsIp(addrs);
      ipCache.set(host, { ip, expires: Date.now() + 5 * 60_000 });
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
  const message = String(error?.message || error || "");
  const status = Number(error?.status || error?.statusCode || 0);
  if (
    status === 402 ||
    /exceeded its limits/i.test(message) ||
    /HTTP status 402/i.test(message) ||
    /Server error \(HTTP status 402\)/i.test(message) ||
    /payment required/i.test(message) ||
    /quota/i.test(message)
  ) {
    return "Server busy hai. Login try karein — phone number + password.";
  }
  if (
    /can't reach database server/i.test(message) ||
    /P1001/i.test(message) ||
    /timed out/i.test(message) ||
    error?.code === "P1001"
  ) {
    return "Server thodi der ke liye busy hai. 1 minute baad Login try karein.";
  }
  if (/unique constraint/i.test(message) || error?.code === "P2002") {
    return "This account already exists.";
  }
  if (message && !/prisma\.|invocation|neon\.tech|postgresql:\/\/|HTTP status|\{\s*"message"/i.test(message)) {
    return message;
  }
  return fallback;
}

export function isCmsDatabaseReady() {
  const url = String(process.env.DATABASE_URL || "").trim();
  if (!url) return false;
  // Local laptop: SQLite file DB when Neon quota is exhausted / no Postgres installed.
  // SKYPC_ALLOW_SQLITE=1 lets `next start` run against the local file DB for testing only.
  if (url.startsWith("file:")) {
    if (process.env.SKYPC_ALLOW_SQLITE === "1") return true;
    return process.env.NODE_ENV !== "production" && process.env.VERCEL !== "1";
  }
  if (!/^postgres(ql)?:\/\//i.test(url)) return false;
  return true;
}

function isSqliteUrl(url) {
  return String(url || "").trim().startsWith("file:");
}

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
  if (!/\.neon\.tech/i.test(url)) return false;
  if (process.env.VERCEL === "1") return false;
  if (process.env.SKYPC_NEON_TCP === "1") return false;
  return true;
}

function createPrisma() {
  if (!isCmsDatabaseReady()) return null;
  try {
    const raw = String(process.env.DATABASE_URL || "").trim();
    if (isSqliteUrl(raw)) {
      return new PrismaClient({
        datasources: { db: { url: raw } },
        log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"]
      });
    }
    const url = databaseUrlWithTimeouts(raw);
    if (shouldUseNeonHttp(url)) {
      // Neon HTTP + Node DNS bypasses broken local TCP/DNS. Keep one shared client.
      const adapter = new PrismaNeonHTTP(url, { arrayMode: false, fullResults: true });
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
