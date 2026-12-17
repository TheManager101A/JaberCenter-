import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { startCount } from "@/app/admin/modules";
import { ActionForm, Field, inputCls } from "@/components/admin/action-form";
import { Card, td, th } from "@/components/admin/bits";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

async function Content() {
  await requireStaff(["owner", "accountant"]);
  const db = await createServerSupabase();
  const [{ data: counts }, { data: cats }] = await Promise.all([
    db.from("jc_stock_counts").select("id, number, status, note, created_at, closed_at").order("number", { ascending: false }).limit(50),
    db.from("jc_categories").select("id, name_ar").eq("active", true).order("sort"),
  ]);
  const open = counts?.find((c) => c.status === "open");
  async function start(p: { error?: string; ok?: string }, fd: FormData) {
    "use server";
    const r = await startCount(p, fd);
    if (r.ok) redirect(`/admin/stock-count/${r.ok}`);
    return r;
  }
  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <Card title="سجل الجرد" className="overflow-x-auto">
        <table className="w-full"><thead><tr><th className={th}>رقم</th><th className={th}>التاريخ</th><th className={th}>الحالة</th><th className={th}>ملاحظة</th><th className={th} /></tr></thead>
          <tbody>
            {(counts ?? []).map((c) => (
              <tr key={c.id} className="border-t border-line"><td className={td}>#{c.number}</td><td className={td}>{new Date(c.created_at).toLocaleDateString("ar-EG-u-nu-latn")}</td>
                <td className={td}>{c.status === "open" ? "مفتوح" : "مغلق"}</td><td className={td}>{c.note}</td>
                <td className={td}><Link href={`/admin/stock-count/${c.id}`} className="font-bold text-brand underline">{c.status === "open" ? "متابعة" : "عرض"}</Link></td></tr>
            ))}
            {!counts?.length && <tr><td colSpan={5} className="p-6 text-center text-muted">ما في عمليات جرد بعد</td></tr>}
          </tbody></table>
      </Card>
      <Card title="جرد جديد">
        {open ? <p>في جرد مفتوح (#{open.number}). <Link href={`/admin/stock-count/${open.id}`} className="font-bold text-brand underline">كمّله أو أغلقه</Link> قبل ما تبدأ جرد ثاني.</p> : (
          <ActionForm action={start} label="بدء الجرد">
            <Field label="القسم (اختياري)"><select name="category" className={inputCls}><option value="">كل المنتجات</option>{(cats ?? []).map((c) => <option key={c.id} value={c.id}>{c.name_ar}</option>)}</select></Field>
            <Field label="ملاحظة"><input name="note" className={inputCls} /></Field>
          </ActionForm>
        )}
      </Card>
    </div>
  );
}
export default function StockCountPage() {
  return <div className="flex flex-col gap-6"><h1 className="font-display text-4xl font-extrabold text-navy">الجرد</h1><Suspense fallback={<p>...</p>}><Content /></Suspense></div>;
}
