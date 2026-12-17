// Shared catalog types and helpers (safe to import from client components).

export type Category = { id: string; slug: string; name: string; nameEn: string | null };

export type StoreProduct = {
  id: string;
  slug: string;
  name: string;
  nameEn: string | null;
  price: number | null;
  salePrice: number | null;
  isNew: boolean;
  image: string | null;
};

export type Variant = {
  id: string;
  size: string | null;
  color: string | null;
  colorHex: string | null;
  price: number;
  salePrice: number | null;
  stock: number;
};

export type ProductDetail = {
  id: string;
  slug: string;
  name: string;
  nameEn: string | null;
  description: string | null;
  descriptionEn: string | null;
  isNew: boolean;
  category: Category | null;
  images: { url: string; color: string | null }[];
  variants: Variant[];
};

/** Store menu and category tiles for Jaber Center (men's clothing + the JC private label). */
export const MENU: { label: string; en: string; href: string }[] = [
  { label: "جديدنا", en: "New in", href: "/shop" },
  { label: "قمصان", en: "Shirts", href: "/c/shirts" },
  { label: "بلايز وكنزات", en: "Knitwear", href: "/c/knitwear" },
  { label: "جاكيتات", en: "Jackets", href: "/c/jackets" },
  { label: "بناطيل", en: "Trousers", href: "/c/trousers" },
  { label: "بدلات", en: "Suits", href: "/c/suits" },
  { label: "ماركة JC", en: "JC Label", href: "/c/jc" },
];

export const CATEGORY_TILES: { label: string; en: string; href: string; note: string; noteEn: string }[] = [
  { ...MENU[2], note: "تشكيلة الشتاء", noteEn: "Winter edit" },
  { ...MENU[1], note: "رسمي وكاجوال", noteEn: "Formal & casual" },
  { ...MENU[3], note: "دفء بأناقة", noteEn: "Warm, refined" },
  { ...MENU[4], note: "قصّات مدروسة", noteEn: "Considered cuts" },
  { ...MENU[5], note: "للمناسبات", noteEn: "For occasions" },
  { ...MENU[6], note: "ماركتنا الخاصة", noteEn: "Our own label" },
];

export function formatPrice(value: number | null) {
  if (value === null) return "—";
  return `₪ ${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value)}`;
}
