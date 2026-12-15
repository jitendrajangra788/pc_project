import dns from "dns";
import fs from "fs";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { PrismaNeonHttp } from "@prisma/adapter-neon";

dns.setServers(["1.1.1.1", "8.8.8.8"]);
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

const phone = "9694184427";
const password = "TestLogin@123";
const url = process.env.DATABASE_URL || process.env.DATABASE_URL_NEON;
const adapter = new PrismaNeonHttp(url, { arrayMode: false, fullResults: true });
const prisma = new PrismaClient({ adapter });

const hash = await bcrypt.hash(password, 10);
const customer = await prisma.customer.update({
  where: { phone },
  data: { passwordHash: hash }
});
console.log("UPDATED", customer.phone, customer.name);

const base = "http://127.0.0.1:3000";

async function req(path, { method = "GET", body, cookie } = {}) {
  const headers = { Accept: "application/json" };
  if (body) headers["Content-Type"] = "application/json";
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(`${base}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const setCookie = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
  const rawSet = res.headers.get("set-cookie");
  const data = await res.json().catch(() => null);
  return { status: res.status, setCookie, rawSet, data };
}

const login = await req("/api/customer/login", {
  method: "POST",
  body: { phone, password }
});
console.log("LOGIN", login.status, login.data?.ok, login.data?.error || login.data?.message);
console.log("SET_COOKIE", login.setCookie);
console.log("RAW_SET", login.rawSet);

const cookieHeader = (login.setCookie.length ? login.setCookie : login.rawSet ? [login.rawSet] : [])
  .map((c) => String(c).split(";")[0])
  .filter((c) => c.startsWith("skypc_customer="))
  .join("; ");
console.log("COOKIE", cookieHeader ? "present len=" + cookieHeader.length : "MISSING");

const me = await req("/api/customer/me", { cookie: cookieHeader });
console.log("ME", me.status, me.data);

await prisma.$disconnect();
