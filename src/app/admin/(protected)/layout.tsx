import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import LogoutButton from "@/components/LogoutButton";
import NotificationBell from "@/components/NotificationBell";
import PushOptIn from "@/components/PushOptIn";
import { AdminBottomNav, AdminTopIcons, AdminTopNav, type NavCounts } from "@/components/admin/AdminNav";
import { Icon, initials } from "@/components/admin/ui";
import "./admin.css";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/admin/login");

  // Badge counts for the nav — things waiting on the admin.
  const [orders, stitch, tailors, complaints, feedback, reviews, delivery] = await Promise.all([
    prisma.order.count({ where: { status: { in: ["pending", "confirmed"] } } }),
    prisma.stitchOrder.count({ where: { bookingStatus: "requested" } }),
    prisma.user.count({ where: { role: "tailor", approved: false } }),
    prisma.complaint.count({ where: { status: { not: "resolved" } } }),
    prisma.stitchFeedback.count({ where: { status: "pending" } }),
    prisma.productReview.count({ where: { status: "pending" } }),
    prisma.user.count({ where: { role: "delivery", approved: false } }),
  ]);
  const counts: NavCounts = { orders, stitch, tailors, complaints, feedback, reviews, delivery };
  const attention = stitch + tailors + complaints + feedback + reviews + delivery;

  return (
    <div className="adm-root">
      <div className="adm-shell">
        <header className="adm-top">
          <Link href="/admin" className="adm-brand">
            <span className="adm-brand-mark">F</span>
            <span>
              <b>FAKIRE</b>
              <small>Admin · Tailored for you</small>
            </span>
          </Link>
          <span className="adm-count" title="Items waiting on you">
            {attention}
          </span>
          <AdminTopNav />
          <div className="adm-tools">
            <AdminTopIcons />
            <span className="adm-push">
              <PushOptIn />
            </span>
            <span className="adm-bell">
              <NotificationBell endpoint="/api/admin/notifications" />
            </span>
            <Link href="/" className="adm-icon hide-sm" title="View store" aria-label="View store">
              {Icon.store}
            </Link>
            <span className="adm-logout hide-sm">
              <LogoutButton />
            </span>
            <span className="adm-me" title={session.name ?? "Admin"}>
              {initials(session.name ?? "Admin").slice(0, 1)}
            </span>
          </div>
        </header>

        <div className="adm-content min-w-0">{children}</div>
      </div>
      <AdminBottomNav counts={counts} />
    </div>
  );
}
