import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ComplaintStatusSelect from "@/components/admin/ComplaintStatusSelect";
import { garmentLabel, formatSerialNumber } from "@/lib/garment";
import { Avatar, PageHeader, StatusPill, timeAgo } from "@/components/admin/ui";

export default async function AdminComplaintsPage() {
  const complaints = await prisma.complaint.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: { stitchOrder: { include: { stitchCategory: true } } },
  });
  const open = complaints.filter((c) => c.status !== "resolved").length;

  return (
    <div>
      <PageHeader
        back="/admin"
        title="Complaints"
        sub="Alteration and complaint requests raised against stitching orders."
      >
        <Link href="/admin/feedback" className="adm-btn-ghost">
          Feedback &amp; ratings
        </Link>
      </PageHeader>

      <div className="adm-card">
        <div className="adm-card-head">
          <h3>All requests · {complaints.length}</h3>
          <span className={`adm-pill-s ${open ? "p-red" : "p-green"}`}>{open ? `${open} open` : "All resolved"}</span>
        </div>
        {complaints.length === 0 ? (
          <p className="adm-empty-card">No complaints raised yet.</p>
        ) : (
          <div className="adm-feed">
            {complaints.map((c) => (
              <div key={c.id} className="adm-feed-item">
                <Avatar name={c.stitchOrder.customerName} />
                <div className="body">
                  <div className="t">
                    <div className="min-w-0">
                      <b>{c.subject}</b> <StatusPill status={c.status} />
                      <div>
                        <small>
                          {c.stitchOrder.customerName} · {garmentLabel(c.stitchOrder)} ·{" "}
                          <Link href={`/admin/stitch-orders/${c.stitchOrderId}`} className="adm-link" style={{ fontSize: 12 }}>
                            {formatSerialNumber(c.stitchOrder.serialNumber)}
                          </Link>{" "}
                          · {timeAgo(c.createdAt)}
                        </small>
                      </div>
                    </div>
                    <ComplaintStatusSelect complaintId={c.id} status={c.status} />
                  </div>
                  <p>{c.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
