/**
 * Full JSON dump of public Postgres tables (Neon / RDS).
 * Writes to backups/ — gitignored. Never commit this folder.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function stamp() {
  return new Date().toISOString().replace(/[:.]/g, "-");
}

async function main() {
  const dir = path.join(process.cwd(), "backups", stamp());
  await mkdir(dir, { recursive: true });

  const tables = await prisma.$queryRawUnsafe(`
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public'
    ORDER BY tablename
  `);

  const names = tables.map((row) => row.tablename);
  const summary = { createdAt: new Date().toISOString(), tables: {} };

  for (const name of names) {
    if (!/^[a-zA-Z0-9_]+$/.test(name)) continue;
    const rows = await prisma.$queryRawUnsafe(`SELECT * FROM "${name}"`);
    const file = path.join(dir, `${name}.json`);
    await writeFile(file, JSON.stringify(rows, null, 2), "utf8");
    summary.tables[name] = Array.isArray(rows) ? rows.length : 0;
    console.log(`${name}: ${summary.tables[name]} rows`);
  }

  await writeFile(path.join(dir, "_summary.json"), JSON.stringify(summary, null, 2), "utf8");
  console.log(`\nBackup folder: ${dir}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
