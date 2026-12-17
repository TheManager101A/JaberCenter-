import Link from "next/link";
import { notFound } from "next/navigation";
import { setOrderStatus } from "@/app/admin/actions";
import { Card, STATUS_LABEL, StatusBadge, money, td, th } from "@/components/admin/bits";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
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
    <div className="flex flex-col gap-6">
      <Link href="/admin/orders" className="text-brand">← كل الطلبات</Link>
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="font-display text-4xl font-extrabold text-navy">طلب #{o.number}</h1>
        <StatusBadge status={o.status} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card title="المنتجات" className="overflow-x-auto">
          <table className="w-full">
            <thead><tr><th className={th}>المنتج</th><th className={th}>المقاس/اللون</th><th className={th}>الكمية</th><th className={th}>السعر</th><th className={th}>المجموع</th></tr></thead>
            <tbody>
              {(items ?? []).map((i) => (
                <tr key={i.id} className="border-t border-line">
                  <td className={td}>{i.product_name}</td>
                  <td className={td}>{[i.size, i.color].filter(Boolean).join(" · ")}</td>
                  <td className={td}>{i.qty}</td>
                  <td className={td}>{money(i.unit_price)}</td>
                  <td className={td}>{money(Number(i.unit_price) * i.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="mt-4 flex flex-col gap-1 border-t border-line pt-4">
            <div className="flex justify-between"><dt>المجموع</dt><dd>{money(o.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>التوصيل</dt><dd>{money(o.delivery_fee)}</dd></div>
            <div className="flex justify-between text-lg font-bold"><dt>الإجمالي</dt><dd>{money(o.total)}</dd></div>
          </dl>
        </Card>
        <div className="flex flex-col gap-6">
          <Card title="الزبون">
            <p className="font-bold">{o.customer_name}</p>
            <p dir="ltr" className="text-start">{o.customer_phone}</p>
            <p>{o.city} · {o.address}</p>
            {o.note && <p className="mt-2 rounded-xl bg-mist p-3">{o.note}</p>}
            <p className="mt-2 text-muted">الدفع: {({ cod: "عند الاستلام", cash: "نقداً", card: "بطاقة", transfer: "تحويل" } as Record<string, string>)[o.payment_method] ?? o.payment_method}</p>
            <Link href={`/admin/invoices/${o.id}`} className="mt-3 inline-block font-bold text-brand underline">فتح الفاتورة للطباعة</Link>
          </Card>
          <Card title="تغيير الحالة">
            <form action={setOrderStatus} className="flex gap-3">
              <input type="hidden" name="id" value={o.id} />
              <select name="status" defaultValue={o.status} className="flex-1 rounded-xl border-2 border-line px-3 py-2">
                {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <button className="btn btn-primary">حفظ</button>
            </form>
            <p className="mt-3 text-sm text-muted">عند الإلغاء أو الإرجاع بيرجع المخزون تلقائياً.</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
