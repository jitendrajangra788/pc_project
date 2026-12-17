/**
 * Demo/auto-seed guard for the whole CMS.
 *
 * Once an admin account exists, the site is "in use". Empty tables then mean
 * the admin deleted rows on purpose — do NOT recreate them on page load.
 *
 * Override: SKYPC_SEED_DEMO=1 forces seed, SKYPC_SEED_DEMO=0 blocks seed.
 */

export function allowDemoSeedEnv() {
  if (String(process.env.SKYPC_SEED_DEMO || "").trim() === "1") return true;
  if (String(process.env.SKYPC_SEED_DEMO || "").trim() === "0") return false;
  // Never invent live commerce/content rows on Vercel / production.
  return process.env.NODE_ENV !== "production" && !process.env.VERCEL;
}

/** True when CMS is already being used (admin exists). */
export async function cmsIsInUse(prisma) {
  try {
    if (!prisma) return false;
    const admins = await prisma.adminUser.count();
    return admins > 0;
  } catch {
    return false;
  }
}

/**
 * Whether ensure/list helpers may insert demo rows.
 * Fresh DB (no admin) → yes in local/dev. After first admin → no.
 */
export async function shouldAutoSeedDemoRows(prisma) {
  if (String(process.env.SKYPC_SEED_DEMO || "").trim() === "1") return true;
  if (String(process.env.SKYPC_SEED_DEMO || "").trim() === "0") return false;
  if (!allowDemoSeedEnv()) return false;
  if (await cmsIsInUse(prisma)) return false;
  return true;
}
