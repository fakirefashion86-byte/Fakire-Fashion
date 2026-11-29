import Link from "next/link";
import type { ReactNode } from "react";

/* ---------- Icons (stroke icons sized by CSS) ---------- */
const P = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
export const Icon = {
  plus: <svg viewBox="0 0 24 24" {...P} strokeWidth={2}><path d="M12 5v14M5 12h14" /></svg>,
  back: <svg viewBox="0 0 24 24" {...P} strokeWidth={2}><path d="M15 6l-6 6 6 6M9 12h11" /></svg>,
  arrow: <svg viewBox="0 0 24 24" {...P} strokeWidth={2}><path d="M7 17L17 7M9 7h8v8" /></svg>,
  close: <svg viewBox="0 0 24 24" {...P} strokeWidth={2}><path d="M6 6l12 12M18 6L6 18" /></svg>,
  search: <svg viewBox="0 0 24 24" {...P} strokeWidth={2}><circle cx="11" cy="11" r="6" /><path d="M20 20l-4-4" /></svg>,
  alert: <svg viewBox="0 0 24 24" {...P} strokeWidth={2}><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5v.5" /></svg>,
  calendar: <svg viewBox="0 0 24 24" {...P}><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M4 10h16M9 3v4M15 3v4" /></svg>,
  clock: <svg viewBox="0 0 24 24" {...P}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>,
  invoice: <svg viewBox="0 0 24 24" {...P}><path d="M6 3h9l4 4v14H6z" /><path d="M9 12h7M9 16h5" /></svg>,
  open: <svg viewBox="0 0 24 24" {...P}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>,
  home: <svg viewBox="0 0 24 24" {...P}><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z" /></svg>,
  bag: <svg viewBox="0 0 24 24" {...P}><path d="M5 8h14l-1 12H6z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>,
  scissors: <svg viewBox="0 0 24 24" {...P}><circle cx="6" cy="7" r="2.5" /><circle cx="6" cy="17" r="2.5" /><path d="M8 8.5L20 17M8 15.5L20 7" /></svg>,
  shirt: <svg viewBox="0 0 24 24" {...P}><path d="M9 3l3 2 3-2 5 3-2 4-2-1v12H8V9l-2 1-2-4z" /></svg>,
  grid: <svg viewBox="0 0 24 24" {...P}><rect x="4" y="4" width="7" height="7" rx="2" /><rect x="13" y="4" width="7" height="7" rx="2" /><rect x="4" y="13" width="7" height="7" rx="2" /><rect x="13" y="13" width="7" height="7" rx="2" /></svg>,
  users: <svg viewBox="0 0 24 24" {...P}><circle cx="9" cy="8" r="3.5" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.5a3.5 3.5 0 0 1 0 7M21 20c0-2.6-1.6-4.8-4-5.6" /></svg>,
  user: <svg viewBox="0 0 24 24" {...P}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" /></svg>,
  truck: <svg viewBox="0 0 24 24" {...P}><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="18" r="1.8" /><circle cx="17" cy="18" r="1.8" /></svg>,
  chat: <svg viewBox="0 0 24 24" {...P}><path d="M4 5h16v11H9l-5 4z" /><path d="M12 8v3M12 13.5v.5" /></svg>,
  star: <svg viewBox="0 0 24 24" {...P}><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" /></svg>,
  shield: <svg viewBox="0 0 24 24" {...P}><path d="M12 3l7 4v5c0 4.5-3 8-7 9-4-1-7-4.5-7-9V7z" /></svg>,
  bell: <svg viewBox="0 0 24 24" {...P}><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z" /><path d="M10 20a2 2 0 0 0 4 0" /></svg>,
  doc: <svg viewBox="0 0 24 24" {...P}><path d="M6 3h9l4 4v14H6z" /><path d="M9 12h7M9 16h5" /></svg>,
  gear: <svg viewBox="0 0 24 24" {...P}><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" /></svg>,
  store: <svg viewBox="0 0 24 24" {...P}><path d="M4 9l1.5-5h13L20 9M4 9h16v11H4zM4 9a3 3 0 0 0 5 2 3 3 0 0 0 6 0 3 3 0 0 0 5-2" /></svg>,
  logout: <svg viewBox="0 0 24 24" {...P}><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" /></svg>,
  ruler: <svg viewBox="0 0 24 24" {...P}><path d="M3 17L17 3l4 4L7 21z" /><path d="M7 13l2 2M10 10l2 2M13 7l2 2" /></svg>,
};

/* ---------- Avatar with stable pastel colour ---------- */
const AV = ["#c8c5f2", "#f6d7c3", "#cfe8dc", "#f3d2e0", "#d5e3f6", "#efe3b8"];
export function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .slice(0, 2)
      .join("") || "?"
  );
}
export function Avatar({ name, className = "" }: { name: string; className?: string }) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (
    <span className={`adm-avatar ${className}`} style={{ background: AV[h % AV.length] }} aria-hidden>
      {initials(name)}
    </span>
  );
}

/* ---------- Page header ---------- */
export function PageHeader({
  title,
  sub,
  back,
  children,
}: {
  title: ReactNode;
  sub?: ReactNode;
  back?: string;
  children?: ReactNode;
}) {
  return (
    <div className="adm-head">
      <div className="l">
        {back && (
          <Link href={back} className="adm-back" aria-label="Back">
            {Icon.back}
          </Link>
        )}
        <div className="min-w-0">
          <h1 className="adm-h1">{title}</h1>
          {sub && <p className="adm-sub">{sub}</p>}
        </div>
      </div>
      {children && <div className="adm-actions">{children}</div>}
    </div>
  );
}

/* ---------- Status pill ---------- */
const TONE: Record<string, string> = {
  pending: "p-amber",
  requested: "p-amber",
  open: "p-red",
  in_progress: "p-amber",
  not_started: "p-grey",
  confirmed: "p-violet",
  accepted: "p-violet",
  shipped: "p-violet",
  stitched: "p-violet",
  out_for_delivery: "p-navy",
  delivered: "p-green",
  resolved: "p-green",
  approved: "p-green",
  paid: "p-green",
  active: "p-green",
  cancelled: "p-red",
  rejected: "p-red",
  hidden: "p-grey",
  failed: "p-red",
  refunded: "p-grey",
};
export const statusLabel = (s: string) => s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
export function StatusPill({ status, label }: { status: string; label?: string }) {
  return <span className={`adm-pill-s ${TONE[status] ?? "p-grey"}`}>{label ?? statusLabel(status)}</span>;
}

export const inr = (v: number | string | { toString(): string }) =>
  "₹" + Math.round(Number(v)).toLocaleString("en-IN");

export function timeAgo(d: Date) {
  const s = Math.round((Date.now() - d.getTime()) / 1000);
  if (s < 60) return "Just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hour${h > 1 ? "s" : ""} ago`;
  const days = Math.round(h / 24);
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export const shortDate = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
