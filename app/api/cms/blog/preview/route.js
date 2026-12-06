import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { jsonError, requireAdmin } from "@/lib/cms";
import { createBlogPreviewToken, previewCookieName, previewCookieOptions } from "@/lib/blog-preview";
import { prisma } from "@/lib/prisma";

export async function POST(request) {
  try {
    await requireAdmin();
    const body = await request.json().catch(() => ({}));
    const slug = String(body.slug || "").trim();
    const id = String(body.id || "").trim();
    if (!slug && !id) return jsonError("slug or id required", 400);

    const row = id
      ? await prisma.blogPost.findUnique({ where: { id } })
      : await prisma.blogPost.findFirst({ where: { slug } });
    if (!row) return jsonError("Blog post not found", 404);

    const token = createBlogPreviewToken(row.slug);
    const jar = await cookies();
    jar.set(previewCookieName(), token, previewCookieOptions());

    return Response.json({
      ok: true,
      slug: row.slug,
      previewUrl: `/blog/preview/${encodeURIComponent(row.slug)}?token=${encodeURIComponent(token)}`
    });
  } catch (error) {
    return jsonError(error.message || "Preview failed", error.status || 500);
  }
}

export async function GET(request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const slug = String(searchParams.get("slug") || "").trim();
    if (!slug) return jsonError("slug required", 400);
    const row = await prisma.blogPost.findFirst({ where: { slug } });
    if (!row) return jsonError("Blog post not found", 404);
    const token = createBlogPreviewToken(row.slug);
    const jar = await cookies();
    jar.set(previewCookieName(), token, previewCookieOptions());
    return NextResponse.redirect(new URL(`/blog/preview/${encodeURIComponent(row.slug)}`, request.url));
  } catch (error) {
    return jsonError(error.message || "Preview failed", error.status || 500);
  }
}
