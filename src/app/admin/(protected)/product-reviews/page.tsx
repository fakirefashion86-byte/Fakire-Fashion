import Link from "next/link";
import { prisma } from "@/lib/prisma";
import FeedbackModerationActions from "@/components/admin/FeedbackModerationActions";
import { Avatar, PageHeader, StatusPill, timeAgo } from "@/components/admin/ui";

export default async function AdminProductReviewsPage() {
  const reviews = await prisma.productReview.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: { product: { select: { id: true, name: true } }, user: { select: { name: true } } },
  });
  const pending = reviews.filter((r) => r.status === "pending").length;

  return (
    <div>
      <PageHeader back="/admin" title="Product Reviews" sub="Approve or hide customer reviews shown on product pages.">
        <Link href="/admin/feedback" className="adm-btn-ghost">
          Stitching feedback
        </Link>
      </PageHeader>

      <div className="adm-card">
        <div className="adm-card-head">
          <h3>All reviews · {reviews.length}</h3>
          <span className={`adm-pill-s ${pending ? "p-violet" : "p-green"}`}>{pending ? `${pending} to review` : "All reviewed"}</span>
        </div>
        {reviews.length === 0 ? (
          <p className="adm-empty-card">No product reviews submitted yet.</p>
        ) : (
          <div className="adm-feed">
            {reviews.map((r) => (
              <div key={r.id} className="adm-feed-item">
                <Avatar name={r.user.name} />
                <div className="body">
                  <div className="t">
                    <div className="min-w-0">
                      <b>{r.user.name}</b> <StatusPill status={r.status} />
                      <div>
                        <small>
                          <Link href={`/admin/products/${r.product.id}`} className="adm-link" style={{ fontSize: 12 }}>
                            {r.product.name}
                          </Link>{" "}
                          · {timeAgo(r.createdAt)}
                        </small>
                      </div>
                      <div className="adm-stars" aria-label={`${r.rating} out of 5`}>
                        {"★".repeat(r.rating)}
                        {"☆".repeat(5 - r.rating)}
                      </div>
                    </div>
                    <FeedbackModerationActions feedbackId={r.id} status={r.status} endpoint="/api/admin/product-reviews" />
                  </div>
                  {r.comment && <p>{r.comment}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
