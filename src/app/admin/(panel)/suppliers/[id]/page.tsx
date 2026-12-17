import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { updateSupplier } from "@/app/admin/modules";
import { ActionForm, Field, inputCls } from "@/components/admin/action-form";
import { Card } from "@/components/admin/bits";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

async function Content({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff(["owner", "accountant"]);
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = await createServerSupabase();
  const { data: s } = await db.from("jc_suppliers").select("id, name, phone, notes, active").eq("id", id).maybeSingle();
  if (!s) notFound();
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <Link href="/admin/suppliers" className="font-bold text-brand underline">← رجوع للموردين</Link>
      <Card title={`بيانات ${s.name}`}>
        <ActionForm action={updateSupplier} label="حفظ التعديلات">
          <input type="hidden" name="id" value={s.id} />
          <Field label="الاسم"><input name="name" required defaultValue={s.name} className={inputCls} /></Field>
          <Field label="الهاتف"><input name="phone" dir="ltr" defaultValue={s.phone ?? ""} className={inputCls} /></Field>
          <Field label="ملاحظات"><input name="notes" defaultValue={s.notes ?? ""} className={inputCls} /></Field>
          <Field label="الحالة"><select name="active" defaultValue={String(s.active)} className={inputCls}><option value="true">فعّال</option><option value="false">موقوف</option></select></Field>
        </ActionForm>
      </Card>
    </div>
  );
}
export default function SupplierPage({ params }: { params: Promise<{ id: string }> }) {
  return <div className="flex flex-col gap-6"><h1 className="font-display text-4xl font-extrabold text-navy">تعديل مورد</h1><Suspense fallback={<p>...</p>}><Content params={params} /></Suspense></div>;
}
