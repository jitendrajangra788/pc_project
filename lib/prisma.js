import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis;

export function isCmsDatabaseReady() {
  const url = String(process.env.DATABASE_URL || "").trim();
  if (!url) return false;
  // SQLite file DBs are local-only; Vercel serverless cannot use them reliably.
  if (process.env.VERCEL && url.startsWith("file:")) return false;
  return true;
}

function createPrisma() {
  if (!isCmsDatabaseReady()) return null;
  try {
    return new PrismaClient({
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
