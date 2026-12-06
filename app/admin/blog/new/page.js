import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import CmsShell from "@/components/CmsShell";
import BlogPostEditor from "@/components/BlogPostEditor";
import { ensureLegacyBlogPostsInDb, serializeBlogPost } from "@/lib/blog";

export const metadata = {
  title: "Add Blog Post | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminNewBlogPostPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const rows = await ensureLegacyBlogPostsInDb();
  const items = rows.map(serializeBlogPost);
  const categoryOptions = [
    ...new Set(items.map((p) => String(p.category || "").trim()).filter((c) => c.length > 1))
  ];
  const authorOptions = [...new Set(items.map((p) => p.author).filter(Boolean))];

  return (
    <CmsShell title="Blog" lead="">
      <BlogPostEditor mode="create" categoryOptions={categoryOptions} authorOptions={authorOptions} />
    </CmsShell>
  );
}
