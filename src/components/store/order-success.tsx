"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useT } from "@/lib/i18n";
import { cartStore } from "@/lib/cart-store";

export function OrderSuccess({ number }: { number: string | null }) {
  const t = useT();
  useEffect(() => {
    cartStore.clear();
  }, []);
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-4 py-16 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-orange text-4xl font-bold text-ink" aria-hidden="true">✓</div>
      <h2 className="font-display text-3xl font-extrabold text-navy">{t("وصلنا طلبك", "We received your order")}</h2>
      {number && <p className="text-xl">{t("رقم الطلب", "Order number")}: <strong dir="ltr" className="text-navy">#{number}</strong></p>}
      <p className="leading-8 text-muted">{t("رح نتواصل معك على رقمك لتأكيد الطلب وتحديد رسوم التوصيل. الدفع عند الاستلام.", "We will contact you on your phone to confirm the order and the delivery fee. Cash on delivery.")}</p>
      <Link href="/" className="btn btn-primary mt-2">{t("متابعة التسوق", "Continue shopping")}</Link>
    </div>
  );
}
