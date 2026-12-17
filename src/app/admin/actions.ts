"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { filesOf, imageError, storeImage } from "@/lib/upload";
import { parseVariantRows } from "@/lib/variant-rows";
import { getStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

export type FormState = { error?: string; ok?: string };

export async function signOut() {
  const db = await createServerSupabase();
  await db.auth.signOut();
  redirect("/account");
}

export async function changePassword(_p: FormState, fd: FormData): Promise<FormState> {
  const password = String(fd.get("password") ?? "");
  const confirm = String(fd.get("confirm") ?? "");
  if (password.length < 10) return { error: "كلمة السر لازم 10 أحرف أو أكثر" };
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) return { error: "لازم تحتوي أحرف وأرقام" };
  if (password === "123456789") return { error: "اختر كلمة سر غير الافتراضية" };
  if (password !== confirm) return { error: "كلمتا السر غير متطابقتين" };
  const staff = await getStaff();
  if (!staff) redirect("/account");
  const db = await createServerSupabase();
  const { error } = await db.auth.updateUser({ password });
  if (error) return { error: "ما قدرت أغيّر كلمة السر: " + error.message };
  const { error: markErr } = await db.rpc("jc_mark_password_changed");
  if (markErr) return { error: "تغيّرت كلمة السر لكن ما انحفظت الحالة: " + markErr.message };
  redirect(staff.role === "cashier" ? "/admin/pos" : "/admin");
}

export async function setOrderStatus(fd: FormData) {
  const staff = await getStaff();
  if (!staff || !["owner", "accountant"].includes(staff.role)) redirect("/admin");
  const id = String(fd.get("id"));
  const status = String(fd.get("status"));
  const db = await createServerSupabase();
  await db.rpc("jc_set_order_status", { p_order: id, p_status: status });
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
}

export async function setProductStatus(fd: FormData) {
  const staff = await getStaff();
  if (staff?.role !== "owner") redirect("/admin");
  const db = await createServerSupabase();
  await db.from("jc_products").update({ status: String(fd.get("status")), updated_at: new Date().toISOString() }).eq("id", String(fd.get("id")));
  revalidatePath("/admin/products");
}

export async function updateVariant(fd: FormData) {
  const staff = await getStaff();
  if (staff?.role !== "owner") redirect("/admin");
  const price = Number(fd.get("price"));
  const sale = String(fd.get("sale_price") ?? "").trim();
  const stock = Number(fd.get("stock"));
  const barcode = String(fd.get("barcode") ?? "").trim();
  if (!(price >= 0) || !Number.isInteger(stock) || stock < 0) return;
  const db = await createServerSupabase();
  await db
    .from("jc_product_variants")
    .update({ price, sale_price: sale === "" ? null : Number(sale), stock, barcode: barcode || null })
    .eq("id", String(fd.get("id")));
  revalidatePath(`/admin/products/${String(fd.get("product_id"))}`);
}

