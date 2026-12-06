import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import CmsShell from "@/components/CmsShell";
import BlogPostEditor from "@/components/BlogPostEditor";
import { ensureLegacyBlogPostsInDb, serializeBlogPost } from "@/lib/blog";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: "Edit Blog Post | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminEditBlogPostPage({ params }) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const { id } = await params;
  const postId = String(id || "").trim();
  if (!postId) notFound();

  const row = await prisma.blogPost.findUnique({ where: { id: postId } });
  if (!row) notFound();

  const rows = await ensureLegacyBlogPostsInDb();
  const items = rows.map(serializeBlogPost);
  const categoryOptions = [...new Set(items.map((p) => p.category).filter(Boolean))];
  const authorOptions = [...new Set(items.map((p) => p.author).filter(Boolean))];

  return (
    <CmsShell
      title="Edit Blog Post"
      lead="Update content, SEO, schedule, and publishing options."
      actions={
        <Link className="cms-btn cms-btn-ghost" href="/admin/blog">
          Back to Blogs
        </Link>
      }
    >
      <BlogPostEditor
        mode="edit"
        initialPost={serializeBlogPost(row)}
        categoryOptions={categoryOptions}
        authorOptions={authorOptions}
      />
    </CmsShell>
  );
}
