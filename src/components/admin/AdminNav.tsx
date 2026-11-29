"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import LogoutButton from "@/components/LogoutButton";
import { Icon } from "./ui";

export type NavCounts = {
  orders: number;
  stitch: number;
  tailors: number;
  complaints: number;
  feedback: number;
  reviews: number;
  delivery: number;
};

// Desktop pill — primary sections. Everything else is reachable from the icon
// buttons in the top bar (desktop) or the "More" sheet (phone).
const PRIMARY = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/stitch-orders", label: "Stitch Orders" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/tailors", label: "Tailors" },
  { href: "/admin/complaints", label: "Complaints" },
  { href: "/admin/feedback", label: "Feedback" },
];

const isActive = (pathname: string, href: string) =>
  href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(href + "/");

export function AdminTopNav() {
  const pathname = usePathname();
  return (
    <nav className="adm-nav" aria-label="Admin sections">
      <div className="adm-pill">
        {PRIMARY.map((l) => (
          <Link key={l.href} href={l.href} className={isActive(pathname, l.href) ? "active" : ""}>
            {l.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

/** Icon shortcuts in the top bar (hidden on phone, where "More" covers them). */
export function AdminTopIcons() {
  const pathname = usePathname();
  const items = [
    { href: "/admin/categories", label: "Categories", icon: Icon.grid },
    { href: "/admin/delivery-boys", label: "Delivery boys", icon: Icon.truck },
    { href: "/admin/product-reviews", label: "Product reviews", icon: Icon.star },
    { href: "/admin/content", label: "Content", icon: Icon.doc },
    { href: "/admin/settings", label: "Settings", icon: Icon.gear },
  ];
  return (
    <>
      {items.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          title={i.label}
          aria-label={i.label}
          className={`adm-icon hide-sm ${isActive(pathname, i.href) ? "active" : ""}`}
        >
          {i.icon}
        </Link>
      ))}
    </>
  );
}

export function AdminBottomNav({ counts }: { counts: NavCounts }) {
  const pathname = usePathname();
  const [more, setMore] = useState(false);

  // Close the sheet whenever the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMore(false);
  }

  useEffect(() => {
    if (!more) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMore(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [more]);

  const moreItems = [
    { href: "/admin/customers", label: "Customers", icon: Icon.users },
    { href: "/admin/tailors", label: "Tailors", icon: Icon.user, count: counts.tailors },
    { href: "/admin/complaints", label: "Complaints", icon: Icon.chat, count: counts.complaints },
    { href: "/admin/feedback", label: "Feedback", icon: Icon.star, count: counts.feedback },
    { href: "/admin/product-reviews", label: "Reviews", icon: Icon.shield, count: counts.reviews },
    { href: "/admin/delivery-boys", label: "Delivery boys", icon: Icon.truck, count: counts.delivery },
    { href: "/admin/categories", label: "Categories", icon: Icon.grid },
    { href: "/admin/notifications", label: "Notifications", icon: Icon.bell },
    { href: "/admin/content", label: "Content", icon: Icon.doc },
    { href: "/admin/settings", label: "Settings", icon: Icon.gear },
    { href: "/", label: "View store", icon: Icon.store },
  ];
  const moreTotal = counts.tailors + counts.complaints + counts.feedback + counts.reviews + counts.delivery;
  const inMore = moreItems.some((i) => i.href !== "/" && isActive(pathname, i.href));

  const tabs = [
    { href: "/admin", label: "Home", icon: Icon.home },
    { href: "/admin/orders", label: "Orders", icon: Icon.bag, count: counts.orders },
    { href: "/admin/stitch-orders", label: "Stitch", icon: Icon.scissors, count: counts.stitch },
    { href: "/admin/products", label: "Products", icon: Icon.shirt },
  ];

  return (
    <>
      <nav className="adm-bottom" aria-label="Admin sections">
        {tabs.map((t) => (
          <Link key={t.href} href={t.href} className={isActive(pathname, t.href) && !more ? "active" : ""}>
            {t.icon}
            {t.label}
            {t.count ? <span className="badge">{t.count > 99 ? "99+" : t.count}</span> : null}
          </Link>
        ))}
        <button type="button" onClick={() => setMore(true)} className={inMore || more ? "active" : ""} aria-expanded={more}>
          {Icon.grid}
          More
          {moreTotal ? <span className="badge">{moreTotal > 99 ? "99+" : moreTotal}</span> : null}
        </button>
      </nav>

      <div className={`adm-more-back ${more ? "open" : ""}`} onClick={() => setMore(false)} />
      <div className={`adm-more ${more ? "open" : ""}`} role="dialog" aria-label="More sections" aria-hidden={!more}>
        <div className="grab" />
        <h4>More</h4>
        <div className="adm-more-grid">
          {moreItems.map((i) => (
            <Link
              key={i.href}
              href={i.href}
              tabIndex={more ? 0 : -1}
              className={i.href !== "/" && isActive(pathname, i.href) ? "active" : ""}
              onClick={() => setMore(false)}
            >
              <span className="ic">{i.icon}</span>
              {i.label}
              {i.count ? <span className="cnt">{i.count}</span> : null}
            </Link>
          ))}
          <div className="adm-logout-tile" style={{ background: "#fdecec", borderRadius: 16, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, padding: "14px 6px" }}>
            <span className="ic" style={{ color: "#e0524c" }}>{Icon.logout}</span>
            <LogoutButton />
          </div>
        </div>
      </div>
    </>
  );
}
