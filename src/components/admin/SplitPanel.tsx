import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar, Icon } from "./ui";

export type PanelTab = { key: string; label: string; href: string; count?: number };
export type PanelRow = {
  key: string;
  href: string;
  name: string;
  title: string;
  sub: string;
  chip: string;
  amount?: string;
};

/**
 * Dark list + violet detail card from the admin design.
 * Desktop: the detail sits beside the list (first row selected by default).
 * Phone: the detail is a bottom sheet, open only when the URL names a row
 * (`?sel=`), and `closeHref` drops that param again — no client JS needed.
 */
export default function SplitPanel({
  title,
  tabs,
  activeTab,
  rows,
  selectedKey,
  sheetOpen,
  closeHref,
  sheetTitle,
  detail,
  tools,
  emptyText = "Nothing here right now.",
}: {
  title: string;
  tabs: PanelTab[];
  activeTab: string;
  rows: PanelRow[];
  selectedKey: string | null;
  sheetOpen: boolean;
  closeHref: string;
  sheetTitle: string;
  detail: ReactNode;
  tools?: ReactNode;
  emptyText?: string;
}) {
  return (
    <div className={`adm-panel ${sheetOpen ? "open" : ""}`}>
      <nav className="adm-tabs" aria-label="Filter">
        {tabs.map((t) => (
          <Link key={t.key} href={t.href} scroll={false} className={t.key === activeTab ? "active" : ""}>
            {t.label}
            {t.count != null && <span className="n">{t.count}</span>}
          </Link>
        ))}
      </nav>
      {tools && <div className="adm-panel-tools">{tools}</div>}

      <div className="min-w-0">
        <div className="adm-list-head">{title}</div>
        <div className="adm-list">
          {rows.length === 0 ? (
            <div className="adm-empty">{emptyText}</div>
          ) : (
            rows.map((r) => (
              <Link
                key={r.key}
                href={r.href}
                scroll={false}
                className={`adm-row ${r.key === selectedKey ? "active" : ""}`}
                aria-current={r.key === selectedKey ? "true" : undefined}
              >
                <Avatar name={r.name} />
                <span className="meta">
                  <b>{r.title}</b>
                  <small>{r.sub}</small>
                </span>
                <span className="chip">{r.chip}</span>
                {r.amount && <span className="amt">{r.amount}</span>}
              </Link>
            ))
          )}
        </div>
      </div>

      {sheetOpen && <Link href={closeHref} scroll={false} className="adm-backdrop" aria-label="Close details" />}
      <div className="adm-detail-wrap">
        <div className="adm-sheet-bar">
          <b>{sheetTitle}</b>
          <Link href={closeHref} scroll={false} aria-label="Close">
            {Icon.close}
          </Link>
        </div>
        {detail}
      </div>
    </div>
  );
}
