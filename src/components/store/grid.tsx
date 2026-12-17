import { T } from "@/lib/i18n";
import { ProductCard } from "./product";
import type { StoreProduct } from "@/lib/catalog";

export function ProductGrid({ products }: { products: StoreProduct[] }) {
  if (!products.length) {
    return (
      <div className="rounded-sm bg-mist p-12 text-center text-lg font-bold text-navy">
        <T ar="ما في منتجات بهذا القسم حالياً. تابعنا قريباً." en="No products in this section yet. Check back soon." />
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-4 2xl:grid-cols-5">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
