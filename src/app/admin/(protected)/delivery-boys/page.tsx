import Link from "next/link";
import { prisma } from "@/lib/prisma";
import DeliveryBoyRowActions from "@/components/admin/DeliveryBoyRowActions";
import StaffTable from "@/components/admin/StaffTable";
import { PageHeader } from "@/components/admin/ui";

export default async function AdminDeliveryBoysPage() {
  const deliveryBoys = await prisma.user.findMany({
    where: { role: "delivery" },
    orderBy: [{ approved: "asc" }, { createdAt: "desc" }],
    select: { id: true, name: true, email: true, mobile: true, approved: true, createdAt: true },
  });

  const pending = deliveryBoys.filter((d) => !d.approved);
  const approved = deliveryBoys.filter((d) => d.approved);

  return (
    <div>
      <PageHeader back="/admin" title="Delivery Boys" sub="Approve riders who hand-deliver orders and confirm them with the customer's OTP.">
        <Link href="/admin/orders?tab=transit" className="adm-btn-ghost">
          Orders in transit
        </Link>
      </PageHeader>
      <StaffTable
        title="Waiting for approval"
        tone="pending"
        people={pending}
        dateLabel="Requested"
        empty="No pending requests."
        actions={(d) => <DeliveryBoyRowActions deliveryBoyId={d.id} approved={d.approved} />}
      />
      <StaffTable
        title="Approved delivery boys"
        tone="approved"
        people={approved}
        dateLabel="Since"
        empty="No approved delivery boys yet."
        actions={(d) => <DeliveryBoyRowActions deliveryBoyId={d.id} approved={d.approved} />}
      />
    </div>
  );
}
