import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import CmsShell from "@/components/CmsShell";
import BlogManager from "@/components/BlogManager";
import { ensureLegacyBlogPostsInDb, serializeBlogPost } from "@/lib/blog";

export const metadata = {
  title: "Blog | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminBlogPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const items = await ensureLegacyBlogPostsInDb();

  return (
    <CmsShell
      title="Blog Management"
      lead="Posts list · TipTap editor · publish updates /blog, RSS, and sitemap automatically."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin">
            Dashboard
          </Link>
          <a className="cms-btn cms-btn-ghost" href="/blog" target="_blank" rel="noreferrer">
            Open public blog
          </a>
          <Link className="cms-btn cms-btn-primary" href="/admin/blog/new">
            + Add Blog Post
          </Link>
        </>
      }
    >
      <BlogManager initialItems={items.map(serializeBlogPost)} />
    </CmsShell>
  );
}
