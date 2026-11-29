import Link from "next/link";
import { prisma } from "@/lib/prisma";
import TailorRowActions from "@/components/admin/TailorRowActions";
import StaffTable from "@/components/admin/StaffTable";
import { PageHeader } from "@/components/admin/ui";

export default async function AdminTailorsPage() {
  const tailors = await prisma.user.findMany({
    where: { role: "tailor" },
    orderBy: [{ approved: "asc" }, { createdAt: "desc" }],
    select: { id: true, name: true, email: true, mobile: true, approved: true, createdAt: true },
  });

  const pending = tailors.filter((t) => !t.approved);
  const approved = tailors.filter((t) => t.approved);

  return (
    <div>
      <PageHeader back="/admin" title="Tailors" sub="Approve new tailors and manage who can take stitching visits.">
        <Link href="/admin/delivery-boys" className="adm-btn-ghost">
          Delivery boys
        </Link>
      </PageHeader>
      <StaffTable
        title="Waiting for approval"
        tone="pending"
        people={pending}
        dateLabel="Requested"
        empty="No pending requests."
        actions={(t) => <TailorRowActions tailorId={t.id} approved={t.approved} />}
      />
      <StaffTable
        title="Approved tailors"
        tone="approved"
        people={approved}
        dateLabel="Since"
        empty="No approved tailors yet."
        actions={(t) => <TailorRowActions tailorId={t.id} approved={t.approved} />}
      />
    </div>
  );
}
