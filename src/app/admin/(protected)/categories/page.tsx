import { prisma } from "@/lib/prisma";
import CategoryManager from "@/components/admin/CategoryManager";
import { PageHeader } from "@/components/admin/ui";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { subCategories: { orderBy: { name: "asc" } } },
  });

  return (
    <div>
      <PageHeader back="/admin/products" title="Categories" sub="Group products into categories and sub-categories for the storefront." />
      <div className="adm-card">
        <CategoryManager
          categories={categories.map((c) => ({
            id: c.id,
            name: c.name,
            subCategories: c.subCategories.map((s) => ({ id: s.id, name: s.name })),
          }))}
        />
      </div>
    </div>
  );
}
