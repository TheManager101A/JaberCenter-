"use client";

import { closeRegister, openRegister } from "@/app/admin/modules";
import { ActionForm, Field, inputCls } from "./action-form";
import { money } from "./bits";

export function CashControls({ status }: { status: { opening: number; sales: number; since: string } | null }) {
  if (!status) {
    return (
      <div className="flex flex-col gap-3">
        <p>الصندوق مغلق. افتحه وسجّل المبلغ اللي بالدرج حالياً قبل ما تبدأ البيع.</p>
        <ActionForm action={openRegister} label="فتح الصندوق">
          <Field label="المبلغ الافتتاحي (₪)"><input name="opening" type="number" min={0} step="0.01" defaultValue={0} dir="ltr" className={inputCls} /></Field>
        </ActionForm>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      <dl className="grid gap-1 rounded-xl bg-mist p-4">
        <div className="flex justify-between"><dt>الافتتاحي</dt><dd>{money(status.opening)}</dd></div>
        <div className="flex justify-between"><dt>مبيعات نقدية</dt><dd>{money(status.sales)}</dd></div>
        <div className="flex justify-between border-t border-line pt-1 text-lg font-extrabold"><dt>المتوقع بالدرج</dt><dd>{money(status.opening + status.sales)}</dd></div>
      </dl>
      <p className="text-sm text-muted">عدّ النقد بالدرج واكتب المبلغ الفعلي. بيظهر الفرق بعد الإغلاق.</p>
      <ActionForm action={closeRegister} label="إغلاق الصندوق">
        <Field label="المبلغ الفعلي (₪)"><input name="counted" type="number" min={0} step="0.01" required dir="ltr" className={inputCls} /></Field>
        <Field label="ملاحظة"><input name="note" className={inputCls} /></Field>
      </ActionForm>
    </div>
  );
}
