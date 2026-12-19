import { notFound } from "next/navigation";
import SiteFrame from "../../../components/SiteFrame";
import { blogSlugs, readBlog } from "../../../lib/legacy";
import { pageMetadata } from "../../../lib/seo";
import {
  buildBlogPostHtml,
  getPublishedBlogPostBySlug,
  listPublishedBlogPosts,
  listRelatedBlogPosts,
  resolveBlogSeoTitle
} from "../../../lib/blog";

export const revalidate = 300;

const BLOG_IMAGES = {
  "laptop-repair-jaipur": "/images/laptop-repair.jpg?v=4",
  "cctv-installation-jaipur": "/images/cctv-install.jpg?v=4",
  "computer-amc-jaipur": "/images/computer-amc.jpg?v=4",
  "slow-wifi-jaipur": "/images/slow-wifi.jpg?v=4"
};

export async function generateStaticParams() {
  const cms = await listPublishedBlogPosts();
  const slugs = new Set([...blogSlugs(), ...cms.map((post) => post.slug)]);
  return [...slugs].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const cms = await getPublishedBlogPostBySlug(slug);
  if (cms) {
    const keywordBits = [
      cms.keywords,
      Array.isArray(cms.tags) ? cms.tags.join(", ") : "",
      cms.category
    ]
      .filter(Boolean)
      .join(", ");
    return pageMetadata({
      title: resolveBlogSeoTitle(cms),
      description: cms.seoDescription || cms.excerpt || cms.title,
      path: "/blog/" + slug,
      image: cms.coverImageUrl || BLOG_IMAGES[slug] || "/images/laptop-repair.jpg?v=4",
      imageAlt: cms.coverAlt || cms.title,
      type: "article",
      noIndex: Boolean(cms.noIndex),
      canonicalUrl: cms.canonicalUrl || "",
      keywords: keywordBits
    });
  }
  const page = readBlog(slug);
  if (!page) return {};
  return pageMetadata({
    title: page.title,
    description: page.description,
    path: "/blog/" + slug,
    image: BLOG_IMAGES[slug] || "/images/laptop-repair.jpg?v=4",
    type: "article"
  });
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const cms = await getPublishedBlogPostBySlug(slug);
  if (cms) {
    const related = await listRelatedBlogPosts(cms, 3);
    const built = buildBlogPostHtml(cms, related);
    if (!built?.html) notFound();
    return <SiteFrame html={built.html} kind="site" />;
  }
  const page = readBlog(slug);
  if (!page) notFound();
  return <SiteFrame html={page.html} kind="site" />;
}
