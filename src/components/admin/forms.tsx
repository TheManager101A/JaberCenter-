"use client";

import { VariantRows } from "@/components/admin/variant-rows";
import { useActionState } from "react";
import { changePassword, createProduct, type FormState } from "@/app/admin/actions";

const field = "w-full rounded-xl border-2 border-line bg-white px-4 py-3 text-[17px] outline-none focus:border-brand";
const btn = "btn btn-primary btn-lg btn-block";

function Msg({ s }: { s: FormState }) {
  if (s.error) return <p role="alert" className="rounded-xl bg-red-50 p-3 font-bold text-red-700">{s.error}</p>;
  return null;
}

export function ChangePasswordForm() {
  const [s, action, pending] = useActionState<FormState, FormData>(changePassword, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 font-bold">كلمة السر الجديدة
        <input name="password" type="password" required minLength={10} dir="ltr" autoComplete="new-password" className={`${field} text-end`} />
      </label>
      <label className="flex flex-col gap-1.5 font-bold">تأكيد كلمة السر
        <input name="confirm" type="password" required minLength={10} dir="ltr" autoComplete="new-password" className={`${field} text-end`} />
      </label>
      <p className="text-sm text-muted">10 أحرف على الأقل، فيها أحرف وأرقام.</p>
      <Msg s={s} />
      <button disabled={pending} className={btn}>{pending ? "..." : "حفظ ومتابعة"}</button>
    </form>
  );
}

export function NewProductForm({ categories }: { categories: { id: string; name_ar: string }[] }) {
  const [s, action, pending] = useActionState<FormState, FormData>(createProduct, {});
  return (
    <form action={action} className="grid max-w-3xl gap-4 md:grid-cols-2">
      <label className="flex flex-col gap-1.5 font-bold md:col-span-2">اسم المنتج
        <input name="name_ar" required className={field} />
      </label>
      <label className="flex flex-col gap-1.5 font-bold">الرابط بالإنجليزي (اختياري)
        <input name="slug" dir="ltr" placeholder="adidas-jacket" className={`${field} text-end`} />
      </label>
      <label className="flex flex-col gap-1.5 font-bold">القسم
        <select name="category_id" className={field}>
          <option value="">بدون قسم</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name_ar}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1.5 font-bold">السعر (₪)
        <input name="price" type="number" step="0.01" min="0" required dir="ltr" className={`${field} text-end`} />
      </label>
      <label className="flex flex-col gap-1.5 font-bold">سعر بعد الخصم (اختياري)
        <input name="sale_price" type="number" step="0.01" min="0" dir="ltr" className={`${field} text-end`} />
      </label>
      <div className="flex flex-col gap-2 md:col-span-2">
        <span className="font-bold">المقاسات المتوفرة والكمية والباركود</span>
        <VariantRows withColor />
      </div>
      <label className="flex flex-col gap-1.5 font-bold md:col-span-2">صور المنتج (تقدر تختار أكثر من صورة، JPG/PNG/WEBP حتى 4MB للصورة)
        <input name="images" type="file" multiple accept="image/jpeg,image/png,image/webp" className={field} />
      </label>
      <label className="flex flex-col gap-1.5 font-bold md:col-span-2">الوصف (اختياري)
        <textarea name="description" rows={2} className={field} />
      </label>
      <label className="flex items-center gap-2 font-bold md:col-span-2"><input type="checkbox" name="is_new" className="h-5 w-5" /> علّمه كمنتج جديد</label>
      <div className="md:col-span-2"><Msg s={s} /></div>
      <button disabled={pending} className={`${btn} md:col-span-2`}>{pending ? "..." : "حفظ كمسودة"}</button>
    </form>
  );
}
