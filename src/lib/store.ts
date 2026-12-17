import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type { Category, ProductDetail, StoreProduct } from "@/lib/catalog";

type ListRow = {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string | null;
  is_new: boolean;
  product_variants: { price: number; sale_price: number | null; active: boolean }[];
  product_images: { url: string; sort: number }[];
};

const LIST_SELECT =
  "id, slug, name_ar, name_en, is_new, product_variants:jc_product_variants(price, sale_price, active), product_images:jc_product_images(url, sort)";

function toCard(p: ListRow): StoreProduct {
  const variants = p.product_variants.filter((v) => v.active);
  const prices = variants.map((v) => Number(v.sale_price ?? v.price));
  const original = variants.map((v) => Number(v.price));
  const price = prices.length ? Math.min(...prices) : null;
  const base = original.length ? Math.min(...original) : null;
  const images = [...p.product_images].sort((a, b) => a.sort - b.sort);
  return {
    id: p.id,
    slug: p.slug,
    name: p.name_ar,
    nameEn: p.name_en,
    price,
    salePrice: price !== null && base !== null && price < base ? base : null,
    isNew: p.is_new,
    image: images[0]?.url ?? null,
  };
}

/** Latest published products. Returns [] when the database is empty or unreachable. */
export async function getLatestProducts(limit = 4): Promise<StoreProduct[]> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("jc_products")
    .select(LIST_SELECT)
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error || !data) return [];
  return (data as unknown as ListRow[]).map(toCard);
}

export async function getCategory(slug: string): Promise<Category | null> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db) return null;
  const { data } = await db
    .from("jc_categories")
    .select("id, slug, name_ar, name_en")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();
  return data ? { id: data.id, slug: data.slug, name: data.name_ar, nameEn: data.name_en } : null;
}

export async function getCategoryProducts(categoryId: string): Promise<StoreProduct[]> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db
    .from("jc_products")
    .select(LIST_SELECT)
    .eq("status", "published")
    .eq("category_id", categoryId)
    .order("created_at", { ascending: false });
  return ((data ?? []) as unknown as ListRow[]).map(toCard);
}

export async function getProduct(slug: string): Promise<ProductDetail | null> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db) return null;
  const { data } = await db
    .from("jc_products")
    .select(
      "id, slug, name_ar, name_en, description_ar, description_en, is_new, categories:jc_categories(id, slug, name_ar, name_en), product_variants:jc_product_variants(id, size, color, color_hex, price, sale_price, stock, active), product_images:jc_product_images(url, color, sort)",
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (!data) return null;
  const row = data as unknown as {
    id: string;
    slug: string;
    name_ar: string;
    name_en: string | null;
    description_ar: string | null;
    description_en: string | null;
    is_new: boolean;
    categories: { id: string; slug: string; name_ar: string; name_en: string | null } | null;
    product_variants: {
      id: string;
      size: string | null;
      color: string | null;
      color_hex: string | null;
      price: number;
      sale_price: number | null;
      stock: number;
      active: boolean;
    }[];
    product_images: { url: string; color: string | null; sort: number }[];
  };
  return {
    id: row.id,
    slug: row.slug,
    name: row.name_ar,
    nameEn: row.name_en,
    description: row.description_ar,
    descriptionEn: row.description_en,
    isNew: row.is_new,
    category: row.categories
      ? { id: row.categories.id, slug: row.categories.slug, name: row.categories.name_ar, nameEn: row.categories.name_en }
      : null,
    images: [...row.product_images]
      .sort((a, b) => a.sort - b.sort)
      .map((i) => ({ url: i.url, color: i.color })),
    variants: row.product_variants
      .filter((v) => v.active)
      .map((v) => ({
        id: v.id,
        size: v.size,
        color: v.color,
        colorHex: v.color_hex,
        price: Number(v.price),
        salePrice: v.sale_price === null ? null : Number(v.sale_price),
        stock: v.stock,
      })),
  };
}

export async function getRelatedProducts(categoryId: string | null, excludeId: string): Promise<StoreProduct[]> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db) return [];
  let q = db.from("jc_products").select(LIST_SELECT).eq("status", "published").neq("id", excludeId).limit(4);
  if (categoryId) q = q.eq("category_id", categoryId);
  const { data } = await q;
  return ((data ?? []) as unknown as ListRow[]).map(toCard);
}


export async function getAllProducts(): Promise<StoreProduct[]> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db
    .from("jc_products")
    .select(LIST_SELECT)
    .eq("status", "published")
    .order("created_at", { ascending: false });
  return ((data ?? []) as unknown as ListRow[]).map(toCard);
}

export async function searchProducts(term: string): Promise<StoreProduct[]> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db) return [];
  const safe = term.replace(/[%_,()]/g, " ").trim();
  if (!safe) return [];
  const { data } = await db
    .from("jc_products")
    .select(LIST_SELECT)
    .eq("status", "published")
    .or(`name_ar.ilike.%${safe}%,name_en.ilike.%${safe}%`)
    .limit(40);
  return ((data ?? []) as unknown as ListRow[]).map(toCard);
}

export async function getProductsByIds(ids: string[]): Promise<StoreProduct[]> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db || !ids.length) return [];
  const { data } = await db.from("jc_products").select(LIST_SELECT).eq("status", "published").in("id", ids.slice(0, 100));
  return ((data ?? []) as unknown as ListRow[]).map(toCard);
}
