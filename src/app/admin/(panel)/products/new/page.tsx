import Link from "next/link";
import { NewProductForm } from "@/components/admin/forms";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function NewProductPage() {
  await requireStaff(["owner"]);
  const db = await createServerSupabase();
  const { data } = await db.from("jc_categories").select("id, name_ar").order("sort");
  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/products" className="text-brand">← المنتجات</Link>
      <h1 className="font-display text-4xl font-extrabold text-navy">منتج جديد</h1>
      <NewProductForm categories={data ?? []} />
    </div>
  );
}
