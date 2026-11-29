import Link from "next/link";
import type { Prisma, StitchStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { garmentLabel, formatSerialNumber } from "@/lib/garment";
import { estimatedDeliveryDate } from "@/lib/delivery";
import { buildDirectionsUrl } from "@/lib/directions";
import { PANT_MEASUREMENT_FIELDS, SHIRT_MEASUREMENT_FIELDS } from "@/lib/stitchMeasurements";
import BookingStatusActions from "./BookingStatusActions";
import StitchStatusSelect from "./StitchStatusSelect";
import VisitToggle from "./VisitToggle";
import SplitPanel, { type PanelTab } from "./SplitPanel";
import { Avatar, Icon, shortDate, statusLabel, timeAgo } from "./ui";

export type StitchParams = { tab?: string; q?: string; sel?: string };

type TabDef = { key: string; label: string; where?: Prisma.StitchOrderWhereInput };
const TABS: TabDef[] = [
  { key: "all", label: "All bookings" },
  { key: "requested", label: "Requests", where: { bookingStatus: "requested" } },
  ...(["not_started", "pending", "stitched", "out_for_delivery", "delivered"] as StitchStatus[]).map((s) => ({
    key: s,
    label: statusLabel(s),
    where: { status: s, bookingStatus: { not: "rejected" as const } },
  })),
];

const BASE = "/admin/stitch-orders";
function buildHref(p: StitchParams) {
  const sp = new URLSearchParams();
  if (p.tab && p.tab !== "all") sp.set("tab", p.tab);
  if (p.q) sp.set("q", p.q);
  if (p.sel) sp.set("sel", p.sel);
  const s = sp.toString();
  return s ? `${BASE}?${s}` : BASE;
}

const MEASURE_FIELDS = [...SHIRT_MEASUREMENT_FIELDS, ...PANT_MEASUREMENT_FIELDS];

export default async function StitchPanel({ params }: { params: StitchParams }) {
  const tab = TABS.find((t) => t.key === params.tab) ?? TABS[0];
  const q = params.q?.trim();
  const serial = q ? Number(q.replace(/\D/g, "")) : NaN;

  const search: Prisma.StitchOrderWhereInput | undefined = q
    ? {
        OR: [
          { customerName: { contains: q, mode: "insensitive" } },
          { customerMobile: { contains: q } },
          { customGarmentName: { contains: q, mode: "insensitive" } },
          { stitchCategory: { name: { contains: q, mode: "insensitive" } } },
          ...(Number.isFinite(serial) && serial > 0 ? [{ serialNumber: serial }] : []),
        ],
      }
    : undefined;

  const [orders, counts] = await Promise.all([
    prisma.stitchOrder.findMany({
      where: { AND: [search ?? {}, tab.where ?? {}] },
      orderBy: { createdAt: "desc" },
      take: 200,
      include: { stitchCategory: true },
    }),
    Promise.all(TABS.map((t) => (t.where ? prisma.stitchOrder.count({ where: { AND: [search ?? {}, t.where] } }) : null))),
  ]);

  const tabs: PanelTab[] = TABS.map((t, i) => ({
    key: t.key,
    label: t.label,
    href: buildHref({ tab: t.key, q }),
    count: counts[i] ?? undefined,
  }));

  const explicit = params.sel ? orders.find((o) => String(o.id) === params.sel) : undefined;
  const selected = explicit ?? orders[0] ?? null;

  return (
    <SplitPanel
      title="Stitch bookings"
      tabs={tabs}
      activeTab={tab.key}
      rows={orders.map((o) => ({
        key: String(o.id),
        href: buildHref({ tab: tab.key, q, sel: String(o.id) }),
        name: o.customerName,
        title: `# ${formatSerialNumber(o.serialNumber)}`,
        sub: `${o.customerName} · ${garmentLabel(o)}`,
        chip: o.bookingStatus === "accepted" ? statusLabel(o.status) : statusLabel(o.bookingStatus),
        amount: o.preferredDate.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      }))}
      selectedKey={selected ? String(selected.id) : null}
      sheetOpen={Boolean(explicit)}
      closeHref={buildHref({ tab: tab.key, q })}
      sheetTitle={selected ? `# ${formatSerialNumber(selected.serialNumber)}` : ""}
      emptyText={q ? `No bookings match “${q}”.` : "No bookings here yet."}
      detail={
        selected ? (
          <StitchDetailCard order={selected} />
        ) : (
          <div className="adm-detail">
            <p className="adm-empty" style={{ color: "#e2e0ff" }}>
              Select a booking to see its details.
            </p>
          </div>
        )
      }
    />
  );
}

type StitchWithCat = Prisma.StitchOrderGetPayload<{ include: { stitchCategory: true } }>;

function StitchDetailCard({ order: o }: { order: StitchWithCat }) {
  const m = (o.measurements ?? {}) as Record<string, unknown>;
  const filled = MEASURE_FIELDS.filter((f) => m[f.key] != null && String(m[f.key]).trim() !== "");
  const shown = filled.slice(0, 3);
  const where = [o.area, o.city].filter(Boolean).join(", ");
  const directions = buildDirectionsUrl({ latitude: o.latitude, longitude: o.longitude, address: o.customerAddress });

  return (
    <div className="adm-detail">
      <div className="adm-dh">
        <div>
          <div className="adm-cap">Booking details</div>
          <div className="adm-did">
            <strong># {formatSerialNumber(o.serialNumber)}</strong>
            <span className="adm-dchip">{statusLabel(o.bookingStatus)}</span>
            {o.bookingStatus === "accepted" && <span className="adm-dchip">{statusLabel(o.status)}</span>}
          </div>
        </div>
        <div>
          <div className="adm-cap">Garment</div>
          <div className="adm-big">
            {garmentLabel(o)}
            <small>Booked {timeAgo(o.createdAt)}</small>
          </div>
        </div>
        <div>
          <div className="adm-cap">Customer</div>
          <div className="adm-person">
            <Avatar name={o.customerName} />
            <div>
              <b>{o.customerName}</b>
              <small>
                {o.customerMobile}
                {where && ` · ${where}`}
              </small>
            </div>
          </div>
        </div>
      </div>

      <div className="adm-items">
        {shown.length === 0 ? (
          <div className="adm-item" style={{ gridColumn: "span 3" }}>
            <span className="arrow">{Icon.ruler}</span>
            <div className="v">No measurements yet</div>
            <div className="n">The tailor adds them at the home visit.</div>
          </div>
        ) : (
          shown.map((f) => (
            <div key={f.key} className="adm-item">
              <span className="arrow">{Icon.arrow}</span>
              <div className="v">{String(m[f.key])}&quot;</div>
              <div className="n">{f.label}</div>
            </div>
          ))
        )}
        <Link href={`/admin/stitch-orders/${o.id}`} className="adm-item add">
          <span className="plus">{filled.length > 3 ? `+${filled.length - 3}` : Icon.ruler}</span>
          <span className="n">{filled.length > 0 ? "All measurements" : "Add measurements"}</span>
        </Link>
      </div>

      <div className="adm-dinfo">
        <div>
          <small>Home visit</small>
          <b>
            {shortDate(o.preferredDate)} · {o.preferredTimeSlot}
          </b>
        </div>
        <div>
          <small>Visit status</small>
          <VisitToggle key={`v-${o.id}-${o.visitCompleted}`} orderId={o.id} completed={o.visitCompleted} />
        </div>
        <div>
          <small>Booking</small>
          <BookingStatusActions key={`b-${o.id}-${o.bookingStatus}`} orderId={o.id} bookingStatus={o.bookingStatus} />
        </div>
      </div>

      <div className="adm-dfoot">
        <div className="adm-tot">
          <small>Visit date</small>
          <b>{o.preferredDate.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</b>
        </div>
        <div className="adm-tot">
          <small>Est. delivery</small>
          <b>
            {o.status === "delivered"
              ? "Done"
              : estimatedDeliveryDate(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
          </b>
        </div>
        <div className="adm-tot">
          <small>Measurements</small>
          <b>{filled.length}</b>
        </div>
        <div className="adm-dacts">
          {directions && (
            <a href={directions} target="_blank" rel="noopener noreferrer" className="adm-round" title="Directions" aria-label="Directions">
              {Icon.open}
            </a>
          )}
          <StitchStatusSelect key={`s-${o.id}-${o.status}`} orderId={o.id} status={o.status} />
          <Link href={`/admin/stitch-orders/${o.id}`} className="adm-white">
            Open booking
          </Link>
        </div>
      </div>
    </div>
  );
}
