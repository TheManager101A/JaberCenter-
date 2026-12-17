import type { Metadata } from "next";
import { Suspense } from "react";
import { T } from "@/lib/i18n";
import { PageTitle, StoreShell } from "@/components/store/shell";
import { getStoreSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "سياسة الإرجاع والاستبدال | Jaber Center" };

async function Body() {
  const s = await getStoreSettings();
  const text = s.refund.trim();
  if (!text) return <p><T ar="النص قيد الإعداد وبينشر قريباً." en="This text is being prepared and will be published soon." /></p>;
  return <div className="flex flex-col gap-4 whitespace-pre-line text-ink">{text}</div>;
}

export default function Page() {
  return (
    <StoreShell>
      <PageTitle crumbs={[{ label: "الرئيسية", en: "Home", href: "/" }, { label: "سياسة الإرجاع والاستبدال", en: "Returns & exchange policy" }]}><T ar="سياسة الإرجاع والاستبدال" en="Returns & exchange policy" /></PageTitle>
      <section className="mx-auto max-w-3xl px-4 py-10 text-lg leading-8 text-muted md:px-8">
        <Suspense fallback={<div className="h-40" />}><Body /></Suspense>
      </section>
    </StoreShell>
  );
}
