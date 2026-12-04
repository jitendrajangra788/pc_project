import { notFound } from "next/navigation";
import SiteFrame from "../../../components/SiteFrame";
import { blogSlugs, readBlog } from "../../../lib/legacy";
import { pageMetadata } from "../../../lib/seo";

const BLOG_IMAGES = {
  "laptop-repair-jaipur": "/images/laptop-repair.jpg?v=4",
  "cctv-installation-jaipur": "/images/cctv-install.jpg?v=4",
  "computer-amc-jaipur": "/images/computer-amc.jpg?v=4",
  "slow-wifi-jaipur": "/images/slow-wifi.jpg?v=4"
};

export function generateStaticParams() {
  return blogSlugs().map((slug) => ({ slug }));
}

export function generateMetadata({ params }) {
  const page = readBlog(params.slug);
  if (!page) return {};
  return pageMetadata({
    title: page.title,
    description: page.description,
    path: "/blog/" + params.slug,
    image: BLOG_IMAGES[params.slug] || "/images/laptop-repair.jpg?v=4",
    type: "article"
  });
}

export default function BlogPostPage({ params }) {
  const page = readBlog(params.slug);
  if (!page) notFound();
  return <SiteFrame html={page.html} kind="site" />;
}
