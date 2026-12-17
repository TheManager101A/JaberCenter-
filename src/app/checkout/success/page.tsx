import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderSuccess } from "@/components/store/order-success";
import { T } from "@/lib/i18n";
import { PageTitle, StoreShell } from "@/components/store/shell";

export const metadata: Metadata = { title: "تم استلام طلبك | Jaber Center" };

async function Content({ searchParams }: { searchParams: Promise<{ n?: string }> }) {
  const { n } = await searchParams;
  return <OrderSuccess number={n && /^\d{1,12}$/.test(n) ? n : null} />;
}

export default function SuccessPage({ searchParams }: { searchParams: Promise<{ n?: string }> }) {
  return (
    <StoreShell>
      <PageTitle><T ar="تم استلام طلبك" en="Order received" /></PageTitle>
      <section className="mx-auto max-w-none px-4 md:px-8 xl:px-14">
        <Suspense fallback={<div className="h-64" />}>
          <Content searchParams={searchParams} />
        </Suspense>
      </section>
    </StoreShell>
  );
}
