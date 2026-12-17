import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductGrid } from "@/components/store/grid";
import { T } from "@/lib/i18n";
import { PageTitle, StoreShell } from "@/components/store/shell";
import { getCategory, getCategoryProducts } from "@/lib/store";

async function CategoryContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();
  const products = await getCategoryProducts(category.id);
  return (
    <>
      <PageTitle crumbs={[{ label: "الرئيسية", en: "Home", href: "/" }, { label: category.name, en: category.nameEn ?? undefined }]}><T ar={category.name} en={category.nameEn} /></PageTitle>
      <section className="mx-auto max-w-none px-4 py-10 md:px-8 xl:px-14">
        <ProductGrid products={products} />
      </section>
    </>
  );
}

export default function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <StoreShell>
      <Suspense fallback={<div className="h-96" />}>
        <CategoryContent params={params} />
      </Suspense>
    </StoreShell>
  );
}
