import { prisma } from "./prisma";

export function slugify(input) {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function requireAdmin() {
  const { auth } = await import("./auth");
  const session = await auth();
  if (!session?.user?.id) {
    const error = new Error("Unauthorized");
    error.status = 401;
    throw error;
  }
  return session;
}

export async function writeAudit({ userId, action, entity, entityId, meta }) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: userId || null,
        action,
        entity: entity || null,
        entityId: entityId || null,
        metaJson: meta ? JSON.stringify(meta) : null
      }
    });
  } catch {
    // Audit should never break the main request.
  }
}

export function jsonError(message, status = 400) {
  return Response.json({ error: message }, { status });
}

export function parseJson(value, fallback) {
  try {
    return JSON.parse(value || "");
  } catch {
    return fallback;
  }
}
