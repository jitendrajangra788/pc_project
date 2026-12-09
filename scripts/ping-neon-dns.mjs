import dns from "dns";
import fs from "fs";
import { PrismaClient } from "@prisma/client";
import { PrismaNeonHttp } from "@prisma/adapter-neon";

dns.setServers(["1.1.1.1", "8.8.8.8"]);
dns.setDefaultResultOrder("ipv4first");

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
    const ip = addrs.find((a) => a.startsWith("3.")) || addrs[0];
    const family = 4;
    if (typeof options === "object" && options?.all) {
      callback(null, [{ address: ip, family }]);
    } else {
      callback(null, ip, family);
    }
  });
};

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

const url =
  process.env.DATABASE_URL ||
  process.env.DATABASE_URL_NEON ||
  process.env.DATABASE_URL_UNPOOLED ||
  "";

console.log("host", new URL(url).hostname);

const adapter = new PrismaNeonHttp(url, { arrayMode: false, fullResults: true });
const prisma = new PrismaClient({ adapter });

try {
  console.log("CONNECT_OK", await prisma.$queryRawUnsafe("SELECT 1 as ok"));
  console.log("bookings", await prisma.booking.count());
  console.log("services", await prisma.service.count());
  console.log("customers", await prisma.customer.count());
} catch (error) {
  console.log("CONNECT_FAIL", error.code || "", String(error.message).slice(0, 500));
  process.exitCode = 2;
} finally {
  await prisma.$disconnect();
}
