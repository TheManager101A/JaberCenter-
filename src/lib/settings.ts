import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";

export type StoreSettings = { deliveryFee: number; whatsapp: string; phone: string; privacy: string; refund: string };
export type Banner = { id: string; placement: "hero" | "promo"; title: string | null; image: string; href: string | null };

const text = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));

export async function getStoreSettings(): Promise<StoreSettings> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  const empty = { deliveryFee: 0, whatsapp: "", phone: "", privacy: "", refund: "" };
  if (!db) return empty;
  const { data } = await db.from("jc_settings").select("key, value");
  const s = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
  return {
    deliveryFee: Number(s.delivery_fee) || 0,
    whatsapp: text(s.whatsapp).replace(/\D/g, ""),
    phone: text(s.store_phone),
    privacy: text(s.privacy_policy),
    refund: text(s.refund_policy),
  };
}

export async function getBanners(): Promise<Banner[]> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db.from("jc_banners").select("id, placement, title_ar, image_url, link_url").eq("active", true).order("sort");
  return (data ?? []).map((b) => ({ id: b.id, placement: b.placement, title: b.title_ar, image: b.image_url, href: b.link_url }));
}
