import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { addAttendance, deleteAttendance, updateAttendance, updateEmployee } from "@/app/admin/modules";
import { ActionForm, Field, inputCls } from "@/components/admin/action-form";
import { Card } from "@/components/admin/bits";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { isoToLocal } from "@/lib/tz";

async function Content({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff(["owner", "accountant"]);
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = await createServerSupabase();
  const since = new Date(); since.setDate(since.getDate() - 62);
  const [{ data: e }, { data: att }] = await Promise.all([
    db.from("jc_employees").select("id, full_name, phone, job_title, hourly_rate, monthly_salary, active").eq("id", id).maybeSingle(),
    db.from("jc_attendance").select("id, check_in, check_out, note").eq("employee_id", id).gte("check_in", since.toISOString()).order("check_in", { ascending: false }).limit(200),
  ]);
  if (!e) notFound();
  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/employees" className="font-bold text-brand underline">← رجوع للموظفين</Link>
      <Card title={`بيانات ${e.full_name}`}>
        <ActionForm action={updateEmployee} label="حفظ التعديلات" className="grid gap-3 md:grid-cols-2">
          <input type="hidden" name="id" value={e.id} />
          <Field label="الاسم"><input name="name" required defaultValue={e.full_name} className={inputCls} /></Field>
          <Field label="الوظيفة"><input name="title" defaultValue={e.job_title ?? ""} className={inputCls} /></Field>
          <Field label="الهاتف"><input name="phone" dir="ltr" defaultValue={e.phone ?? ""} className={inputCls} /></Field>
          <Field label="أجر الساعة (₪)"><input name="hourly" type="number" min={0} step="0.01" defaultValue={Number(e.hourly_rate)} dir="ltr" className={inputCls} /></Field>
          <Field label="راتب شهري ثابت (₪)"><input name="salary" type="number" min={0} step="0.01" defaultValue={Number(e.monthly_salary)} dir="ltr" className={inputCls} /></Field>
          <Field label="الحالة"><select name="active" defaultValue={String(e.active)} className={inputCls}><option value="true">فعّال</option><option value="false">موقوف</option></select></Field>
        </ActionForm>
      </Card>
      <Card title="تعديل ساعات الدوام (آخر شهرين)">
        <p className="mb-4 text-sm text-muted">الأوقات بتوقيت فلسطين. اترك وقت الخروج فاضي إذا الموظف لسا على رأس عمله.</p>
        <div className="flex flex-col gap-4">
          {(att ?? []).map((a) => {
            const hrs = a.check_out ? ((+new Date(a.check_out) - +new Date(a.check_in)) / 36e5).toFixed(2) : null;
            return (
              <details key={a.id} className="rounded-2xl border-2 border-line p-3">
                <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 font-bold">
                  <span dir="ltr">{isoToLocal(a.check_in).replace("T", " ")} → {a.check_out ? isoToLocal(a.check_out).replace("T", " ") : "..."}</span>
                  <span className="text-muted">{hrs ? `${hrs} ساعة` : "لسا على رأس عمله"}</span>
                </summary>
                <div className="mt-3 flex flex-col gap-3">
                  <ActionForm action={updateAttendance} label="حفظ" className="grid gap-3 md:grid-cols-3">
                    <input type="hidden" name="id" value={a.id} />
                    <Field label="الحضور"><input name="check_in" type="datetime-local" required dir="ltr" defaultValue={isoToLocal(a.check_in)} className={inputCls} /></Field>
                    <Field label="الخروج"><input name="check_out" type="datetime-local" dir="ltr" defaultValue={isoToLocal(a.check_out)} className={inputCls} /></Field>
                    <Field label="ملاحظة"><input name="note" defaultValue={a.note ?? ""} className={inputCls} /></Field>
                  </ActionForm>
                  <form action={deleteAttendance}><input type="hidden" name="id" value={a.id} /><button className="text-sm text-red-700 underline">حذف هذا الدوام</button></form>
                </div>
              </details>
            );
          })}
          {!att?.length && <p className="text-muted">ما في دوام مسجّل بآخر شهرين.</p>}
        </div>
      </Card>
      <Card title="إضافة دوام يدوي">
        <ActionForm action={addAttendance} label="إضافة" className="grid gap-3 md:grid-cols-3">
          <input type="hidden" name="employee" value={e.id} />
          <Field label="الحضور"><input name="check_in" type="datetime-local" required dir="ltr" className={inputCls} /></Field>
          <Field label="الخروج"><input name="check_out" type="datetime-local" dir="ltr" className={inputCls} /></Field>
          <Field label="ملاحظة"><input name="note" className={inputCls} /></Field>
        </ActionForm>
      </Card>
    </div>
  );
}
export default function EmployeePage({ params }: { params: Promise<{ id: string }> }) {
  return <div className="flex flex-col gap-6"><h1 className="font-display text-4xl font-extrabold text-navy">تعديل موظف</h1><Suspense fallback={<p>...</p>}><Content params={params} /></Suspense></div>;
}
