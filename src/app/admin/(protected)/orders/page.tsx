import Link from "next/link";
import OrdersPanel, { type OrdersParams } from "@/components/admin/OrdersPanel";
import { Icon, PageHeader } from "@/components/admin/ui";

type Props = { searchParams: Promise<OrdersParams> };

export default async function AdminOrdersPage({ searchParams }: Props) {
  const params = await searchParams;

  return (
    <div>
      <PageHeader
        back="/admin"
        title="Orders"
        sub="Ready-made product orders — confirm, ship and verify delivery with OTP."
      >
        <Link href="/admin/delivery-boys" className="adm-btn-ghost">
          Delivery boys
        </Link>
      </PageHeader>

      <div className="adm-filters">
        <div className="lbl">
          Search {params.q && <span>1</span>}
        </div>
        <form action="/admin/orders" className="adm-field" style={{ maxWidth: 420 }}>
          {params.tab && <input type="hidden" name="tab" value={params.tab} />}
          <input name="q" defaultValue={params.q ?? ""} placeholder="Order #, customer name, phone or email" aria-label="Search orders" />
          {Icon.search}
        </form>
        {params.q && (
          <Link href={params.tab ? `/admin/orders?tab=${params.tab}` : "/admin/orders"} className="adm-chip-link">
            Clear “{params.q}” ✕
          </Link>
        )}
      </div>

      <OrdersPanel basePath="/admin/orders" params={params} title="All orders" />
    </div>
  );
}
