import { Suspense } from "react";
import { Card, Stat, money, td, th } from "@/components/admin/bits";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

const RANGES: Record<string, number> = { "7": 7, "30": 30, "90": 90 };

async function Content({ sp }: { sp: Promise<{ days?: string }> }) {
  await requireStaff(["owner", "accountant"]);
  const { days } = await sp;
  const n = RANGES[days ?? "30"] ?? 30;
  const from = new Date();
  from.setDate(from.getDate() - n);
  const since = from.toISOString();
  const db = await createServerSupabase();
  const [{ data: orders }, { data: items }, { data: low }] = await Promise.all([
    db.from("jc_orders").select("id, channel, total, created_at, status").gte("created_at", since).not("status", "in", "(cancelled,returned)").limit(5000),
    db.from("jc_order_items").select("order_id, product_name, qty, unit_price, cost_at_sale, orders:jc_orders!inner(created_at, status)").gte("orders.created_at", since).not("orders.status", "in", "(cancelled,returned)").limit(20000),
    db.from("jc_product_variants").select("id, size, color, stock, low_stock_at, products:jc_products(name_ar)").eq("active", true).order("stock").limit(15),
  ]);
  const byDay = new Map<string, { online: number; pos: number }>();
  let revenue = 0, online = 0, pos = 0;
  for (const o of orders ?? []) {
    const d = o.created_at.slice(0, 10); const v = byDay.get(d) ?? { online: 0, pos: 0 };
    v[o.channel as "online" | "pos"] += Number(o.total); byDay.set(d, v);
    revenue += Number(o.total); if (o.channel === "pos") pos += Number(o.total); else online += Number(o.total);
  }
  let cost = 0; const top = new Map<string, { qty: number; rev: number }>();
  for (const i of items ?? []) {
    cost += Number(i.cost_at_sale) * i.qty;
    const t = top.get(i.product_name) ?? { qty: 0, rev: 0 }; t.qty += i.qty; t.rev += Number(i.unit_price) * i.qty; top.set(i.product_name, t);
  }
  const days_ = [...byDay.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  const topList = [...top.entries()].sort((a, b) => b[1].rev - a[1].rev).slice(0, 10);
  const max = Math.max(1, ...days_.map(([, v]) => v.online + v.pos));
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="المبيعات" value={money(revenue)} hint={`${orders?.length ?? 0} فاتورة`} />
        <Stat label="من المتجر" value={money(online)} />
        <Stat label="من نقطة البيع" value={money(pos)} />
        <Stat label="الربح التقريبي" value={money(revenue - cost)} hint="المبيعات − تكلفة البضاعة (قبل المصاريف)" />
      </div>
      <Card title="المبيعات حسب اليوم" className="overflow-x-auto">
        <table className="w-full min-w-[480px]"><thead><tr><th className={th}>اليوم</th><th className={th}>المتجر</th><th className={th}>نقطة البيع</th><th className={th} /></tr></thead>
          <tbody>
            {days_.map(([d, v]) => (
              <tr key={d} className="border-t border-line"><td className={td}>{d}</td><td className={td}>{money(v.online)}</td><td className={td}>{money(v.pos)}</td>
                <td className={`${td} w-1/3`}><div className="h-3 rounded-full bg-mist"><div className="h-3 rounded-full bg-brand" style={{ width: `${((v.online + v.pos) / max) * 100}%` }} /></div></td></tr>
            ))}
            {!days_.length && <tr><td colSpan={4} className="p-6 text-center text-muted">ما في مبيعات بهالفترة</td></tr>}
          </tbody></table>
      </Card>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="الأكثر مبيعاً" className="overflow-x-auto">
          <table className="w-full"><thead><tr><th className={th}>المنتج</th><th className={th}>الكمية</th><th className={th}>الإيراد</th></tr></thead>
            <tbody>{topList.map(([name, t]) => <tr key={name} className="border-t border-line"><td className={td}>{name}</td><td className={td}>{t.qty}</td><td className={td}>{money(t.rev)}</td></tr>)}
              {!topList.length && <tr><td colSpan={3} className="p-6 text-center text-muted">لا بيانات</td></tr>}</tbody></table>
        </Card>
        <Card title="أقل مخزون" className="overflow-x-auto">
          <table className="w-full"><thead><tr><th className={th}>الصنف</th><th className={th}>المخزون</th></tr></thead>
            <tbody>{((low ?? []) as unknown as { id: string; size: string | null; color: string | null; stock: number; products: { name_ar: string } }[]).map((v) => (
              <tr key={v.id} className="border-t border-line"><td className={td}>{v.products.name_ar} · {[v.size, v.color].filter(Boolean).join(" · ")}</td><td className={`${td} font-bold`}>{v.stock}</td></tr>))}</tbody></table>
        </Card>
      </div>
    </div>
  );
}
export default function ReportsPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl font-extrabold text-navy">التقارير</h1>
        <form className="flex gap-2"><select name="days" className="rounded-xl border-2 border-line px-3 py-2"><option value="7">آخر 7 أيام</option><option value="30">آخر 30 يوم</option><option value="90">آخر 90 يوم</option></select><button className="btn btn-dark">عرض</button></form>
      </div>
      <Suspense fallback={<p>...</p>}><Content sp={searchParams} /></Suspense>
    </div>
  );
}
