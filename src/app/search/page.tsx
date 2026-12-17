import type { Metadata } from "next";
import { Suspense } from "react";
import { T } from "@/lib/i18n";
import { SearchBox } from "@/components/store/search-box";
import { ProductCard } from "@/components/store/product";
import { PageTitle, StoreShell } from "@/components/store/shell";
import { searchProducts } from "@/lib/store";

export const metadata: Metadata = { title: "بحث | Jaber Center" };

async function Results({ sp }: { sp: Promise<{ q?: string }> }) {
  const q = ((await sp).q ?? "").trim().slice(0, 60);
  if (!q) return <p className="text-muted"><T ar="اكتب اسم المنتج اللي بتدور عليه." en="Type the name of the product you are looking for." /></p>;
  const products = await searchProducts(q);
  if (!products.length) return <p className="text-lg text-muted"><T ar={`ما لقينا نتائج لـ «${q}». جرّب كلمة ثانية.`} en={`No results for “${q}”. Try another word.`} /></p>;
  return (
    <>
      <p className="mb-6 text-muted"><T ar={`${products.length} نتيجة لـ «${q}»`} en={`${products.length} results for “${q}”`} /></p>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
        {products.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </>
  );
}

export default function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  return (
    <StoreShell>
      <PageTitle crumbs={[{ label: "الرئيسية", en: "Home", href: "/" }, { label: "بحث", en: "Search" }]}><T ar="بحث" en="Search" /></PageTitle>
      <section className="mx-auto max-w-none px-4 py-10 md:px-8 xl:px-14">
        <SearchBox />
        <Suspense fallback={<div className="h-40" />}><Results sp={searchParams} /></Suspense>
      </section>
    </StoreShell>
  );
}
