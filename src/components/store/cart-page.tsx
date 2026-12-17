"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n";
import { Hanger } from "./brand";
import { CartLine, useCart } from "./cart";

export function CartPageContent() {
  const { items, subtotal } = useCart();
  const t = useT();
  if (!items.length) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
        <Hanger className="h-16 w-20 text-sky" strokeWidth={4} />
        <p className="text-xl font-bold text-navy">{t("السلة فاضية", "Your cart is empty")}</p>
        <Link href="/shop" className="btn btn-primary">{t("تسوق الان", "Shop now")}</Link>
      </div>
    );
  }
  return (
    <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
      <ul>{items.map((i) => <CartLine key={i.variantId} item={i} />)}</ul>
      <aside className="h-fit rounded-sm bg-mist p-5">
        <div className="flex justify-between text-xl font-bold">
          <span>{t("المجموع", "Subtotal")}</span>
          <span className="text-navy">₪ {new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(subtotal)}</span>
        </div>
        <p className="mt-2 text-muted">{t("رسوم التوصيل بتتحدد عند تأكيد الطلب. الدفع عند الاستلام.", "Delivery fee is set when the order is confirmed. Cash on delivery.")}</p>
        <Link href="/checkout" className="btn btn-primary btn-lg mt-5 block">
          {t("إتمام الطلب", "Checkout")}
        </Link>
      </aside>
    </div>
  );
}
