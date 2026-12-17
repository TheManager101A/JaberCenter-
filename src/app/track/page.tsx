import type { Metadata } from "next";
import { TrackForm } from "@/components/store/account-forms";
import { T } from "@/lib/i18n";
import { PageTitle, StoreShell } from "@/components/store/shell";

export const metadata: Metadata = { title: "تتبّع الطلب | Jaber Center" };

export default function TrackPage() {
  return (
    <StoreShell>
      <PageTitle crumbs={[{ label: "الرئيسية", en: "Home", href: "/" }, { label: "تتبّع الطلب", en: "Track order" }]}><T ar="تتبّع طلبيتك" en="Track your order" /></PageTitle>
      <section className="mx-auto max-w-5xl px-4 py-10 md:px-8"><TrackForm /></section>
    </StoreShell>
  );
}
