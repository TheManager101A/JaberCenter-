import type { Metadata } from "next";
import { CheckoutForm } from "@/components/store/checkout-form";
import { Suspense } from "react";
import { getStoreSettings } from "@/lib/settings";
import { T } from "@/lib/i18n";
import { PageTitle, StoreShell } from "@/components/store/shell";

export const metadata: Metadata = { title: "إتمام الطلب | Jaber Center" };

async function Form() {
  const { deliveryFee } = await getStoreSettings();
  return <CheckoutForm deliveryFee={deliveryFee} />;
}

export default function CheckoutPage() {
  return (
    <StoreShell>
      <PageTitle crumbs={[{ label: "الرئيسية", en: "Home", href: "/" }, { label: "إتمام الطلب", en: "Checkout" }]}><T ar="إتمام الطلب" en="Checkout" /></PageTitle>
      <section className="mx-auto max-w-none px-4 py-10 md:px-8 xl:px-14">
        <Suspense fallback={<div className="h-64" />}><Form /></Suspense>
      </section>
    </StoreShell>
  );
}
