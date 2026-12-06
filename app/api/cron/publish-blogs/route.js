import { publishDueScheduledPosts } from "@/lib/blog";
import { revalidateCmsBlog } from "@/lib/cms-revalidate";
import { jsonError } from "@/lib/cms";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorize(request) {
  const secret = String(process.env.CRON_SECRET || process.env.AUTH_SECRET || "").trim();
  if (!secret) return process.env.NODE_ENV !== "production";
  const header = String(request.headers.get("authorization") || "");
  const bearer = header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : "";
  const query = new URL(request.url).searchParams.get("secret") || "";
  return bearer === secret || query === secret;
}

async function run(request) {
  if (!authorize(request)) return jsonError("Unauthorized", 401);
  const result = await publishDueScheduledPosts();
  for (const item of result.items || []) {
    revalidateCmsBlog(item.slug);
  }
  return Response.json({
    ok: true,
    published: result.published || 0,
    items: (result.items || []).map((item) => ({ id: item.id, slug: item.slug, title: item.title }))
  });
}

export async function GET(request) {
  return run(request);
}

export async function POST(request) {
  return run(request);
}
