import { prisma } from "@/lib/prisma";
import NewProductForm from "@/components/admin/NewProductForm";
import { PageHeader } from "@/components/admin/ui";

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { subCategories: { orderBy: { name: "asc" } } },
  });

  return (
    <div>
      <PageHeader back="/admin/products" title="New product" sub="Add details, images and sizes. It goes live as soon as it is active." />
      <NewProductForm
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          subCategories: c.subCategories.map((s) => ({ id: s.id, name: s.name })),
        }))}
      />
    </div>
  );
}
