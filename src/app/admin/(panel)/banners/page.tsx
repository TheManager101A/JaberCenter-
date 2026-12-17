import Image from "next/image";
import { Suspense } from "react";
import { saveBanner, toggleBanner } from "@/app/admin/modules";
import { ActionForm, Field, inputCls } from "@/components/admin/action-form";
import { Card } from "@/components/admin/bits";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

async function Content() {
  await requireStaff(["owner"]);
  const db = await createServerSupabase();
  const { data } = await db.from("jc_banners").select("id, placement, title_ar, image_url, link_url, active").order("sort");
  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <div className="flex flex-col gap-4">
        {(data ?? []).map((b) => (
          <Card key={b.id} className={b.active ? "" : "opacity-50"}>
            <div className="flex items-center gap-4">
              <Image src={b.image_url} alt="" width={160} height={90} unoptimized className="h-[90px] w-40 rounded-xl object-cover" />
              <div className="flex-1"><p className="font-bold">{b.title_ar ?? "بدون عنوان"}</p><p className="text-sm text-muted">{b.placement === "hero" ? "رئيسي" : "ترويجي"} · <span dir="ltr">{b.link_url}</span></p></div>
              <form action={toggleBanner} className="flex flex-col gap-1 text-sm"><input type="hidden" name="id" value={b.id} /><input type="hidden" name="active" value={String(!b.active)} />
                <button className="underline">{b.active ? "إخفاء" : "إظهار"}</button><button name="delete" value="1" className="text-red-700 underline">حذف</button></form>
            </div>
          </Card>
        ))}
        {!data?.length && <Card><p className="text-muted">ما في بانرات. المتجر بيعرض التصميم الافتراضي.</p></Card>}
      </div>
      <Card title="بانر جديد">
        <ActionForm action={saveBanner} label="إضافة">
          <Field label="الموقع"><select name="placement" className={inputCls}><option value="hero">رئيسي (أعلى الصفحة)</option><option value="promo">ترويجي</option></select></Field>
          <Field label="العنوان"><input name="title" className={inputCls} /></Field>
          <Field label="صورة البانر (JPG/PNG/WEBP حتى 4MB)"><input name="file" type="file" accept="image/jpeg,image/png,image/webp" required className={inputCls} /></Field>
          <Field label="رابط الوجهة (اختياري)"><input name="link" dir="ltr" placeholder="/c/trendy" className={inputCls} /></Field>
          <Field label="الترتيب"><input name="sort" type="number" defaultValue={0} dir="ltr" className={inputCls} /></Field>
        </ActionForm>
      </Card>
    </div>
  );
}
export default function BannersPage() {
  return <div className="flex flex-col gap-6"><h1 className="font-display text-4xl font-extrabold text-navy">البانرات</h1><Suspense fallback={<p>...</p>}><Content /></Suspense></div>;
}
