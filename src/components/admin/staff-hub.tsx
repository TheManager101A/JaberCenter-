"use client";

import { useState } from "react";
import { changeStaffEmail, createStaff, resetStaffPassword, toggleStaff } from "@/app/admin/modules";
import { ActionForm, Field, inputCls } from "@/components/admin/action-form";
import { Card } from "@/components/admin/bits";

export type StaffRow = { id: string; name: string; email: string; role: string; roleLabel: string; active: boolean; temp: boolean; created: string };
export type CustomerRow = { id: string; name: string | null; email: string | null; phone: string | null; created: string; orders: number; spent: string; last: string | null };

type Tab = "new" | "email" | "password" | "customers";
const TABS: { key: Tab; label: string }[] = [
  { key: "new", label: "حساب جديد" },
  { key: "email", label: "تغيير الإيميل" },
  { key: "password", label: "تعيين كلمة سر مؤقتة" },
  { key: "customers", label: "إيميلات زبائن المتجر" },
];

export function StaffHub({ staff, customers, meId }: { staff: StaffRow[]; customers: CustomerRow[]; meId: string }) {
  const [tab, setTab] = useState<Tab | null>(null);
  return (
    <div className="flex flex-col gap-6">
      <Card title="الإيميلات المسموح لها بالدخول للنظام">
        <div className="flex flex-col gap-3">
          {staff.map((s) => (
            <details key={s.id} className={`rounded-2xl border-2 border-line p-3 ${s.active ? "" : "opacity-60"}`}>
              <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 font-bold">
                <span dir="ltr">{s.email}</span>
                <span className="text-muted">{s.roleLabel}{s.active ? "" : " · موقوف"}</span>
              </summary>
              <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                <div><dt className="text-sm text-muted">الاسم</dt><dd className="font-bold">{s.name}</dd></div>
                <div><dt className="text-sm text-muted">الدور</dt><dd className="font-bold">{s.roleLabel}</dd></div>
                <div><dt className="text-sm text-muted">كلمة السر</dt><dd className="font-bold">{s.temp ? "مؤقتة (لسا ما انغيّرت)" : "تم تغييرها"}</dd></div>
                <div><dt className="text-sm text-muted">تاريخ الإنشاء</dt><dd className="font-bold">{s.created}</dd></div>
              </dl>
              {s.id !== meId && (
                <form action={toggleStaff} className="mt-3">
                  <input type="hidden" name="id" value={s.id} /><input type="hidden" name="active" value={String(!s.active)} />
                  <button className="btn btn-secondary btn-sm">{s.active ? "إيقاف الحساب" : "تفعيل الحساب"}</button>
                </form>
              )}
            </details>
          ))}
        </div>
      </Card>

      <div className="flex flex-wrap gap-3" role="tablist">
        {TABS.map((t) => (
          <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => setTab(tab === t.key ? null : t.key)}
            className={`btn ${tab === t.key ? "btn-dark" : "btn-secondary"}`}>{t.label}</button>
        ))}
      </div>

      {tab === "new" && (
        <Card title="حساب جديد" className="max-w-xl">
          <ActionForm action={createStaff} label="إنشاء">
            <Field label="الاسم"><input name="name" required className={inputCls} /></Field>
            <Field label="الإيميل"><input name="email" type="email" required dir="ltr" className={inputCls} /></Field>
            <Field label="الدور"><select name="role" className={inputCls}><option value="cashier">كاشير</option><option value="accountant">محاسب</option><option value="owner">مالك</option></select></Field>
            <Field label="كلمة سر مؤقتة (8+)"><input name="password" type="text" minLength={8} required dir="ltr" className={inputCls} /></Field>
          </ActionForm>
        </Card>
      )}
      {tab === "email" && (
        <Card title="تغيير الإيميل" className="max-w-xl">
          <ActionForm action={changeStaffEmail} label="تغيير">
            <Field label="الحساب"><select name="id" className={inputCls}>{staff.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.email})</option>)}</select></Field>
            <Field label="الإيميل الجديد"><input name="email" type="email" required dir="ltr" className={inputCls} /></Field>
          </ActionForm>
        </Card>
      )}
      {tab === "password" && (
        <Card title="تعيين كلمة سر مؤقتة" className="max-w-xl">
          <ActionForm action={resetStaffPassword} label="تعيين">
            <Field label="الحساب"><select name="id" className={inputCls}>{staff.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.email})</option>)}</select></Field>
            <Field label="كلمة السر المؤقتة (8+)"><input name="password" type="text" minLength={8} required dir="ltr" className={inputCls} /></Field>
          </ActionForm>
          <p className="mt-3 text-sm text-muted">بيطلب منه تغييرها عند أول دخول.</p>
        </Card>
      )}
      {tab === "customers" && (
        <Card title={`إيميلات زبائن المتجر (${customers.length})`}>
          <div className="flex flex-col gap-3">
            {customers.map((c) => (
              <details key={c.id} className="rounded-2xl border-2 border-line p-3">
                <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 font-bold">
                  <span dir="ltr">{c.email ?? "بدون إيميل"}</span>
                  <span className="text-muted">{c.name}</span>
                </summary>
                <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                  <div><dt className="text-sm text-muted">الاسم</dt><dd className="font-bold">{c.name ?? "-"}</dd></div>
                  <div><dt className="text-sm text-muted">الهاتف</dt><dd className="font-bold" dir="ltr">{c.phone ?? "-"}</dd></div>
                  <div><dt className="text-sm text-muted">تاريخ التسجيل</dt><dd className="font-bold">{c.created}</dd></div>
                  <div><dt className="text-sm text-muted">عدد الطلبات</dt><dd className="font-bold">{c.orders}</dd></div>
                  <div><dt className="text-sm text-muted">إجمالي المشتريات</dt><dd className="font-bold">{c.spent}</dd></div>
                  <div><dt className="text-sm text-muted">آخر طلب</dt><dd className="font-bold">{c.last ?? "-"}</dd></div>
                </dl>
              </details>
            ))}
            {!customers.length && <p className="text-muted">ما في زبائن مسجّلين بعد.</p>}
          </div>
        </Card>
      )}
    </div>
  );
}
