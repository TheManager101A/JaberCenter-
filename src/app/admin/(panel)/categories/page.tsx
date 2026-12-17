import { Suspense } from "react";
import { saveCategory, toggleCategory } from "@/app/admin/modules";
import { ActionForm, Field, inputCls } from "@/components/admin/action-form";
import { Card, td, th } from "@/components/admin/bits";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

async function Content() {
  await requireStaff(["owner"]);
  const db = await createServerSupabase();
  const { data } = await db.from("jc_categories").select("id, name_ar, slug, sort, active").order("sort");
  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <Card className="overflow-x-auto">
        <table className="w-full"><thead><tr><th className={th}>القسم</th><th className={th}>الرابط</th><th className={th}>الترتيب</th><th className={th} /></tr></thead>
          <tbody>{(data ?? []).map((c) => (
            <tr key={c.id} className={`border-t border-line ${c.active ? "" : "opacity-50"}`}><td className={td}>{c.name_ar}</td><td className={td} dir="ltr">{c.slug}</td><td className={td}>{c.sort}</td>
              <td className={td}><form action={toggleCategory}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="active" value={String(!c.active)} /><button className="underline">{c.active ? "إخفاء" : "إظهار"}</button></form></td></tr>))}</tbody></table>
      </Card>
      <Card title="قسم جديد">
        <ActionForm action={saveCategory} label="إضافة">
          <Field label="الاسم"><input name="name" required className={inputCls} /></Field>
          <Field label="الرابط (إنجليزي)"><input name="slug" required dir="ltr" placeholder="new-arrivals" className={inputCls} /></Field>
          <Field label="الترتيب"><input name="sort" type="number" defaultValue={0} dir="ltr" className={inputCls} /></Field>
        </ActionForm>
      </Card>
    </div>
  );
}
export default function CategoriesPage() {
  return <div className="flex flex-col gap-6"><h1 className="font-display text-4xl font-extrabold text-navy">الأقسام</h1><Suspense fallback={<p>...</p>}><Content /></Suspense></div>;
}
