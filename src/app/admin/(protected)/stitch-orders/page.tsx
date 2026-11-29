import Link from "next/link";
import StitchPanel from "@/components/admin/StitchPanel";
import { Icon, PageHeader } from "@/components/admin/ui";

type Props = { searchParams: Promise<{ tab?: string; status?: string; q?: string; sel?: string }> };

export default async function AdminStitchOrdersPage({ searchParams }: Props) {
  const { tab, status, q, sel } = await searchParams;
  // `?status=` was the old filter param — keep those links working.
  const activeTab = tab ?? status;

  return (
    <div>
      <PageHeader
        back="/admin"
        title="Stitch Orders"
        sub="Home-visit bookings, measurements and stitching progress."
      >
        <Link href="/admin/tailors" className="adm-btn-ghost">
          Tailors
        </Link>
      </PageHeader>

      <div className="adm-filters">
        <div className="lbl">Search {q && <span>1</span>}</div>
        <form action="/admin/stitch-orders" className="adm-field" style={{ maxWidth: 420 }}>
          {activeTab && <input type="hidden" name="tab" value={activeTab} />}
          <input name="q" defaultValue={q ?? ""} placeholder="Serial #, customer, phone or garment" aria-label="Search bookings" />
          {Icon.search}
        </form>
        {q && (
          <Link href={activeTab ? `/admin/stitch-orders?tab=${activeTab}` : "/admin/stitch-orders"} className="adm-chip-link">
            Clear “{q}” ✕
          </Link>
        )}
      </div>

      <StitchPanel params={{ tab: activeTab, q, sel }} />
    </div>
  );
}
