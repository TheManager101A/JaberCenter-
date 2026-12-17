import Link from "next/link";
import { Suspense } from "react";
import { Card, StatusBadge, money, td, th } from "@/components/admin/bits";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

async function List({ sp }: { sp: Promise<{ q?: string; channel?: string }> }) {
  await requireStaff(["owner", "accountant"]);
  const { q, channel } = await sp;
  const db = await createServerSupabase();
  let query = db.from("jc_orders").select("id, number, channel, status, customer_name, total, payment_method, created_at").order("number", { ascending: false }).limit(200);
  if (channel === "pos" || channel === "online") query = query.eq("channel", channel);
  const n = Number((q ?? "").replace(/\D/g, ""));
  if (q && n) query = query.eq("number", n);
  const { data } = await query;
  return (
    <Card className="overflow-x-auto">
      <table className="w-full min-w-[640px]">
        <thead><tr><th className={th}>رقم</th><th className={th}>التاريخ</th><th className={th}>القناة</th><th className={th}>الزبون</th><th className={th}>الإجمالي</th><th className={th}>الحالة</th><th className={th} /></tr></thead>
        <tbody>
          {(data ?? []).map((o) => (
            <tr key={o.id} className="border-t border-line">
              <td className={td}>#{o.number}</td>
              <td className={td}>{new Date(o.created_at).toLocaleString("ar-EG-u-nu-latn", { dateStyle: "short", timeStyle: "short" })}</td>
              <td className={td}>{o.channel === "pos" ? "نقطة البيع" : "المتجر"}</td>
              <td className={td}>{o.customer_name}</td>
              <td className={td}>{money(o.total)}</td>
              <td className={td}><StatusBadge status={o.status} /></td>
              <td className={td}><Link href={`/admin/invoices/${o.id}`} className="font-bold text-brand underline">فاتورة</Link></td>
            </tr>
          ))}
          {!data?.length && <tr><td colSpan={7} className="p-6 text-center text-muted">ما في فواتير</td></tr>}
        </tbody>
      </table>
    </Card>
  );
}

export default function InvoicesPage({ searchParams }: { searchParams: Promise<{ q?: string; channel?: string }> }) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-4xl font-extrabold text-navy">الفواتير</h1>
      <form className="flex flex-wrap gap-3">
        <input name="q" placeholder="رقم الفاتورة" inputMode="numeric" className="rounded-xl border-2 border-line px-4 py-2" />
        <select name="channel" className="rounded-xl border-2 border-line px-4 py-2"><option value="">كل القنوات</option><option value="online">المتجر</option><option value="pos">نقطة البيع</option></select>
        <button className="btn btn-dark">بحث</button>
      </form>
      <Suspense fallback={<p>...</p>}><List sp={searchParams} /></Suspense>
    </div>
  );
}
