import type { Metadata } from "next";
import { ProductGrid } from "@/components/store/grid";
import { PageTitle, StoreShell } from "@/components/store/shell";
import { T } from "@/lib/i18n";
import { getAllProducts } from "@/lib/store";

export const metadata: Metadata = { title: "آخر المنتجات | Jaber Center" };

export default async function ShopPage() {
  const products = await getAllProducts();
  return (
    <StoreShell>
      <PageTitle crumbs={[{ label: "الرئيسية", en: "Home", href: "/" }, { label: "آخر المنتجات", en: "Latest products" }]}><T ar="آخر المنتجات" en="Latest products" /></PageTitle>
      <section className="mx-auto max-w-none px-4 py-10 md:px-8 xl:px-14">
        <ProductGrid products={products} />
      </section>
    </StoreShell>
  );
}
