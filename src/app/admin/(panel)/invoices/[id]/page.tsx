import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { money } from "@/components/admin/bits";
import { PrintButton } from "@/components/admin/print-button";
import { Logo } from "@/components/store/brand";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

const PAY: Record<string, string> = { cod: "عند الاستلام", cash: "نقداً", card: "بطاقة", transfer: "تحويل" };

async function Invoice({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff(["owner", "accountant"]);
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const db = await createServerSupabase();
  const [{ data: o }, { data: items }] = await Promise.all([
    db.from("jc_orders").select("*").eq("id", id).maybeSingle(),
    db.from("jc_order_items").select("id, product_name, size, color, qty, unit_price").eq("order_id", id),
  ]);
  if (!o) notFound();
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="flex items-center justify-between print:hidden">
        <Link href="/admin/invoices" className="text-brand">← الفواتير</Link>
        <PrintButton label="طباعة الفاتورة" />
      </div>
      <article className="rounded-[20px] bg-white p-8 shadow-sm print:rounded-none print:p-0 print:shadow-none">
        <header className="flex items-start justify-between border-b-2 border-navy pb-4">
          <Logo rounded />
          <div className="text-end">
            <h1 className="font-display text-3xl font-extrabold text-navy">فاتورة #{o.number}</h1>
            <p>{new Date(o.created_at).toLocaleString("ar-EG-u-nu-latn", { dateStyle: "medium", timeStyle: "short" })}</p>
          </div>
        </header>
        <section className="mt-4 grid gap-1">
          <p><b>الزبون:</b> {o.customer_name}</p>
          {o.customer_phone && o.customer_phone !== "-" && <p dir="ltr" className="text-start"><b dir="rtl">الهاتف:</b> {o.customer_phone}</p>}
          {o.city && <p><b>العنوان:</b> {o.city} · {o.address}</p>}
          <p><b>الدفع:</b> {PAY[o.payment_method] ?? o.payment_method}</p>
        </section>
        <div className="overflow-x-auto"><table className="mt-6 w-full">
          <thead><tr className="border-b border-line text-muted"><th className="py-2 text-start">المنتج</th><th className="text-start">الكمية</th><th className="text-start">السعر</th><th className="text-start">المجموع</th></tr></thead>
          <tbody>
            {(items ?? []).map((i) => (
              <tr key={i.id} className="border-b border-line">
                <td className="py-2">{i.product_name} <span className="text-muted">{[i.size, i.color].filter(Boolean).join(" · ")}</span></td>
                <td>{i.qty}</td><td>{money(i.unit_price)}</td><td>{money(Number(i.unit_price) * i.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <dl className="mt-4 ms-auto flex max-w-xs flex-col gap-1">
          <div className="flex justify-between"><dt>المجموع</dt><dd>{money(o.subtotal)}</dd></div>
          {Number(o.discount) > 0 && <div className="flex justify-between"><dt>الخصم</dt><dd>- {money(o.discount)}</dd></div>}
          {Number(o.delivery_fee) > 0 && <div className="flex justify-between"><dt>التوصيل</dt><dd>{money(o.delivery_fee)}</dd></div>}
          <div className="flex justify-between border-t-2 border-navy pt-2 text-xl font-extrabold"><dt>الإجمالي</dt><dd>{money(o.total)}</dd></div>
        </dl>
        <p className="mt-8 text-center text-muted">شكراً لتسوّقكم من جابر سنتر</p>
      </article>
    </div>
  );
}

export default function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<p>...</p>}><Invoice params={params} /></Suspense>;
}
