import Link from "next/link";
import type { OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import OrderStatusSelect from "./OrderStatusSelect";
import SplitPanel, { type PanelTab } from "./SplitPanel";
import { Avatar, Icon, inr, shortDate, statusLabel, timeAgo } from "./ui";

export type OrdersParams = { tab?: string; q?: string; sel?: string };

const TABS: { key: string; label: string; statuses?: OrderStatus[] }[] = [
  { key: "all", label: "All orders" },
  { key: "pending", label: "Pending", statuses: ["pending", "confirmed"] },
  { key: "transit", label: "In transit", statuses: ["shipped", "out_for_delivery"] },
  { key: "delivered", label: "Delivered", statuses: ["delivered"] },
  { key: "cancelled", label: "Cancelled", statuses: ["cancelled"] },
];

function buildHref(base: string, p: OrdersParams) {
  const sp = new URLSearchParams();
  if (p.tab && p.tab !== "all") sp.set("tab", p.tab);
  if (p.q) sp.set("q", p.q);
  if (p.sel) sp.set("sel", p.sel);
  const s = sp.toString();
  return s ? `${base}?${s}` : base;
}

export default async function OrdersPanel({
  basePath,
  params,
  title,
  take = 200,
}: {
  basePath: string;
  params: OrdersParams;
  title: string;
  take?: number;
}) {
  const tab = TABS.find((t) => t.key === params.tab) ?? TABS[0];
  const q = params.q?.trim();

  const search: Prisma.OrderWhereInput | undefined = q
    ? {
        OR: [
          { orderNumber: { contains: q, mode: "insensitive" } },
          { name: { contains: q, mode: "insensitive" } },
          { mobile: { contains: q } },
          { email: { contains: q, mode: "insensitive" } },
        ],
      }
    : undefined;

  const [orders, grouped] = await Promise.all([
    prisma.order.findMany({
      where: { ...search, ...(tab.statuses ? { status: { in: tab.statuses } } : {}) },
      orderBy: { createdAt: "desc" },
      take,
      include: { items: true, deliveryPerson: { select: { name: true } } },
    }),
    prisma.order.groupBy({ by: ["status"], where: search, _count: { _all: true } }),
  ]);

  const countFor = (statuses?: OrderStatus[]) =>
    grouped
      .filter((g) => !statuses || statuses.includes(g.status))
      .reduce((s, g) => s + g._count._all, 0);

  const tabs: PanelTab[] = TABS.map((t) => ({
    key: t.key,
    label: t.label,
    href: buildHref(basePath, { tab: t.key, q }),
    count: t.statuses ? countFor(t.statuses) : undefined,
  }));

  const explicit = params.sel ? orders.find((o) => String(o.id) === params.sel) : undefined;
  const selected = explicit ?? orders[0] ?? null;

  return (
    <SplitPanel
      title={title}
      tabs={tabs}
      activeTab={tab.key}
      rows={orders.map((o) => ({
        key: String(o.id),
        href: buildHref(basePath, { tab: tab.key, q, sel: String(o.id) }),
        name: o.name,
        title: `# ${o.orderNumber}`,
        sub: `${o.name} · ${timeAgo(o.createdAt)}`,
        chip: statusLabel(o.status),
        amount: inr(o.netAmount),
      }))}
      selectedKey={selected ? String(selected.id) : null}
      sheetOpen={Boolean(explicit)}
      closeHref={buildHref(basePath, { tab: tab.key, q })}
      sheetTitle={selected ? `# ${selected.orderNumber}` : ""}
      emptyText={q ? `No orders match “${q}”.` : "No orders here yet."}
      tools={
        <Link href="/admin/orders" title="All orders" aria-label="All orders">
          {Icon.open}
        </Link>
      }
      detail={selected ? <OrderDetailCard order={selected} /> : <EmptyDetail />}
    />
  );
}

function EmptyDetail() {
  return (
    <div className="adm-detail">
      <p className="adm-empty" style={{ color: "#e2e0ff" }}>
        Select an order to see its details.
      </p>
    </div>
  );
}

type OrderWithItems = Prisma.OrderGetPayload<{
  include: { items: true; deliveryPerson: { select: { name: true } } };
}>;

function OrderDetailCard({ order: o }: { order: OrderWithItems }) {
  const shown = o.items.slice(0, 3);
  const extra = o.items.length - shown.length;
  const otp = o.deliveryOtpVerifiedAt
    ? "Verified ✓"
    : o.status === "out_for_delivery"
      ? "Sent to customer"
      : o.status === "delivered"
        ? "Delivered"
        : "Generated on dispatch";
  const where = [o.area, o.city].filter(Boolean).join(", ");

  return (
    <div className="adm-detail">
      <div className="adm-dh">
        <div>
          <div className="adm-cap">Order details</div>
          <div className="adm-did">
            <strong># {o.orderNumber}</strong>
            <span className="adm-dchip">{statusLabel(o.status)}</span>
          </div>
        </div>
        <div>
          <div className="adm-cap">Payment</div>
          <div className="adm-big">
            {o.paymentMethod}
            <small className="capitalize">{o.paymentStatus === "pending" && o.paymentMethod === "COD" ? "Collect on delivery" : o.paymentStatus}</small>
          </div>
        </div>
        <div>
          <div className="adm-cap">Customer</div>
          <div className="adm-person">
            <Avatar name={o.name} />
            <div>
              <b>{o.name}</b>
              <small>
                {o.mobile}
                {where && ` · ${where}`}
              </small>
            </div>
          </div>
        </div>
      </div>

      <div className="adm-items">
        {shown.map((it) => (
          <div key={it.id} className="adm-item">
            <span className="arrow">{Icon.arrow}</span>
            <div className="v">{inr(Number(it.price) * it.qty)}</div>
            <div>
              <div className="n">{it.productName}</div>
              <div className="q">
                {[it.size && `Size ${it.size}`, it.color, `Qty ${it.qty}`].filter(Boolean).join(" · ")}
              </div>
            </div>
          </div>
        ))}
        <Link href={`/admin/orders/${o.id}`} className="adm-item add">
          <span className="plus">{extra > 0 ? `+${extra}` : Icon.open}</span>
          <span className="n">{extra > 0 ? `${extra} more item${extra > 1 ? "s" : ""}` : "Open full order"}</span>
        </Link>
      </div>

      <div className="adm-dinfo">
        <div>
          <small>Delivery person</small>
          <b>{o.deliveryPerson?.name ?? "Not assigned"}</b>
        </div>
        <div>
          <small>Delivery OTP</small>
          <b>{otp}</b>
        </div>
        <div>
          <small>Placed</small>
          <b>{shortDate(o.createdAt)}</b>
        </div>
      </div>

      <div className="adm-dfoot">
        <div className="adm-tot">
          <small>Sub total</small>
          <b>{inr(o.totalAmount)}</b>
        </div>
        <div className="adm-tot">
          <small>Discount</small>
          <b>{inr(o.discountAmount)}</b>
        </div>
        <div className="adm-tot">
          <small>Net amount</small>
          <b>{inr(o.netAmount)}</b>
        </div>
        <div className="adm-dacts">
          <Link href={`/orders/${o.id}/invoice`} className="adm-round" title="Invoice" aria-label="Invoice">
            {Icon.invoice}
          </Link>
          <OrderStatusSelect key={`${o.id}-${o.status}`} orderId={o.id} status={o.status} manageHref={`/admin/orders/${o.id}`} />
          <Link href={`/admin/orders/${o.id}`} className="adm-white">
            {o.status === "shipped" || o.status === "out_for_delivery" ? "Manage delivery" : "Open order"}
          </Link>
        </div>
      </div>
    </div>
  );
}
