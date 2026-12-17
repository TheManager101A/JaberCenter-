import { notFound } from "next/navigation";
import { Suspense } from "react";
import { T } from "@/lib/i18n";
import { ProductRow } from "@/components/store/product";
import { ProductView } from "@/components/store/product-view";
import { StoreShell } from "@/components/store/shell";
import { getProduct, getRelatedProducts } from "@/lib/store";

async function ProductContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const related = await getRelatedProducts(product.category?.id ?? null, product.id);
  return (
    <>
      <ProductView product={product} />
      {related.length > 0 && (
        <div className="bg-mist pb-16">
          <ProductRow title={<T ar="منتجات مشابهة" en="Related products" />} href={product.category ? `/c/${product.category.slug}` : "/shop"} products={related} />
        </div>
      )}
    </>
  );
}

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <StoreShell>
      <Suspense fallback={<div className="h-[70vh]" />}>
        <ProductContent params={params} />
      </Suspense>
    </StoreShell>
  );
}
