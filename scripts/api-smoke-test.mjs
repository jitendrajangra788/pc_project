/**
 * Local API smoke test: hits every API route and reports status + time.
 * Usage: node scripts/api-smoke-test.mjs [baseUrl]   (dev server must be running)
 * Creates a temporary admin + customer in the local DB and removes them at the end.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const BASE = process.argv[2] || "http://localhost:3000";
const SLOW_MS = 1500;
const prisma = new PrismaClient();

const ADMIN_EMAIL = "smoke-admin@skypc.local";
const PASSWORD = "Smoke@12345";
const CUSTOMER_PHONE = "9999900001";

function jar() {
  const cookies = new Map();
  return {
    store(res) {
      for (const line of res.headers.getSetCookie?.() || []) {
        const [pair] = line.split(";");
        const idx = pair.indexOf("=");
        cookies.set(pair.slice(0, idx).trim(), pair.slice(idx + 1));
      }
    },
    header() {
      return [...cookies].map(([k, v]) => `${k}=${v}`).join("; ");
    }
  };
}

const results = [];

async function hit(label, path, { method = "GET", body, cookies, expect = [200] } = {}) {
  const started = performance.now();
  let status = 0;
  let note = "";
  try {
    const res = await fetch(BASE + path, {
      method,
      redirect: "manual",
      headers: {
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
        ...(cookies ? { cookie: cookies.header() } : {})
      },
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
    status = res.status;
    const text = await res.text();
    if (status >= 400) {
      try {
        note = JSON.parse(text).error || "";
      } catch {
        note = text.slice(0, 80);
      }
    }
  } catch (error) {
    note = error.message;
  }
  const ms = Math.round(performance.now() - started);
  const ok = expect.includes(status);
  results.push({ label, method, path, status, ms, ok, slow: ms > SLOW_MS, note: String(note).slice(0, 90) });
}

async function adminLogin() {
  const c = jar();
  const csrfRes = await fetch(`${BASE}/api/auth/csrf`);
  c.store(csrfRes);
  const { csrfToken } = await csrfRes.json();
  const res = await fetch(`${BASE}/api/auth/callback/credentials`, {
    method: "POST",
    redirect: "manual",
    headers: { "content-type": "application/x-www-form-urlencoded", cookie: c.header() },
    body: new URLSearchParams({ csrfToken, email: ADMIN_EMAIL, password: PASSWORD, callbackUrl: `${BASE}/admin` })
  });
  c.store(res);
  if (!/session-token/.test(c.header())) {
    throw new Error(`admin login failed (${res.status} ${res.headers.get("location") || ""})`);
  }
  return c;
}

async function customerLogin() {
  const c = jar();
  const res = await fetch(`${BASE}/api/customer/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ phone: CUSTOMER_PHONE, password: PASSWORD })
  });
  c.store(res);
  if (!res.ok) throw new Error(`customer login failed ${res.status}`);
  return c;
}

async function main() {
  const hash = await bcrypt.hash(PASSWORD, 10);
  await prisma.adminUser.upsert({
    where: { email: ADMIN_EMAIL },
    update: { passwordHash: hash },
    create: { email: ADMIN_EMAIL, name: "Smoke Test", passwordHash: hash, role: "OWNER" }
  });
  await prisma.customer.upsert({
    where: { phone: CUSTOMER_PHONE },
    update: { passwordHash: hash },
    create: { phone: CUSTOMER_PHONE, name: "Smoke Test", passwordHash: hash }
  });

  // Warm-up so first-compile time in dev does not count as "slow".
  for (const p of ["/api/catalog/services", "/api/customer/me", "/api/cms/services"]) {
    await fetch(BASE + p).catch(() => {});
  }

  const admin = await adminLogin();
  const customer = await customerLogin();

  const publicGets = [
    "/api/payments/config",
    "/api/public/redirect-map",
    "/api/geo/maps-config",
    "/api/geo/search?q=durgapura",
    "/api/geo/reverse?lat=26.85&lng=75.79",
    "/api/catalog/brands",
    "/api/catalog/services",
    "/api/otp/status"
  ];
  for (const p of publicGets) await hit("public", p, { expect: [200] });
  await hit("public", "/api/customer/me", { expect: [200, 401] });
  await hit("public", "/api/cron/publish-blogs", { expect: [200, 401, 403] });

  await hit("customer", "/api/customer/me", { cookies: customer });
  await hit("customer", "/api/customer/bookings", { cookies: customer });
  await hit("guest", "/api/customer/bookings", { expect: [401] });

  const adminGets = [
    "services", "sub-services", "homepage", "reviews", "banners", "blog", "bookings", "brands",
    "redirects", "product-categories", "attributes", "faqs", "categories", "products", "media",
    "pages", "settings", "payment-settings", "refunds", "orders", "payments"
  ];
  for (const name of adminGets) {
    await hit("admin", `/api/cms/${name}`, { cookies: admin });
    await hit("guest", `/api/cms/${name}`, { expect: [401, 403] });
  }

  // Bad input must give a clean 4xx, never a 500.
  const bad = [400, 401, 403, 404, 405, 409, 422, 429];
  const badPosts = [
    ["guest", "/api/bookings", null],
    ["guest", "/api/support", null],
    ["guest", "/api/customer/login", null],
    ["guest", "/api/customer/signup", null],
    ["guest", "/api/customer/check-phone", null],
    ["guest", "/api/customer/forgot", null],
    ["guest", "/api/customer/reset-password", null],
    ["guest", "/api/otp/send", null],
    ["guest", "/api/otp/verify", null],
    ["guest", "/api/payments/create-order", null],
    ["guest", "/api/payments/verify", null],
    ["customer", "/api/customer/password", customer],
    ["customer", "/api/customer/reviews", customer],
    ["admin", "/api/cms/services", admin],
    ["admin", "/api/cms/sub-services", admin],
    ["admin", "/api/cms/reviews", admin],
    ["admin", "/api/cms/banners", admin],
    ["admin", "/api/cms/blog", admin],
    ["admin", "/api/cms/brands", admin],
    ["admin", "/api/cms/redirects", admin],
    ["admin", "/api/cms/product-categories", admin],
    ["admin", "/api/cms/attributes", admin],
    ["admin", "/api/cms/faqs", admin],
    ["admin", "/api/cms/categories", admin],
    ["admin", "/api/cms/products", admin],
    ["admin", "/api/cms/payments", admin],
    ["admin", "/api/cms/password/change", admin],
    ["admin", "/api/cms/blog/link-suggestions", admin],
    ["admin", "/api/cms/blog/preview", admin]
  ];
  for (const [label, path, cookies] of badPosts) {
    // link-suggestions answers an empty draft with an empty list.
    const expect = path.endsWith("link-suggestions") ? [200, ...bad] : bad;
    await hit(`${label} bad-input`, path, { method: "POST", body: {}, cookies: cookies || undefined, expect });
  }
  await hit("customer bad-input", "/api/customer/profile", { method: "PATCH", body: { email: "x" }, cookies: customer, expect: [200, ...bad] });
  await hit("customer bad-input", "/api/customer/bookings", { method: "PATCH", body: {}, cookies: customer, expect: bad });
  for (const name of ["services", "orders", "bookings", "pages", "refunds", "homepage"]) {
    await hit("admin bad-input", `/api/cms/${name}`, { method: name === "bookings" ? "PATCH" : "PUT", body: {}, cookies: admin, expect: bad });
  }
  // Partial-update endpoints: an empty body changes nothing and returns 200.
  for (const name of ["settings", "payment-settings"]) {
    await hit("admin no-op", `/api/cms/${name}`, { method: "PUT", body: {}, cookies: admin, expect: [200, ...bad] });
  }
}

try {
  await main();
} catch (error) {
  console.error("SMOKE TEST ABORTED:", error.message);
} finally {
  await prisma.adminUser.deleteMany({ where: { email: ADMIN_EMAIL } }).catch(() => {});
  await prisma.customer.deleteMany({ where: { phone: CUSTOMER_PHONE } }).catch(() => {});
  await prisma.$disconnect();
}

const failed = results.filter((r) => !r.ok);
const slow = results.filter((r) => r.ok && r.slow);
for (const r of results) {
  const flag = !r.ok ? "FAIL" : r.slow ? "SLOW" : " ok ";
  console.log(`${flag} ${String(r.status).padEnd(3)} ${String(r.ms).padStart(5)}ms  ${r.method.padEnd(5)} ${r.path}  [${r.label}]${r.note && !r.ok ? "  -> " + r.note : ""}`);
}
console.log(`\nTotal ${results.length} | failed ${failed.length} | slow (>${SLOW_MS}ms) ${slow.length}`);
process.exitCode = failed.length ? 1 : 0;
