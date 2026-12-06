import { z } from "zod";
import { jsonError, requireAdmin } from "@/lib/cms";
import { listPublishedBlogPosts } from "@/lib/blog";
import { getPrisma, isCmsDatabaseReady, prisma } from "@/lib/prisma";

const schema = z.object({
  title: z.string().optional().nullable(),
  body: z.string().optional().nullable(),
  tags: z.union([z.array(z.string()), z.string()]).optional().nullable(),
  category: z.string().optional().nullable(),
  excludeSlug: z.string().optional().nullable()
});

function tokensFrom(...parts) {
  return [
    ...new Set(
      parts
        .join(" ")
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((w) => w.length > 3)
    )
  ];
}

export async function POST(request) {
  try {
    await requireAdmin();
    const body = schema.parse(await request.json());
    const exclude = String(body.excludeSlug || "").trim();
    const tags = Array.isArray(body.tags)
      ? body.tags
      : String(body.tags || "")
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);
    const needle = tokensFrom(body.title || "", body.body || "", body.category || "", tags.join(" "));

    const posts = (await listPublishedBlogPosts()).filter((p) => p.slug !== exclude);
    const postSuggestions = posts
      .map((post) => {
        let score = 0;
        if (body.category && post.category && String(body.category).toLowerCase() === String(post.category).toLowerCase()) {
          score += 4;
        }
        for (const tag of tags) {
          if ((post.tags || []).some((t) => String(t).toLowerCase() === tag.toLowerCase())) score += 3;
        }
        const hay = `${post.title} ${post.excerpt} ${(post.tags || []).join(" ")}`.toLowerCase();
        for (const word of needle) if (hay.includes(word)) score += 1;
        return {
          type: "blog",
          title: post.title,
          href: `/blog/${post.slug}`,
          markdown: `[${post.title}](/blog/${post.slug})`,
          score,
          meta: post.category || "Blog"
        };
      })
      .filter((row) => row.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);

    let serviceSuggestions = [];
    if (isCmsDatabaseReady() && getPrisma()) {
      const services = await prisma.service.findMany({
        where: { status: "PUBLISHED", available: true },
        select: { name: true, slug: true, shortDescription: true },
        take: 40
      });
      serviceSuggestions = services
        .map((svc) => {
          let score = 0;
          const hay = `${svc.name} ${svc.shortDescription || ""}`.toLowerCase();
          for (const word of needle) if (hay.includes(word)) score += 1;
          return {
            type: "service",
            title: svc.name,
            href: `/${svc.slug}`,
            markdown: `[${svc.name}](/${svc.slug})`,
            score,
            meta: "Service"
          };
        })
        .filter((row) => row.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 4);
    }

    return Response.json({
      items: [...postSuggestions, ...serviceSuggestions].sort((a, b) => b.score - a.score).slice(0, 8)
    });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid payload", 400);
    return jsonError(error.message || "Failed to load suggestions", error.status || 500);
  }
}
