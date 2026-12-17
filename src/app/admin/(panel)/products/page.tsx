import Link from "next/link";
import { setProductStatus } from "@/app/admin/actions";
import { Card, money, td, th } from "@/components/admin/bits";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

const STATUS: Record<string, string> = { draft: "مسودة", published: "منشور", archived: "مؤرشف" };

export default async function ProductsPage() {
  const staff = await requireStaff(["owner", "accountant"]);
  const db = await createServerSupabase();
  const { data } = await db
    .from("jc_products")
    .select("id, name_ar, slug, status, categories:jc_categories(name_ar), product_variants:jc_product_variants(price, sale_price, stock)")
    .order("created_at", { ascending: false });
  const rows = (data ?? []) as unknown as {
    id: string; name_ar: string; slug: string; status: string;
    categories: { name_ar: string } | null;
    product_variants: { price: number; sale_price: number | null; stock: number }[];
  }[];
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl font-extrabold text-navy">المنتجات والمخزون</h1>
        {staff.role === "owner" && <Link href="/admin/products/new" className="btn btn-primary">+ منتج جديد</Link>}
      </div>
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead><tr><th className={th}>المنتج</th><th className={th}>القسم</th><th className={th}>السعر</th><th className={th}>المخزون</th><th className={th}>الحالة</th><th className={th} /></tr></thead>
          <tbody>
            {rows.map((p) => {
              const prices = p.product_variants.map((v) => Number(v.sale_price ?? v.price));
              const stock = p.product_variants.reduce((n, v) => n + v.stock, 0);
              return (
                <tr key={p.id} className="border-t border-line">
                  <td className={td}><Link className="font-bold text-brand" href={`/admin/products/${p.id}`}>{p.name_ar}</Link></td>
                  <td className={td}>{p.categories?.name_ar ?? "—"}</td>
                  <td className={td}>{prices.length ? money(Math.min(...prices)) : "—"}</td>
                  <td className={td}>{stock}</td>
                  <td className={td}>{STATUS[p.status]}</td>
                  <td className={td}>
                    {staff.role === "owner" && (
                      <form action={setProductStatus}>
                        <input type="hidden" name="id" value={p.id} />
                        <input type="hidden" name="status" value={p.status === "published" ? "draft" : "published"} />
                        <button className="btn btn-secondary btn-sm">
                          {p.status === "published" ? "إخفاء" : "نشر"}
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
