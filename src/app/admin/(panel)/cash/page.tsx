import { Suspense } from "react";
import { CashControls } from "@/components/admin/cash-controls";
import { Card, money, td, th } from "@/components/admin/bits";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { cashStatus } from "@/app/admin/modules";

async function Content() {
  const staff = await requireStaff(["owner", "cashier"]);
  const db = await createServerSupabase();
  const [status, { data: sessions }] = await Promise.all([
    cashStatus(),
    db.from("jc_cash_sessions").select("id, opened_at, closed_at, opening_cash, expected_cash, counted_cash, staff:jc_staff(full_name)").order("opened_at", { ascending: false }).limit(30),
  ]);
  type S = { id: string; opened_at: string; closed_at: string | null; opening_cash: number; expected_cash: number | null; counted_cash: number | null; staff: { full_name: string } | null };
  const fmt = (d: string) => new Date(d).toLocaleString("ar-EG-u-nu-latn", { dateStyle: "short", timeStyle: "short" });
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      <Card title="الصندوق الحالي"><CashControls status={status} /></Card>
      <Card title={staff.role === "owner" ? "سجل الصناديق" : "سجل صناديقي"} className="overflow-x-auto">
        <table className="w-full min-w-[520px]"><thead><tr><th className={th}>الكاشير</th><th className={th}>الفتح</th><th className={th}>الإغلاق</th><th className={th}>المتوقع</th><th className={th}>الفعلي</th><th className={th}>الفرق</th></tr></thead>
          <tbody>
            {((sessions ?? []) as unknown as S[]).map((s) => (
              <tr key={s.id} className="border-t border-line"><td className={td}>{s.staff?.full_name}</td><td className={td}>{fmt(s.opened_at)}</td><td className={td}>{s.closed_at ? fmt(s.closed_at) : "مفتوح"}</td>
                <td className={td}>{s.expected_cash === null ? "-" : money(s.expected_cash)}</td><td className={td}>{s.counted_cash === null ? "-" : money(s.counted_cash)}</td>
                <td className={`${td} font-bold ${s.counted_cash !== null && s.expected_cash !== null && s.counted_cash !== s.expected_cash ? "text-red-700" : ""}`}>{s.counted_cash === null || s.expected_cash === null ? "-" : money(s.counted_cash - s.expected_cash)}</td></tr>
            ))}
            {!sessions?.length && <tr><td colSpan={6} className="p-6 text-center text-muted">ما في سجل بعد</td></tr>}
          </tbody></table>
      </Card>
    </div>
  );
}
export default function CashPage() {
  return <div className="flex flex-col gap-6"><h1 className="font-display text-4xl font-extrabold text-navy">الصندوق</h1><Suspense fallback={<p>...</p>}><Content /></Suspense></div>;
}
