"use server";

import { createServerSupabase } from "@/lib/supabase/server";

async function customerId() {
  const db = await createServerSupabase();
  const { data } = await db.auth.getUser();
  if (!data.user) return { db, id: null as string | null };
  const { data: c } = await db.from("jc_customers").select("id").eq("auth_user_id", data.user.id).maybeSingle();
  return { db, id: c?.id ?? null };
}

export async function getWishlistIds(): Promise<{ signedIn: boolean; ids: string[] }> {
  const { db, id } = await customerId();
  if (!id) return { signedIn: false, ids: [] };
  const { data } = await db.from("jc_wishlists").select("product_id").eq("customer_id", id);
  return { signedIn: true, ids: (data ?? []).map((r) => r.product_id) };
}

export async function toggleWishlist(productId: string): Promise<{ signedIn: boolean; saved: boolean }> {
  if (!/^[0-9a-f-]{36}$/.test(productId)) return { signedIn: true, saved: false };
  const { db, id } = await customerId();
  if (!id) return { signedIn: false, saved: false };
  const { data: ex } = await db.from("jc_wishlists").select("product_id").eq("customer_id", id).eq("product_id", productId).maybeSingle();
  if (ex) {
    await db.from("jc_wishlists").delete().eq("customer_id", id).eq("product_id", productId);
    return { signedIn: true, saved: false };
  }
  await db.from("jc_wishlists").insert({ customer_id: id, product_id: productId });
  return { signedIn: true, saved: true };
}
