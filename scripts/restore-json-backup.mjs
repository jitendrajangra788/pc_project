/**
 * Restore a backups/<stamp>/*.json dump into the DB from DATABASE_URL.
 *
 * Usage:
 *   node scripts/restore-json-backup.mjs backups/2026-12-13T18-22-02-569Z
 *
 * Safe for empty AWS Postgres after `prisma db push`. Uses upsert by id.
 */
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const dir = process.argv[2];
if (!dir) {
  console.error("Usage: node scripts/restore-json-backup.mjs backups/<stamp>");
  process.exit(1);
}

const prisma = new PrismaClient();

/** Parents before children (FK order). Unknown tables are restored after these. */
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

function modelFor(table) {
  const name = table.charAt(0).toLowerCase() + table.slice(1);
  return prisma[name];
}

function parseDates(row) {
  const out = { ...row };
  for (const key of Object.keys(out)) {
    const v = out[key];
    if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}T/.test(v)) {
      out[key] = new Date(v);
    }
  }
  return out;
}

async function loadTable(table) {
  const file = path.join(dir, `${table}.json`);
  try {
    const raw = await readFile(file, "utf8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function main() {
  const files = await readdir(dir);
  const tables = files
    .filter((f) => f.endsWith(".json") && f !== "_summary.json")
    .map((f) => f.replace(/\.json$/, ""));

  const ordered = [
    ...ORDER.filter((t) => tables.includes(t)),
    ...tables.filter((t) => !ORDER.includes(t))
  ];

  console.log(`Restoring from ${dir}`);
  console.log(`Tables: ${ordered.join(", ")}`);

  for (const table of ordered) {
    const rows = await loadTable(table);
    if (!rows) continue;
    if (!Array.isArray(rows) || rows.length === 0) {
      console.log(`${table}: 0 rows`);
      continue;
    }

    const model = modelFor(table);
    if (!model?.upsert) {
      console.warn(`${table}: no Prisma model — skip`);
      continue;
    }

    let ok = 0;
    for (const row of rows) {
      const data = parseDates(row);
      const { id, ...rest } = data;
      if (!id) continue;
      await model.upsert({
        where: { id },
        create: data,
        update: rest
      });
      ok += 1;
    }
    console.log(`${table}: ${ok} upserted`);
  }

  console.log("Done.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
