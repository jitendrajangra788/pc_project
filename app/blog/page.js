import SiteFrame from "../../components/SiteFrame";
import JsonLd from "../../components/JsonLd";
import { safeReadLegacy } from "../../lib/legacy";
import { getCachedCmsPageSeo, getCachedPublicBlogCards } from "../../lib/cms-cache";
import { applySeoHeadings, legacyPageMetadata, pageMetadata } from "../../lib/seo";
import { applyBlogListToHtml, ensureLegacyBlogPostsImported } from "../../lib/blog";

export const revalidate = 300;

export async function generateMetadata() {
  const page = safeReadLegacy("blog/index.html");
  const seo = await getCachedCmsPageSeo("blog");
  if (seo) {
    return pageMetadata({
      title: seo.title || page.title,
      description: seo.description || page.description,
      path: "/blog",
      image: "/images/laptop-repair.jpg?v=4",
      noIndex: seo.noIndex,
      canonicalUrl: seo.canonicalUrl
    });
  }
  return legacyPageMetadata(page, "/blog", { image: "/images/laptop-repair.jpg?v=4" });
}

export default async function BlogPage() {
  const page = safeReadLegacy("blog/index.html");
  const seo = await getCachedCmsPageSeo("blog");
  await ensureLegacyBlogPostsImported();
  const posts = await getCachedPublicBlogCards();
  let html = posts.length ? applyBlogListToHtml(page.html, posts) : page.html;
  if (seo) html = applySeoHeadings(html, seo);
  return (
    <>
      <JsonLd data={seo?.schemaJson} />
      <SiteFrame html={html} kind="site" />
    </>
  );
}
