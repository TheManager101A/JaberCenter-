import Link from "next/link";
import { Card, StatusBadge, money, td, th } from "@/components/admin/bits";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function OrdersPage() {
  await requireStaff(["owner", "accountant"]);
  const db = await createServerSupabase();
  const { data } = await db
    .from("jc_orders")
    .select("id, number, customer_name, customer_phone, city, total, status, channel, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-4xl font-extrabold text-navy">الطلبات</h1>
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead><tr><th className={th}>#</th><th className={th}>الزبون</th><th className={th}>الهاتف</th><th className={th}>المدينة</th><th className={th}>المجموع</th><th className={th}>الحالة</th><th className={th}>التاريخ</th></tr></thead>
          <tbody>
            {(data ?? []).map((o) => (
              <tr key={o.id} className="border-t border-line">
                <td className={td}><Link className="font-bold text-brand" href={`/admin/orders/${o.id}`}>#{o.number}</Link></td>
                <td className={td}>{o.customer_name}</td>
                <td className={td} dir="ltr">{o.customer_phone}</td>
                <td className={td}>{o.city}</td>
                <td className={td}>{money(o.total)}</td>
                <td className={td}><StatusBadge status={o.status} /></td>
                <td className={td} dir="ltr">{new Date(o.created_at).toLocaleString("en-GB", { timeZone: "Asia/Jerusalem", dateStyle: "short", timeStyle: "short" })}</td>
              </tr>
            ))}
            {!data?.length && <tr><td colSpan={7} className="py-8 text-center text-muted">ما في طلبات لسا</td></tr>}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
