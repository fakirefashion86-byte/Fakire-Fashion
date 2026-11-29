import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import StitchOrderDetail from "@/components/admin/StitchOrderDetail";
import DeleteOrderButton from "@/components/admin/DeleteOrderButton";
import { formatSerialNumber } from "@/lib/garment";
import { PageHeader } from "@/components/admin/ui";

export default async function AdminStitchOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [order, deliveryBoys] = await Promise.all([
    prisma.stitchOrder.findUnique({
      where: { id: Number(id) },
      include: {
        stitchCategory: true,
        feedback: true,
        complaints: { orderBy: { createdAt: "desc" } },
        deliveryPerson: { select: { name: true } },
      },
    }),
    prisma.user.findMany({
      where: { role: "delivery", approved: true },
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    }),
  ]);
  if (!order) notFound();

  return (
    <div>
      <PageHeader
        back={`/admin/stitch-orders?sel=${order.id}`}
        title={`Booking ${formatSerialNumber(order.serialNumber)}`}
        sub={`${order.customerName} · booked ${order.createdAt.toDateString()}`}
      >
        <DeleteOrderButton orderId={order.id} redirectTo="/admin/stitch-orders" />
      </PageHeader>
      <StitchOrderDetail order={order} isAdmin deliveryBoys={deliveryBoys} />
    </div>
  );
}
