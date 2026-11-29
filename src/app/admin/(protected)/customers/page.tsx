import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { Avatar, Icon, PageHeader, inr, shortDate } from "@/components/admin/ui";

type Props = { searchParams: Promise<{ q?: string }> };

export default async function AdminCustomersPage({ searchParams }: Props) {
  const { q: rawQ } = await searchParams;
  const q = rawQ?.trim();
  const where: Prisma.UserWhereInput = {
    role: "customer",
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { mobile: { contains: q } },
          ],
        }
      : {}),
  };

  const [customers, spend] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { orders: true, stitchOrders: true } } },
    }),
    prisma.order.groupBy({
      by: ["userId"],
      where: { status: { not: "cancelled" } },
      _sum: { netAmount: true },
    }),
  ]);
  const spent = new Map(spend.map((s) => [s.userId, Number(s._sum.netAmount ?? 0)]));

  return (
    <div>
      <PageHeader back="/admin" title="Customers" sub="Everyone who has shopped or booked a stitching visit." />

      <div className="adm-card">
        <div className="adm-card-head">
          <h3>
            {customers.length} customer{customers.length === 1 ? "" : "s"}
            {q && <span className="adm-muted" style={{ fontWeight: 400 }}> matching “{q}”</span>}
          </h3>
          <form action="/admin/customers" className="adm-field" style={{ maxWidth: 320, flex: "1 1 260px" }}>
            <input name="q" defaultValue={q ?? ""} placeholder="Search name, email or phone" aria-label="Search customers" />
            {Icon.search}
          </form>
        </div>

        {customers.length === 0 ? (
          <p className="adm-empty-card">{q ? "No customers match that search." : "No customers yet."}</p>
        ) : (
          <div className="adm-tbl-wrap">
            <table className="adm-tbl">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Mobile</th>
                  <th>Orders</th>
                  <th>Stitch orders</th>
                  <th>Total spent</th>
                  <th>Joined</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td data-label="Customer">
                      <Link href={`/admin/customers/${c.id}`} className="adm-cell">
                        <Avatar name={c.name} />
                        <span className="min-w-0">
                          <b>{c.name}</b>
                          <small>{c.email}</small>
                        </span>
                      </Link>
                    </td>
                    <td data-label="Mobile">{c.mobile || "—"}</td>
                    <td data-label="Orders">{c._count.orders}</td>
                    <td data-label="Stitch orders">{c._count.stitchOrders}</td>
                    <td data-label="Total spent">
                      <b style={{ color: "var(--a-ink)", fontWeight: 500 }}>{inr(spent.get(c.id) ?? 0)}</b>
                    </td>
                    <td data-label="Joined">{shortDate(c.createdAt)}</td>
                    <td data-label="">
                      <Link href={`/admin/customers/${c.id}`} className="adm-link">
                        View profile
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
