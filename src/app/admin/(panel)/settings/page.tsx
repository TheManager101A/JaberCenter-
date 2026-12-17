import { Suspense } from "react";
import { saveSettings } from "@/app/admin/modules";
import { ActionForm, Field, inputCls } from "@/components/admin/action-form";
import { Card } from "@/components/admin/bits";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

async function Content() {
  await requireStaff(["owner"]);
  const db = await createServerSupabase();
  const { data } = await db.from("jc_settings").select("key, value");
  const s = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
  const txt = (k: string) => (typeof s[k] === "string" ? (s[k] as string) : s[k] == null ? "" : String(s[k]));
  return (
    <Card className="max-w-2xl">
      <ActionForm action={saveSettings} label="حفظ الإعدادات">
        <Field label="رسوم التوصيل (₪)"><input name="delivery_fee" type="number" min={0} step="0.01" defaultValue={txt("delivery_fee") || 0} dir="ltr" className={inputCls} /></Field>
        <Field label="رقم واتساب (مع رمز الدولة، بدون +)"><input name="whatsapp" defaultValue={txt("whatsapp")} dir="ltr" placeholder="9705XXXXXXXX" className={inputCls} /></Field>
        <Field label="هاتف المتجر"><input name="store_phone" defaultValue={txt("store_phone")} dir="ltr" className={inputCls} /></Field>
        <Field label="سياسة الخصوصية"><textarea name="privacy_policy" rows={6} defaultValue={txt("privacy_policy")} className={inputCls} /></Field>
        <Field label="سياسة الإرجاع والاستبدال"><textarea name="refund_policy" rows={6} defaultValue={txt("refund_policy")} className={inputCls} /></Field>
      </ActionForm>
    </Card>
  );
}
export default function SettingsPage() {
  return <div className="flex flex-col gap-6"><h1 className="font-display text-4xl font-extrabold text-navy">الإعدادات</h1><Suspense fallback={<p>...</p>}><Content /></Suspense></div>;
}
