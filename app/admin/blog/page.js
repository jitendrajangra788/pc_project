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
      title="Blog"
      lead="Posts list · live public guides. Edit in the side panel — published items update /blog instantly."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin">
            Dashboard
          </Link>
          <a className="cms-btn cms-btn-primary" href="/blog" target="_blank" rel="noreferrer">
            Open public blog
          </a>
        </>
      }
    >
      <BlogManager initialItems={items.map(serializeBlogPost)} />
    </CmsShell>
  );
}
