import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { garmentLabel, formatSerialNumber } from "@/lib/garment";
import { Avatar, Icon, PageHeader, StatusPill, inr, shortDate } from "@/components/admin/ui";

type Props = { params: Promise<{ id: string }> };

export default async function AdminCustomerDetailPage({ params }: Props) {
  const { id } = await params;
  const customer = await prisma.user.findUnique({
    where: { id: Number(id) },
    include: {
      orders: { orderBy: { createdAt: "desc" }, include: { items: true } },
      stitchOrders: { orderBy: { createdAt: "desc" }, include: { stitchCategory: true } },
    },
  });

  if (!customer || customer.role !== "customer") notFound();

  const spent = customer.orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + Number(o.netAmount), 0);
  const kpis = [
    { label: "Orders", value: customer.orders.length, icon: Icon.bag, tone: "ic-violet" },
    { label: "Stitch orders", value: customer.stitchOrders.length, icon: Icon.scissors, tone: "ic-violet" },
    { label: "Total spent", value: inr(spent), icon: Icon.calendar, tone: "ic-green" },
    { label: "Customer since", value: customer.createdAt.toLocaleDateString("en-IN", { month: "short", year: "numeric" }), icon: Icon.clock, tone: "ic-green" },
  ];

  return (
    <div>
      <PageHeader
        back="/admin/customers"
        title={
          <span className="flex items-center gap-3">
            <Avatar name={customer.name} />
            {customer.name}
          </span>
        }
        sub={
          <>
            {customer.email} · {customer.mobile || "no mobile on file"}
            {customer.address && <> · {customer.address}</>}
          </>
        }
      />

      <div className="adm-kpis compact">
        {kpis.map((k) => (
          <div key={k.label} className="adm-kpi sm">
            <div className="adm-kpi-top">
              <span className="adm-kpi-label">{k.label}</span>
              <span className={`adm-kpi-ic ${k.tone}`}>{k.icon}</span>
            </div>
            <div className="adm-kpi-value">{k.value}</div>
          </div>
        ))}
      </div>

      <div className="adm-grid-2" style={{ marginTop: 16 }}>
        <div className="adm-card">
          <div className="adm-card-head">
            <h3>Orders · {customer.orders.length}</h3>
          </div>
          {customer.orders.length === 0 ? (
            <p className="adm-empty-card">No orders yet.</p>
          ) : (
            <div className="adm-tbl-wrap">
              <table className="adm-tbl">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {customer.orders.map((o) => (
                    <tr key={o.id}>
                      <td data-label="Order #">
                        <Link href={`/admin/orders/${o.id}`} className="adm-link">
                          {o.orderNumber}
                        </Link>
                      </td>
                      <td data-label="Items">{o.items.length}</td>
                      <td data-label="Total">{inr(o.netAmount)}</td>
                      <td data-label="Status">
                        <StatusPill status={o.status} />
                      </td>
                      <td data-label="Date">{shortDate(o.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="adm-card" style={{ marginTop: 0 }}>
          <div className="adm-card-head">
            <h3>Stitching orders · {customer.stitchOrders.length}</h3>
          </div>
          {customer.stitchOrders.length === 0 ? (
            <p className="adm-empty-card">No stitching orders yet.</p>
          ) : (
            <div className="adm-tbl-wrap">
              <table className="adm-tbl">
                <thead>
                  <tr>
                    <th>Serial #</th>
                    <th>Garment</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {customer.stitchOrders.map((o) => (
                    <tr key={o.id}>
                      <td data-label="Serial #">
                        <Link href={`/admin/stitch-orders/${o.id}`} className="adm-link">
                          {formatSerialNumber(o.serialNumber)}
                        </Link>
                      </td>
                      <td data-label="Garment">{garmentLabel(o)}</td>
                      <td data-label="Status">
                        <StatusPill status={o.bookingStatus === "accepted" ? o.status : o.bookingStatus} />
                      </td>
                      <td data-label="Date">{shortDate(o.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
