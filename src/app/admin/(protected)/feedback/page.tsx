import Link from "next/link";
import { prisma } from "@/lib/prisma";
import FeedbackModerationActions from "@/components/admin/FeedbackModerationActions";
import { garmentLabel, formatSerialNumber } from "@/lib/garment";
import { Avatar, PageHeader, StatusPill, timeAgo } from "@/components/admin/ui";

export default async function AdminFeedbackPage() {
  const feedback = await prisma.stitchFeedback.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: { stitchOrder: { include: { stitchCategory: true } } },
  });
  const pending = feedback.filter((f) => f.status === "pending").length;
  const avg = feedback.length ? feedback.reduce((s, f) => s + f.rating, 0) / feedback.length : null;

  return (
    <div>
      <PageHeader
        back="/admin"
        title="Feedback & Ratings"
        sub="Moderate stitching ratings before they appear publicly."
      >
        <Link href="/admin/product-reviews" className="adm-btn-ghost">
          Product reviews
        </Link>
      </PageHeader>

      <div className="adm-card">
        <div className="adm-card-head">
          <h3>
            Stitching feedback · {feedback.length}
            {avg != null && (
              <span className="adm-muted" style={{ fontWeight: 400 }}>
                {" "}
                · avg {avg.toFixed(1)} ★
              </span>
            )}
          </h3>
          <span className={`adm-pill-s ${pending ? "p-violet" : "p-green"}`}>{pending ? `${pending} to review` : "All reviewed"}</span>
        </div>
        {feedback.length === 0 ? (
          <p className="adm-empty-card">No feedback submitted yet.</p>
        ) : (
          <div className="adm-feed">
            {feedback.map((f) => (
              <div key={f.id} className="adm-feed-item">
                <Avatar name={f.stitchOrder.customerName} />
                <div className="body">
                  <div className="t">
                    <div className="min-w-0">
                      <b>{f.stitchOrder.customerName}</b> <StatusPill status={f.status} />
                      <div>
                        <small>
                          {garmentLabel(f.stitchOrder)} ·{" "}
                          <Link href={`/admin/stitch-orders/${f.stitchOrderId}`} className="adm-link" style={{ fontSize: 12 }}>
                            {formatSerialNumber(f.stitchOrder.serialNumber)}
                          </Link>{" "}
                          · {timeAgo(f.createdAt)}
                        </small>
                      </div>
                      <div className="adm-stars" aria-label={`${f.rating} out of 5`}>
                        {"★".repeat(f.rating)}
                        {"☆".repeat(5 - f.rating)}
                      </div>
                    </div>
                    <FeedbackModerationActions feedbackId={f.id} status={f.status} />
                  </div>
                  {f.comment && <p>{f.comment}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
