import Link from "next/link";
import { Suspense } from "react";
import { addEmployee, checkIn, checkOut, toggleEmployee } from "@/app/admin/modules";
import { ActionForm, Field, inputCls } from "@/components/admin/action-form";
import { Card, money, td, th } from "@/components/admin/bits";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

async function Content() {
  await requireStaff(["owner", "accountant"]);
  const db = await createServerSupabase();
  const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
  const [{ data: emps }, { data: att }] = await Promise.all([
    db.from("jc_employees").select("id, full_name, phone, job_title, hourly_rate, monthly_salary, active").order("full_name"),
    db.from("jc_attendance").select("employee_id, check_in, check_out").gte("check_in", monthStart.toISOString()).limit(5000),
  ]);
  const hours = new Map<string, number>(); const present = new Set<string>();
  for (const a of att ?? []) {
    if (!a.check_out) { present.add(a.employee_id); continue; }
    hours.set(a.employee_id, (hours.get(a.employee_id) ?? 0) + (+new Date(a.check_out) - +new Date(a.check_in)) / 36e5);
  }
  return (
    <div className="flex flex-col gap-6">
      <Card title="الدوام وكشف الشهر الحالي" className="overflow-x-auto">
        <table className="w-full min-w-[760px]">
          <thead><tr><th className={th}>الموظف</th><th className={th}>الوظيفة</th><th className={th}>ساعات الشهر</th><th className={th}>مستحقات (ساعات × أجر + راتب)</th><th className={th}>الحالة</th><th className={th}>دوام</th><th className={th} /></tr></thead>
          <tbody>
            {(emps ?? []).map((e) => {
              const h = hours.get(e.id) ?? 0;
              const due = h * Number(e.hourly_rate) + Number(e.monthly_salary);
              return (
                <tr key={e.id} className={`border-t border-line ${e.active ? "" : "opacity-50"}`}>
                  <td className={td}>{e.full_name}</td><td className={td}>{e.job_title}</td>
                  <td className={td}>{h.toFixed(1)}</td><td className={td}>{money(due)}</td>
                  <td className={td}>{present.has(e.id) ? "حاضر الآن" : "-"}</td>
                  <td className={td}>
                    {e.active && (present.has(e.id)
                      ? <form action={checkOut}><input type="hidden" name="id" value={e.id} /><button className="btn btn-sm bg-peach text-ink hover:bg-orange">تسجيل خروج</button></form>
                      : <form action={checkIn}><input type="hidden" name="id" value={e.id} /><button className="btn btn-soft btn-sm">تسجيل حضور</button></form>)}
                  </td>
                  <td className={td}><div className="flex items-center gap-4"><Link href={`/admin/employees/${e.id}`} className="btn btn-secondary btn-sm">تعديل</Link><form action={toggleEmployee}><input type="hidden" name="id" value={e.id} /><input type="hidden" name="active" value={String(!e.active)} /><button className="text-sm text-muted underline">{e.active ? "إيقاف" : "تفعيل"}</button></form></div></td>
                </tr>
              );
            })}
            {!emps?.length && <tr><td colSpan={7} className="p-6 text-center text-muted">ما في موظفين بعد</td></tr>}
          </tbody>
        </table>
      </Card>
      <Card title="موظف جديد">
        <ActionForm action={addEmployee} label="إضافة" className="grid gap-3 md:grid-cols-2">
          <Field label="الاسم"><input name="name" required className={inputCls} /></Field>
          <Field label="الوظيفة"><input name="title" className={inputCls} /></Field>
          <Field label="الهاتف"><input name="phone" dir="ltr" className={inputCls} /></Field>
          <Field label="أجر الساعة (₪)"><input name="hourly" type="number" min={0} step="0.01" defaultValue={0} dir="ltr" className={inputCls} /></Field>
          <Field label="راتب شهري ثابت (₪)"><input name="salary" type="number" min={0} step="0.01" defaultValue={0} dir="ltr" className={inputCls} /></Field>
        </ActionForm>
      </Card>
    </div>
  );
}
export default function EmployeesPage() {
  return <div className="flex flex-col gap-6"><h1 className="font-display text-4xl font-extrabold text-navy">الموظفون والدوام</h1><Suspense fallback={<p>...</p>}><Content /></Suspense></div>;
}
