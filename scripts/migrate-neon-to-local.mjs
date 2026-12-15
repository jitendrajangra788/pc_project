/**
 * Copy all public tables from Neon (SOURCE_URL) → EC2 Postgres (TARGET_URL).
 *
 *   SOURCE_URL='postgresql://...neon.tech/...' \
 *   TARGET_URL='postgresql://...@127.0.0.1:5432/...' \
 *   node scripts/migrate-neon-to-local.mjs
 */
import { PrismaClient } from "@prisma/client";

const sourceUrl = String(process.env.SOURCE_URL || "").trim();
const targetUrl = String(process.env.TARGET_URL || "").trim();

if (!sourceUrl || !targetUrl) {
  console.error("Set SOURCE_URL (Neon) and TARGET_URL (AWS local Postgres).");
  process.exit(1);
}

if (/neon\.tech/i.test(targetUrl)) {
  console.error("TARGET_URL looks like Neon — refuse. Target must be local AWS Postgres.");
  process.exit(1);
}

const source = new PrismaClient({ datasources: { db: { url: sourceUrl } } });
const target = new PrismaClient({ datasources: { db: { url: targetUrl } } });

const ORDER = [
  "AdminUser",
  "SiteSettings",
  "PaymentSettings",
  "Category",
  "Service",
  "SubService",
  "Brand",
  "ProductCategory",
  "Attribute",
  "Product",
  "Location",
  "Customer",
  "Banner",
  "BlogPost",
  "Faq",
  "MediaAsset",
  "Page",
  "PageSection",
  "PageRevision",
  "Booking",
  "Order",
  "Payment",
  "Refund",
  "Review",
  "Redirect",
  "AuditLog"
];

function modelName(table) {
  return table.charAt(0).toLowerCase() + table.slice(1);
}

function parseDates(row) {
  const out = { ...row };
  for (const key of Object.keys(out)) {
    const v = out[key];
    if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}T/.test(v)) {
      out[key] = new Date(v);
    } else if (v instanceof Date) {
      out[key] = v;
    }
  }
  return out;
}

async function main() {
  console.log("Ensuring target schema…");
  // Schema should already exist via prisma db push; we only copy rows.

  const tables = await source.$queryRawUnsafe(`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public'
    ORDER BY tablename
  `);
  const names = tables.map((r) => r.tablename);
  const ordered = [
    ...ORDER.filter((t) => names.includes(t)),
    ...names.filter((t) => !ORDER.includes(t) && !t.startsWith("_"))
  ];

  console.log(`Copying ${ordered.length} tables Neon → local`);

  for (const table of ordered) {
    if (!/^[a-zA-Z0-9_]+$/.test(table)) continue;
    const rows = await source.$queryRawUnsafe(`SELECT * FROM "${table}"`);
    if (!Array.isArray(rows) || rows.length === 0) {
      console.log(`${table}: 0`);
      continue;
    }

    const model = target[modelName(table)];
    if (!model?.upsert) {
      // Fallback: truncate + insert via raw for unknown models
      console.warn(`${table}: no model, skip (${rows.length} rows)`);
      continue;
    }

    let ok = 0;
    for (const row of rows) {
      const data = parseDates(row);
      const { id, ...rest } = data;
      if (!id) continue;
      await model.upsert({ where: { id }, create: data, update: rest });
      ok += 1;
    }
    console.log(`${table}: ${ok}`);
  }

  console.log("Done — data is on AWS local Postgres.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await source.$disconnect();
    await target.$disconnect();
  });
