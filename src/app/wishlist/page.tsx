import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getWishlistIds } from "@/app/wishlist/actions";
import { ProductCard } from "@/components/store/product";
import { T } from "@/lib/i18n";
import { PageTitle, StoreShell } from "@/components/store/shell";
import { getProductsByIds } from "@/lib/store";

export const metadata: Metadata = { title: "المفضلة | Jaber Center" };

async function Content() {
  const { signedIn, ids } = await getWishlistIds();
  if (!signedIn) return <p className="text-lg"><T ar="سجّل دخولك عشان تحفظ منتجاتك المفضلة." en="Sign in to save your favourite products." /> <Link href="/account" className="font-bold text-brand underline"><T ar="تسجيل الدخول" en="Sign in" /></Link></p>;
  const products = await getProductsByIds(ids);
  if (!products.length) return <p className="text-lg text-muted"><T ar="المفضلة فاضية. اضغط على القلب بجنب أي منتج لإضافته." en="Your favorites list is empty. Tap the heart next to any product to add it." /></p>;
  return <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>;
}

export default function Page() {
  return (
    <StoreShell>
      <PageTitle crumbs={[{ label: "الرئيسية", en: "Home", href: "/" }, { label: "المفضلة", en: "Favorites" }]}><T ar="المفضلة" en="Favorites" /></PageTitle>
      <section className="mx-auto max-w-none px-4 py-10 md:px-8 xl:px-14">
        <Suspense fallback={<div className="h-40" />}><Content /></Suspense>
      </section>
    </StoreShell>
  );
}
