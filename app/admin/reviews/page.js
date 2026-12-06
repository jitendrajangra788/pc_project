import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import CmsShell from "@/components/CmsShell";
import ReviewsManager from "@/components/ReviewsManager";
import { ensureCommerceExtras, serializeReview } from "@/lib/commerce";

export const metadata = {
  title: "Reviews | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const data = await ensureCommerceExtras();

  return (
    <CmsShell
      title="Reviews"
      lead="Published reviews appear on the homepage. Keep status Published to show them live."
      actions={
        <Link className="cms-btn cms-btn-primary" href="/admin/customers">
          Customers
        </Link>
      }
    >
      <ReviewsManager initialItems={data.reviews.map(serializeReview)} />
    </CmsShell>
  );
}
