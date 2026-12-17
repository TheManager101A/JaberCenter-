import Link from "next/link";
import { Suspense } from "react";
import { Card, money, td, th } from "@/components/admin/bits";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

async function Content() {
  await requireStaff(["owner", "accountant"]);
  const db = await createServerSupabase();
  const { data } = await db.from("jc_purchases").select("id, number, total, note, created_at, suppliers:jc_suppliers(name)").order("number", { ascending: false }).limit(100);
  return (
    <Card className="overflow-x-auto">
      <table className="w-full min-w-[560px]"><thead><tr><th className={th}>رقم</th><th className={th}>التاريخ</th><th className={th}>المورد</th><th className={th}>الإجمالي</th><th className={th}>ملاحظة</th></tr></thead>
        <tbody>
          {((data ?? []) as unknown as { id: string; number: number; total: number; note: string | null; created_at: string; suppliers: { name: string } | null }[]).map((p) => (
            <tr key={p.id} className="border-t border-line"><td className={td}>#{p.number}</td><td className={td}>{new Date(p.created_at).toLocaleDateString("ar-EG-u-nu-latn")}</td><td className={td}>{p.suppliers?.name ?? "-"}</td><td className={td}>{money(p.total)}</td><td className={td}>{p.note}</td></tr>
          ))}
          {!data?.length && <tr><td colSpan={5} className="p-6 text-center text-muted">ما في مشتريات بعد</td></tr>}
        </tbody></table>
    </Card>
  );
}
export default function PurchasesPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between"><h1 className="font-display text-4xl font-extrabold text-navy">المشتريات</h1>
        <Link href="/admin/purchases/new" className="btn btn-primary">استلام بضاعة جديدة</Link></div>
      <Suspense fallback={<p>...</p>}><Content /></Suspense>
    </div>
  );
}
