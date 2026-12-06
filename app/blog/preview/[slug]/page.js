import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import SiteFrame from "@/components/SiteFrame";
import {
  buildBlogPostHtml,
  getBlogPostBySlugAnyStatus,
  listRelatedBlogPosts
} from "@/lib/blog";
import { parseBlogPreviewToken, previewCookieName } from "@/lib/blog-preview";

export const dynamic = "force-dynamic";
export const robots = { index: false, follow: false };

export const metadata = {
  title: "Blog preview | SKYPC",
  robots: { index: false, follow: false }
};

export default async function BlogPreviewPage({ params, searchParams }) {
  const { slug } = await params;
  const query = await searchParams;
  const jar = await cookies();
  const cookieToken = jar.get(previewCookieName())?.value || "";
  const queryToken = String(query?.token || "");
  const parsed = parseBlogPreviewToken(queryToken) || parseBlogPreviewToken(cookieToken);
  if (!parsed || parsed.slug !== slug) notFound();

  const post = await getBlogPostBySlugAnyStatus(slug);
  if (!post) notFound();

  const related = await listRelatedBlogPosts(post, 3);
  const built = buildBlogPostHtml(post, related);
  if (!built?.html) notFound();

  const banner = `<div style="position:sticky;top:0;z-index:99;padding:10px 16px;background:#0b2144;color:#fff;font:650 13px/1.4 system-ui,sans-serif;text-align:center">Preview · ${String(post.status || "DRAFT")} · not public</div>`;
  return <SiteFrame html={`${banner}${built.html}`} kind="site" />;
}
