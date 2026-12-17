import Link from "next/link";
import { Card, Stat, StatusBadge, money, td, th } from "@/components/admin/bits";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function Dashboard() {
  await requireStaff(["owner", "accountant"]);
  const db = await createServerSupabase();
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [today, fresh, recent, variants] = await Promise.all([
    db.from("jc_orders").select("total").gte("created_at", startOfDay.toISOString()).not("status", "in", "(cancelled,returned)"),
    db.from("jc_orders").select("id", { count: "exact", head: true }).eq("status", "new"),
    db.from("jc_orders").select("id, number, customer_name, total, status, created_at").order("created_at", { ascending: false }).limit(8),
    db.from("jc_product_variants").select("id, size, color, stock, low_stock_at, products:jc_products(name_ar)").eq("active", true).order("stock").limit(60),
  ]);

  const todayRows = today.data ?? [];
  const todayTotal = todayRows.reduce((n, o) => n + Number(o.total), 0);
  const low = ((variants.data ?? []) as unknown as { id: string; size: string | null; color: string | null; stock: number; low_stock_at: number; products: { name_ar: string } | null }[])
    .filter((v) => v.stock <= v.low_stock_at)
    .slice(0, 8);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-4xl font-extrabold text-navy">لوحة التحكم</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="مبيعات اليوم" value={money(todayTotal)} hint={`${todayRows.length} طلب`} />
        <Stat label="طلبات جديدة بانتظار المعالجة" value={String(fresh.count ?? 0)} />
        <Stat label="أصناف مخزونها منخفض" value={String(low.length)} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="آخر الطلبات">
          <div className="overflow-x-auto"><table className="w-full">
            <thead><tr><th className={th}>#</th><th className={th}>الزبون</th><th className={th}>المجموع</th><th className={th}>الحالة</th></tr></thead>
            <tbody>
              {(recent.data ?? []).map((o) => (
                <tr key={o.id} className="border-t border-line">
                  <td className={td}><Link className="font-bold text-brand" href={`/admin/orders/${o.id}`}>#{o.number}</Link></td>
                  <td className={td}>{o.customer_name}</td>
                  <td className={td}>{money(o.total)}</td>
                  <td className={td}><StatusBadge status={o.status} /></td>
                </tr>
              ))}
              {!recent.data?.length && <tr><td colSpan={4} className="py-6 text-center text-muted">ما في طلبات لسا</td></tr>}
            </tbody>
          </table></div>
        </Card>
        <Card title="مخزون منخفض">
          <ul className="flex flex-col gap-2">
            {low.map((v) => (
              <li key={v.id} className="flex justify-between border-b border-line py-2">
                <span>{v.products?.name_ar} · {[v.size, v.color].filter(Boolean).join(" ")}</span>
                <strong className={v.stock === 0 ? "text-red-700" : "text-navy"}>{v.stock}</strong>
              </li>
            ))}
            {!low.length && <li className="py-6 text-center text-muted">كل الأصناف بمخزون كافي</li>}
          </ul>
        </Card>
      </div>
    </div>
  );
}
