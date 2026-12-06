import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, slugify, writeAudit } from "@/lib/cms";
import { revalidateCmsBlog } from "@/lib/cms-revalidate";
import { serializeBlogPost } from "@/lib/blog";

const blogSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(3),
  slug: z.string().optional().nullable(),
  excerpt: z.string().optional().nullable(),
  body: z.string().optional().nullable(),
  coverImageUrl: z.string().optional().nullable(),
  coverAlt: z.string().optional().nullable(),
  category: z.string().optional().nullable(),
  author: z.string().optional().nullable(),
  tags: z.union([z.array(z.string()), z.string()]).optional().nullable(),
  keywords: z.string().optional().nullable(),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
  h1: z.string().optional().nullable(),
  h2: z.string().optional().nullable(),
  h3: z.string().optional().nullable(),
  canonicalUrl: z.string().optional().nullable(),
  noIndex: z.boolean().optional(),
  schemaJson: z.string().optional().nullable(),
  publishedAt: z.string().optional().nullable(),
  sortOrder: z.number().int().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional()
});

function parsePublishedAt(value, status) {
  if (value) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return date;
  }
  if (status === "PUBLISHED") return new Date();
  return null;
}

function normalizeTags(value) {
  const list = Array.isArray(value)
    ? value
    : String(value || "")
        .split(",")
        .map((tag) => tag.trim());
  return [...new Set(list.map((tag) => String(tag || "").trim()).filter(Boolean))];
}

function toData(body, { forCreate = false } = {}) {
  const status = body.status || "PUBLISHED";
  return {
    title: body.title.trim(),
    slug: slugify(body.slug || body.title),
    excerpt: body.excerpt?.trim() || "",
    body: body.body || "",
    coverImageUrl: body.coverImageUrl?.trim() || null,
    coverAlt: body.coverAlt?.trim() || null,
    category: body.category?.trim() || null,
    author: body.author?.trim() || "SKYPC technicians",
    tagsJson: JSON.stringify(normalizeTags(body.tags)),
    keywords: body.keywords?.trim() || null,
    seoTitle: body.seoTitle?.trim() || null,
    seoDescription: body.seoDescription?.trim() || null,
    h1: body.h1?.trim() || null,
    h2: body.h2?.trim() || null,
    h3: body.h3?.trim() || null,
    canonicalUrl: body.canonicalUrl?.trim() || null,
    noIndex: Boolean(body.noIndex),
    schemaJson: body.schemaJson?.trim() || null,
    publishedAt: parsePublishedAt(body.publishedAt, status),
    sortOrder: body.sortOrder ?? 0,
    status
  };
}

export async function GET(request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const q = String(searchParams.get("q") || "").trim();
    const status = searchParams.get("status");
    const rows = await prisma.blogPost.findMany({
      where: {
        AND: [
          q
            ? {
                OR: [
                  { title: { contains: q } },
                  { excerpt: { contains: q } },
                  { slug: { contains: q } },
                  { category: { contains: q } }
                ]
              }
            : {},
          status ? { status } : {}
        ]
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }, { sortOrder: "asc" }]
    });
    return Response.json({ items: rows.map(serializeBlogPost) });
  } catch (error) {
    return jsonError(error.message || "Failed to load blog posts", error.status || 500);
  }
}

export async function POST(request) {
  try {
    const session = await requireAdmin();
    const body = blogSchema.parse(await request.json());
    const data = toData(body, { forCreate: true });
    const existing = await prisma.blogPost.findUnique({ where: { slug: data.slug } });
    if (existing) return jsonError("A post with this slug already exists", 400);
    const created = await prisma.blogPost.create({ data });
    await writeAudit({
      userId: session.user.id,
      action: "blog.create",
      entity: "BlogPost",
      entityId: created.id
    });
    revalidateCmsBlog(created.slug);
    return Response.json({ item: serializeBlogPost(created) }, { status: 201 });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid blog payload", 400);
    if (String(error?.message || "").includes("Unique constraint")) {
      return jsonError("A post with this slug already exists", 400);
    }
    return jsonError(error.message || "Failed to create blog post", error.status || 500);
  }
}

export async function PUT(request) {
  try {
    const session = await requireAdmin();
    const body = blogSchema.extend({ id: z.string().min(1) }).parse(await request.json());
    const data = toData(body);
    const clash = await prisma.blogPost.findFirst({
      where: { slug: data.slug, NOT: { id: body.id } }
    });
    if (clash) return jsonError("A post with this slug already exists", 400);
    const updated = await prisma.blogPost.update({
      where: { id: body.id },
      data
    });
    await writeAudit({
      userId: session.user.id,
      action: "blog.update",
      entity: "BlogPost",
      entityId: updated.id
    });
    revalidateCmsBlog(updated.slug);
    return Response.json({ item: serializeBlogPost(updated) });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid blog payload", 400);
    return jsonError(error.message || "Failed to update blog post", error.status || 500);
  }
}

export async function DELETE(request) {
  try {
    const session = await requireAdmin();
    const id = String(new URL(request.url).searchParams.get("id") || "").trim();
    if (!id) return jsonError("Blog post id is required", 400);
    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) return jsonError("Blog post not found", 404);
    await prisma.blogPost.delete({ where: { id } });
    await writeAudit({
      userId: session.user.id,
      action: "blog.delete",
      entity: "BlogPost",
      entityId: id
    });
    revalidateCmsBlog(existing.slug);
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error.message || "Failed to delete blog post", error.status || 500);
  }
}
