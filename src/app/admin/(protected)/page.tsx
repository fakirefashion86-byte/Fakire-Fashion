import Link from "next/link";
import { prisma } from "@/lib/prisma";
import OrdersPanel, { type OrdersParams } from "@/components/admin/OrdersPanel";
import { Icon, PageHeader, inr } from "@/components/admin/ui";

type Props = { searchParams: Promise<OrdersParams> };

const MONTHS = 6;
const monthKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}`;

export default async function AdminDashboardPage({ searchParams }: Props) {
  const params = await searchParams;
  const now = new Date();
  const since = new Date(now.getFullYear(), now.getMonth() - (MONTHS - 1), 1);
  const turnaroundSince = new Date(now.getFullYear(), now.getMonth() - 7, 1);

  const [
    pendingBookings,
    pendingTailors,
    pendingFeedback,
    pendingReviews,
    openComplaints,
    inFlight,
    revenueRows,
    deliveredStitch,
  ] = await Promise.all([
    prisma.stitchOrder.count({ where: { bookingStatus: "requested" } }),
    prisma.user.count({ where: { role: "tailor", approved: false } }),
    prisma.stitchFeedback.count({ where: { status: "pending" } }),
    prisma.productReview.count({ where: { status: "pending" } }),
    prisma.complaint.count({ where: { status: { not: "resolved" } } }),
    prisma.order.groupBy({
      by: ["status"],
      where: { status: { in: ["pending", "confirmed", "shipped", "out_for_delivery"] } },
      _count: { _all: true },
    }),
    prisma.order.findMany({
      where: { createdAt: { gte: since }, status: { not: "cancelled" } },
      select: { netAmount: true, createdAt: true },
    }),
    prisma.stitchOrder.findMany({
      where: { deliveryOtpVerifiedAt: { gte: turnaroundSince } },
      select: { createdAt: true, deliveryOtpVerifiedAt: true },
    }),
  ]);

  /* ---- Revenue per month (last 6) ---- */
  const months = Array.from({ length: MONTHS }, (_, i) => new Date(now.getFullYear(), now.getMonth() - (MONTHS - 1) + i, 1));
  const revenue = new Map<string, number>();
  for (const r of revenueRows) revenue.set(monthKey(r.createdAt), (revenue.get(monthKey(r.createdAt)) ?? 0) + Number(r.netAmount));
  const revSeries = months.map((m) => ({ label: m.toLocaleDateString("en-IN", { month: "short" }), value: revenue.get(monthKey(m)) ?? 0 }));
  const thisMonth = revSeries[MONTHS - 1].value;
  const lastMonth = revSeries[MONTHS - 2].value;
  const revDelta = lastMonth > 0 ? ((thisMonth - lastMonth) / lastMonth) * 100 : null;
  const revMax = Math.max(1, ...revSeries.map((r) => r.value));

  /* ---- Stitch turnaround (booking → delivery OTP verified), monthly average ---- */
  const tMonths = Array.from({ length: 8 }, (_, i) => new Date(now.getFullYear(), now.getMonth() - 7 + i, 1));
  const tBuckets = new Map<string, number[]>();
  for (const s of deliveredStitch) {
    if (!s.deliveryOtpVerifiedAt) continue;
    const days = (s.deliveryOtpVerifiedAt.getTime() - s.createdAt.getTime()) / 86_400_000;
    const k = monthKey(s.deliveryOtpVerifiedAt);
    tBuckets.set(k, [...(tBuckets.get(k) ?? []), days]);
  }
  const avg = (a?: number[]) => (a && a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  const tSeries = tMonths.map((m) => avg(tBuckets.get(monthKey(m))));
  const tNow = tSeries[7] ?? tSeries.filter((v): v is number => v != null).at(-1) ?? null;
  const tPrev = tSeries[6];
  const tDelta = tNow != null && tPrev != null ? tNow - tPrev : null;
  const line = buildLine(tSeries);

  /* ---- Orders in flight ---- */
  const flight = (s: string[]) => inFlight.filter((g) => s.includes(g.status)).reduce((a, g) => a + g._count._all, 0);
  const fPending = flight(["pending", "confirmed"]);
  const fShipped = flight(["shipped"]);
  const fOut = flight(["out_for_delivery"]);

  const attention = pendingBookings + pendingTailors + pendingFeedback + pendingReviews + openComplaints;

  return (
    <div>
      <PageHeader title="Dashboard" sub="Everything happening across the shop and the stitching studio.">
        <Link href="/admin/stitch-orders?tab=requested" className="adm-btn-ghost">
          Booking requests
        </Link>
        <Link href="/admin/products/new" className="adm-btn">
          {Icon.plus}
          Add product
        </Link>
      </PageHeader>

      <div className="adm-kpis">
        <div className="adm-kpi">
          <div className="adm-kpi-top">
            <span className="adm-kpi-label">Needs your attention</span>
            <span className="adm-kpi-ic ic-red">{Icon.alert}</span>
          </div>
          <div className="adm-kpi-value">
            {attention}
            <small>items</small>
          </div>
          <div className="adm-delta">{attention === 0 ? "All caught up" : "Waiting on you right now"}</div>
          <div className="adm-pending adm-kpi-foot">
            <Link href="/admin/stitch-orders?tab=requested">
              Bookings <b>{pendingBookings}</b>
            </Link>
            <Link href="/admin/tailors">
              Tailors <b>{pendingTailors}</b>
            </Link>
            <Link href="/admin/feedback">
              Reviews <b>{pendingFeedback + pendingReviews}</b>
            </Link>
            <Link href="/admin/complaints">
              Complaints <b>{openComplaints}</b>
            </Link>
          </div>
        </div>

        <div className="adm-kpi">
          <div className="adm-kpi-top">
            <span className="adm-kpi-label">
              Revenue · {now.toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
            </span>
            <span className="adm-kpi-ic ic-violet">{Icon.calendar}</span>
          </div>
          <div className="adm-kpi-value">{inr(thisMonth)}</div>
          <div className="adm-delta">
            {revDelta == null ? (
              "No sales last month to compare"
            ) : (
              <>
                <b className={revDelta >= 0 ? "t-up" : "t-bad"}>
                  {revDelta >= 0 ? "↑" : "↓"} {Math.abs(revDelta).toFixed(1)}%
                </b>{" "}
                from last month
              </>
            )}
          </div>
          <div className="adm-bars adm-kpi-foot">
            {revSeries.map((r, i) => (
              <div key={r.label} className={`bar ${i === MONTHS - 1 ? "hi" : ""}`} title={`${r.label}: ${inr(r.value)}`}>
                <i style={{ height: `${Math.max(3, (r.value / revMax) * 100)}%` }} />
                <span>{r.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="adm-kpi">
          <div className="adm-kpi-top">
            <span className="adm-kpi-label">Avg. stitch turnaround</span>
            <span className="adm-kpi-ic ic-green">{Icon.clock}</span>
          </div>
          <div className="adm-kpi-value">
            {tNow == null ? "—" : tNow.toFixed(tNow < 10 ? 1 : 0)}
            <small>days</small>
          </div>
          <div className="adm-delta">
            {tDelta == null ? (
              "Booking to verified delivery"
            ) : (
              <>
                <b className={tDelta <= 0 ? "t-good" : "t-bad"}>
                  {tDelta <= 0 ? "↓" : "↑"} {Math.abs(tDelta).toFixed(1)} days
                </b>{" "}
                from last month
              </>
            )}
          </div>
          <svg className="adm-line adm-kpi-foot" viewBox="0 0 240 96" preserveAspectRatio="none" aria-hidden>
            <defs>
              <linearGradient id="admLineFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#8a83e6" stopOpacity=".35" />
                <stop offset="1" stopColor="#8a83e6" stopOpacity="0" />
              </linearGradient>
            </defs>
            {line ? (
              <>
                <path d={`${line.path} L240 96 L0 96Z`} fill="url(#admLineFill)" />
                <path d={line.path} fill="none" stroke="#6b63c9" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              </>
            ) : (
              <path d="M0 80 L240 80" stroke="#e3e5ef" strokeWidth="2" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" />
            )}
          </svg>
        </div>

        <div className="adm-kpi">
          <div className="adm-kpi-top">
            <span className="adm-kpi-label">Orders in flight</span>
          </div>
          <Link href="/admin/orders?tab=transit" className="adm-corner" aria-label="Open orders in transit">
            {Icon.arrow}
          </Link>
          <div className="adm-kpi-value">{fPending + fShipped + fOut}</div>
          <div style={{ marginTop: 6 }}>
            <span className="adm-tag">Right now</span>
          </div>
          <div className="adm-stack adm-kpi-foot">
            <Link href="/admin/orders?tab=pending">
              <b>{fPending}</b>Pending
            </Link>
            <Link href="/admin/orders?tab=transit" className="hl">
              <b>{fShipped}</b>Shipped
            </Link>
            <Link href="/admin/orders?tab=transit">
              <b>{fOut}</b>Out for delivery
            </Link>
          </div>
        </div>
      </div>

      <div className="adm-filters">
        <div className="lbl">Quick filters</div>
        <form action="/admin/orders" className="adm-field">
          <input name="q" placeholder="Search order #, name or phone" aria-label="Search orders" />
          {Icon.search}
        </form>
        <Link href="/admin/orders?tab=pending" className="adm-chip-link">
          Pending orders <b>{fPending}</b>
        </Link>
        <Link href="/admin/stitch-orders?tab=requested" className="adm-chip-link">
          Booking requests <b>{pendingBookings}</b>
        </Link>
        <Link href="/admin/stitch-orders?tab=stitched" className="adm-chip-link">
          Ready to deliver
        </Link>
        <Link href="/admin/complaints" className="adm-chip-link">
          Open complaints <b>{openComplaints}</b>
        </Link>
      </div>

      <OrdersPanel basePath="/admin" params={params} title="Recent orders" take={12} />
    </div>
  );
}

/** Smooth-ish polyline across the 240×96 chart box; gaps (no data) are skipped. */
function buildLine(series: (number | null)[]) {
  const pts = series.map((v, i) => (v == null ? null : { x: (i / (series.length - 1)) * 240, v }));
  const valid = pts.filter((p): p is { x: number; v: number } => p != null);
  if (valid.length < 2) return null;
  const max = Math.max(...valid.map((p) => p.v));
  const min = Math.min(...valid.map((p) => p.v));
  const span = max - min || 1;
  // Fewer days is better, so a falling turnaround draws as a rising line.
  const y = (v: number) => 12 + ((v - min) / span) * 68;
  return { path: valid.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${y(p.v).toFixed(1)}`).join(" ") };
}
