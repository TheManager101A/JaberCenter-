import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { closeCount, saveCountLine } from "@/app/admin/modules";
import { Card, td, th } from "@/components/admin/bits";
import { PrintButton } from "@/components/admin/print-button";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

type Row = { variant_id: string; expected: number; counted: number | null; product_variants: { size: string | null; color: string | null; barcode: string | null; products: { name_ar: string } } };

async function Content({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff(["owner", "accountant"]);
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const db = await createServerSupabase();
  const [{ data: c }, { data: rows }] = await Promise.all([
    db.from("jc_stock_counts").select("id, number, status, note").eq("id", id).maybeSingle(),
    db.from("jc_stock_count_items").select("variant_id, expected, counted, product_variants:jc_product_variants(size, color, barcode, products:jc_products(name_ar))").eq("count_id", id),
  ]);
  if (!c) notFound();
  const list = ((rows ?? []) as unknown as Row[]).sort((a, b) => a.product_variants.products.name_ar.localeCompare(b.product_variants.products.name_ar, "ar"));
  const isOpen = c.status === "open";
  const diffs = list.filter((r) => r.counted !== null && r.counted !== r.expected);
  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/stock-count" className="text-brand print:hidden">← الجرد</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl font-extrabold text-navy">جرد #{c.number} {isOpen ? "" : "(مغلق)"}</h1>
        <PrintButton label="طباعة ورقة الجرد" />
      </div>
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead><tr><th className={th}>الصنف</th><th className={th}>الباركود</th><th className={th}>بالنظام</th><th className={th}>الفعلي</th><th className={th}>الفرق</th></tr></thead>
          <tbody>
            {list.map((r) => (
              <tr key={r.variant_id} className="border-t border-line">
                <td className={td}>{r.product_variants.products.name_ar} · {[r.product_variants.size, r.product_variants.color].filter(Boolean).join(" · ")}</td>
                <td className={td} dir="ltr">{r.product_variants.barcode}</td>
                <td className={td}>{r.expected}</td>
                <td className={td}>
                  {isOpen ? (
                    <form action={saveCountLine} className="flex gap-2 print:hidden">
                      <input type="hidden" name="count" value={c.id} /><input type="hidden" name="variant" value={r.variant_id} />
                      <input name="counted" type="number" min={0} defaultValue={r.counted ?? ""} dir="ltr" className="w-20 rounded-lg border-2 border-line px-2 py-1" aria-label="الكمية الفعلية" />
                      <button className="btn btn-soft btn-sm">حفظ</button>
                    </form>
                  ) : r.counted}
                </td>
                <td className={`${td} font-bold ${r.counted !== null && r.counted !== r.expected ? "text-red-700" : ""}`}>{r.counted === null ? "-" : r.counted - r.expected}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      {isOpen && (
        <Card title="إغلاق الجرد" className="print:hidden">
          <p className="mb-3">{diffs.length} صنف فيه فرق. عند الإغلاق بيتعدّل المخزون على الكمية الفعلية للأصناف اللي انجردت، ومش راجع.</p>
          <form action={closeCount}><input type="hidden" name="count" value={c.id} /><button className="btn btn-primary">إغلاق الجرد وتعديل المخزون</button></form>
        </Card>
      )}
    </div>
  );
}
export default function CountPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<p>...</p>}><Content params={params} /></Suspense>;
}
