import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProductRowActions from "@/components/admin/ProductRowActions";
import { Icon, PageHeader, inr } from "@/components/admin/ui";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      category: true,
      variants: true,
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      _count: { select: { reviews: true } },
    },
  });

  const stockOf = (p: (typeof products)[number]) => p.variants.reduce((s, v) => s + v.qty, 0);
  const live = products.filter((p) => p.status).length;
  const out = products.filter((p) => p.variants.length > 0 && stockOf(p) === 0).length;
  const low = products.filter((p) => {
    const s = stockOf(p);
    return s > 0 && s < 5;
  }).length;
  const noSizes = products.filter((p) => p.variants.length === 0).length;

  const kpis = [
    { label: "Live on store", value: live, tone: "ic-green" },
    { label: "Low stock (<5)", value: low, tone: "ic-violet" },
    { label: "Out of stock", value: out, tone: "ic-red" },
    { label: "No sizes yet", value: noSizes, tone: "ic-red" },
  ];

  return (
    <div>
      <PageHeader back="/admin" title="Products" sub="Catalogue, stock and visibility on the storefront.">
        <Link href="/admin/categories" className="adm-btn-ghost">
          Categories
        </Link>
        <Link href="/admin/products/new" className="adm-btn">
          {Icon.plus}
          New product
        </Link>
      </PageHeader>

      <div className="adm-kpis compact">
        {kpis.map((k) => (
          <div key={k.label} className="adm-kpi sm">
            <div className="adm-kpi-top">
              <span className="adm-kpi-label">{k.label}</span>
              <span className={`adm-kpi-ic ${k.tone}`}>{Icon.shirt}</span>
            </div>
            <div className="adm-kpi-value">{k.value}</div>
          </div>
        ))}
      </div>

      <div className="adm-card" style={{ marginTop: 16 }}>
        <div className="adm-card-head">
          <h3>All products · {products.length}</h3>
        </div>
        {products.length === 0 ? (
          <p className="adm-empty-card">No products yet.</p>
        ) : (
          <div className="adm-tbl-wrap">
            <table className="adm-tbl">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Visibility</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const stock = stockOf(p);
                  const img = p.images[0]?.url;
                  return (
                    <tr key={p.id}>
                      <td data-label="Product">
                        <Link href={`/admin/products/${p.id}`} className="adm-cell">
                          {img ? (
                            // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail, URLs may be any uploaded host
                            <img src={img} alt="" width={42} height={52} className="shrink-0 rounded-lg object-cover" style={{ width: 42, height: 52 }} />
                          ) : (
                            <span className="shrink-0 rounded-lg" style={{ width: 42, height: 52, background: "linear-gradient(160deg,#e3e1fa,#fff)" }} />
                          )}
                          <span className="min-w-0">
                            <b>{p.name}</b>
                            <small>{p.code}</small>
                          </span>
                        </Link>
                      </td>
                      <td data-label="Category">{p.category.name}</td>
                      <td data-label="Price">
                        <b style={{ color: "var(--a-ink)", fontWeight: 500 }}>{inr(p.price)}</b>
                        {Number(p.mrp) > Number(p.price) && (
                          <small className="adm-muted" style={{ marginLeft: 6, textDecoration: "line-through" }}>
                            {inr(p.mrp)}
                          </small>
                        )}
                      </td>
                      <td data-label="Stock">
                        {p.variants.length === 0 ? (
                          <span className="adm-pill-s p-grey">No sizes yet</span>
                        ) : stock === 0 ? (
                          <span className="adm-pill-s p-red">Out of stock</span>
                        ) : (
                          <span className={`adm-pill-s ${stock < 5 ? "p-amber" : "p-green"}`}>{stock} in stock</span>
                        )}
                      </td>
                      <td data-label="Visibility">
                        <span className={`adm-pill-s ${p.status ? "p-violet" : "p-grey"}`}>{p.status ? "Active" : "Hidden"}</span>
                      </td>
                      <td data-label="">
                        <div className="flex items-center gap-4">
                          <Link href={`/admin/products/${p.id}`} className="adm-link">
                            Edit
                          </Link>
                          <ProductRowActions productId={p.id} status={p.status} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
