import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { jsonError } from "@/lib/cms";
import { publicCustomer } from "@/lib/customer-auth";
import { jsonWithCustomerSession, readCustomerSession } from "@/lib/customer-session";
import { UPLOAD_DIR } from "@/lib/media";
import { getPrisma, isCmsDatabaseReady, publicDbError } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 3 * 1024 * 1024; // 3 MB
const ALLOWED_MIME = new Map([
  ["image/jpeg", ".jpg"],
  ["image/jpg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["image/gif", ".gif"]
]);

async function removeOldAvatarFile(avatarUrl) {
  const url = String(avatarUrl || "");
  if (!url.startsWith("/uploads/avatars/")) return;
  const name = path.basename(url);
  if (!name || name.includes("..")) return;
  const filePath = path.join(UPLOAD_DIR, "avatars", name);
  await fs.unlink(filePath).catch(() => {});
}

export async function POST(request) {
  try {
    const session = await readCustomerSession();
    if (!session?.phone) {
      return jsonError("Login required. Phone + password se login karein.", 401);
    }
    if (!isCmsDatabaseReady()) {
      return jsonError("Profile photo upload abhi available nahi hai.", 503);
    }

    const form = await request.formData();
    const file = form.get("file");
    if (!file || typeof file === "string") {
      return jsonError("Please choose an image file.", 400);
    }

    const mime = String(file.type || "").toLowerCase();
    const ext = ALLOWED_MIME.get(mime);
    if (!ext) {
      return jsonError("Only JPG, PNG, WebP or GIF images are allowed.", 400);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!buffer.length) return jsonError("Empty image file.", 400);
    if (buffer.length > MAX_BYTES) {
      return jsonError("Image must be 3 MB or smaller.", 400);
    }

    const prisma = getPrisma();
    const current = await prisma.customer.findUnique({
      where: { phone: session.phone }
    });
    if (!current) {
      return jsonError("Customer account not found.", 404);
    }

    const avatarsDir = path.join(UPLOAD_DIR, "avatars");
    await fs.mkdir(avatarsDir, { recursive: true });
    const filename = `cust-${current.id.slice(-8)}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
    const targetPath = path.join(avatarsDir, filename);
    const tmpPath = `${targetPath}.tmp-${process.pid}`;
    await fs.writeFile(tmpPath, buffer);
    await fs.rename(tmpPath, targetPath);

    const avatarUrl = `/uploads/avatars/${filename}`;
    const saved = await prisma.customer.update({
      where: { id: current.id },
      data: { avatarUrl }
    });

    if (current.avatarUrl && current.avatarUrl !== avatarUrl) {
      await removeOldAvatarFile(current.avatarUrl);
    }

    const customer = publicCustomer(saved);
    return jsonWithCustomerSession({ ok: true, avatarUrl, customer }, customer);
  } catch (error) {
    console.error("customer avatar upload failed", error);
    return jsonError(publicDbError(error, "Failed to upload profile photo."), 503);
  }
}

export async function DELETE() {
  try {
    const session = await readCustomerSession();
    if (!session?.phone) {
      return jsonError("Login required.", 401);
    }
    if (!isCmsDatabaseReady()) {
      return jsonError("Service unavailable.", 503);
    }

    const prisma = getPrisma();
    const current = await prisma.customer.findUnique({
      where: { phone: session.phone }
    });
    if (!current) {
      return jsonError("Customer account not found.", 404);
    }

    const oldUrl = current.avatarUrl;
    const saved = await prisma.customer.update({
      where: { id: current.id },
      data: { avatarUrl: null }
    });
    await removeOldAvatarFile(oldUrl);

    const customer = publicCustomer(saved);
    return jsonWithCustomerSession({ ok: true, customer }, customer);
  } catch (error) {
    console.error("customer avatar delete failed", error);
    return jsonError(publicDbError(error, "Failed to remove profile photo."), 503);
  }
}
