import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CmsShell from "@/components/CmsShell";
import FaqsManager from "@/components/FaqsManager";
import { serializeFaq } from "@/lib/faqs";

export const metadata = {
  title: "FAQs | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminFaqsPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const items = await prisma.faq.findMany({
    orderBy: [{ sortOrder: "asc" }, { question: "asc" }]
  });

  return (
    <CmsShell
      title="FAQs"
      lead="Blog-style desk · add, edit and publish FAQs in the side panel."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin">
            Dashboard
          </Link>
          <a className="cms-btn cms-btn-primary" href="/faqs" target="_blank" rel="noreferrer">
            Open /faqs
          </a>
        </>
      }
    >
      <FaqsManager initialItems={items.map(serializeFaq)} />
    </CmsShell>
  );
}
