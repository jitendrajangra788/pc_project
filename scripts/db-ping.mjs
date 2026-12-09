import dns from "dns";
import fs from "fs";
import { PrismaClient } from "@prisma/client";

try {
  dns.setServers(["1.1.1.1", "8.8.8.8"]);
} catch {
  // ignore
}
dns.setDefaultResultOrder("ipv4first");

function loadEnvFile(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const i = trimmed.indexOf("=");
    if (i < 0) continue;
    const key = trimmed.slice(0, i).trim();
    let value = trimmed.slice(i + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

loadEnvFile(".env");
loadEnvFile(".env.local");

for (const key of ["DATABASE_URL", "DATABASE_URL_UNPOOLED"]) {
  const candidate = process.env[key] || "";
  if (!candidate) {
    console.log(key, "MISSING");
    continue;
  }
  try {
    const u = new URL(candidate);
    console.log(key, "host", u.hostname, "pooler", /pooler/i.test(u.hostname));
  } catch (error) {
    console.log(key, "bad_url", error.message);
  }
}

const which = process.env.DB_PING_URL || "DATABASE_URL";
const url = process.env[which] || process.env.DATABASE_URL || "";
try {
  const u = new URL(url);
  console.log("using", which, u.hostname);
  console.log("port", u.port || "5432");
  console.log("sslmode", u.searchParams.get("sslmode"));
  console.log("pgbouncer", u.searchParams.get("pgbouncer"));
  console.log("connect_timeout", u.searchParams.get("connect_timeout"));
} catch (error) {
  console.log("bad_url", error.message);
  process.exit(1);
}

const prisma = new PrismaClient({
  datasources: { db: { url } }
});
try {
  const rows = await prisma.$queryRawUnsafe("SELECT 1 as ok");
  console.log("CONNECT_OK", rows);
} catch (error) {
  console.log("CONNECT_FAIL", error.code || "", String(error.message).slice(0, 300));
  process.exitCode = 2;
} finally {
  await prisma.$disconnect();
}