export async function createProduct(_p: FormState, fd: FormData): Promise<FormState> {
  const staff = await getStaff();
  if (staff?.role !== "owner") redirect("/admin");
  const name = String(fd.get("name_ar") ?? "").trim();
  const slug = String(fd.get("slug") ?? "").trim().toLowerCase();
  const category = String(fd.get("category_id") ?? "");
  const price = Number(fd.get("price"));
  const saleRaw = String(fd.get("sale_price") ?? "").trim();
  const files = filesOf(fd, "images");
  if (!name) return { error: "اكتب اسم المنتج" };
  if (slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return { error: "الرابط (slug) بالإنجليزي وأرقام وشرطات فقط" };
  if (!(price > 0)) return { error: "اكتب السعر" };
  const parsed = parseVariantRows(fd);
  if (parsed.error) return { error: parsed.error };
  for (const f of files) { const bad = imageError(f); if (bad) return { error: bad }; }

  const db = await createServerSupabase();
  const { data: product, error } = await db
    .from("jc_products")
    .insert({ name_ar: name, slug: slug || `p-${randomUUID().slice(0, 8)}`, category_id: category || null, description_ar: String(fd.get("description") ?? "") || null, status: "draft", is_new: fd.get("is_new") === "on" })
    .select("id")
    .single();
  if (error || !product) return { error: error?.code === "23505" ? "هذا الرابط مستخدم لمنتج آخر" : "ما قدرت أحفظ المنتج" };

  const { error: vErr } = await db.from("jc_product_variants").insert(
    parsed.rows.map((r) => ({ product_id: product.id, size: r.size, color: r.color, barcode: r.barcode, price, sale_price: saleRaw ? Number(saleRaw) : null, stock: r.qty })),
  );
  if (vErr) {
    await db.from("jc_products").delete().eq("id", product.id);
    return { error: vErr?.code === "23505" ? "أحد الباركودات مستخدم لصنف ثاني" : "ما قدرت أحفظ المقاسات" };
  }
  const urls: string[] = [];
  for (const f of files) { const up = await storeImage(db, f, product.id); if (up.url) urls.push(up.url); }
  if (urls.length) await db.from("jc_product_images").insert(urls.map((url, sort) => ({ product_id: product.id, url, sort })));
  revalidatePath("/admin/products");
  redirect(`/admin/products/${product.id}`);
}

export type PosItem = { variantId: string; name: string; size: string | null; color: string | null; price: number; stock: number; barcode: string | null };

type PosRow = {
  id: string; size: string | null; color: string | null; price: number; sale_price: number | null; stock: number; barcode: string | null;
  products: { name_ar: string } | null;
};

const toPos = (v: PosRow): PosItem => ({
  variantId: v.id, name: v.products?.name_ar ?? "", size: v.size, color: v.color,
  price: Number(v.sale_price ?? v.price), stock: v.stock, barcode: v.barcode,
});

/** Barcode scan (exact match) or name search for the POS. */
export async function posLookup(query: string): Promise<{ exact: boolean; items: PosItem[] }> {
  const staff = await getStaff();
  if (!staff || !["owner", "cashier"].includes(staff.role)) return { exact: false, items: [] };
  const q = query.trim().slice(0, 80);
  if (!q) return { exact: false, items: [] };
  const db = await createServerSupabase();
  const cols = "id, size, color, price, sale_price, stock, barcode, products:jc_products!inner(name_ar)";
  const byCode = await db.from("jc_product_variants").select(cols).eq("barcode", q).eq("active", true).limit(1);
  if (byCode.data?.length) return { exact: true, items: (byCode.data as unknown as PosRow[]).map(toPos) };
  const byName = await db
    .from("jc_product_variants")
    .select(cols)
    .eq("active", true)
    .ilike("products.name_ar", `%${q.replace(/[%_]/g, "")}%`)
    .limit(30);
  return { exact: false, items: ((byName.data ?? []) as unknown as PosRow[]).map(toPos) };
}

export type SaleResult = { error?: string; number?: number; total?: number };

export async function posSale(items: { variantId: string; qty: number }[], payment: "cash" | "card", discount: number): Promise<SaleResult> {
  const staff = await getStaff();
  if (!staff || !["owner", "cashier"].includes(staff.role)) return { error: "غير مصرّح" };
  const db = await createServerSupabase();
  const { data, error } = await db.rpc("jc_pos_sale", {
    p_items: items.map((i) => ({ variant_id: i.variantId, qty: i.qty })),
    p_payment: payment,
    p_discount: Math.max(0, Number(discount) || 0),
  });
  if (error || !data?.[0]) {
    const m = error?.message ?? "";
    if (m.startsWith("out_of_stock")) return { error: `المخزون ما بكفي: ${m.split(":")[1] ?? ""}` };
    if (m.includes("invalid_discount")) return { error: "الخصم أكبر من المجموع" };
    if (m.includes("no_open_session")) return { error: "افتح الصندوق أولاً" };
    return { error: "ما قدرت أتمم البيع، جرّب مرة ثانية" };
  }
  return { number: Number(data[0].order_number), total: Number(data[0].order_total) };
}
