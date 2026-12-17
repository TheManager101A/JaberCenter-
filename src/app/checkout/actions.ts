"use server";

import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";

export type CheckoutState = { error?: string; values?: Record<string, string> };

const MESSAGES: Record<string, string> = {
  invalid_name: "اكتب اسمك الكامل",
  invalid_phone: "رقم الهاتف غير صحيح",
  invalid_city: "اكتب اسم المدينة",
  invalid_address: "اكتب عنوان التوصيل",
  invalid_items: "السلة فاضية",
  invalid_qty: "الكمية غير صحيحة",
  variant_unavailable: "أحد المنتجات لم يعد متوفراً، حدّث السلة",
};

export async function placeOrder(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const values = {
    name: String(formData.get("name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    city: String(formData.get("city") ?? ""),
    address: String(formData.get("address") ?? ""),
    note: String(formData.get("note") ?? ""),
  };

  let items: { variant_id: string; qty: number }[] = [];
  try {
    const raw = JSON.parse(String(formData.get("items") ?? "[]")) as { variantId: string; qty: number }[];
    items = raw.map((i) => ({ variant_id: String(i.variantId), qty: Number(i.qty) }));
  } catch {
    return { error: MESSAGES.invalid_items, values };
  }

  const db = await createServerSupabase();
  if (!db) return { error: "الخدمة غير متاحة حالياً، جرّب بعد قليل", values };

  const { data, error } = await db.rpc("jc_place_order", {
    p_name: values.name,
    p_phone: values.phone,
    p_city: values.city,
    p_address: values.address,
    p_note: values.note,
    p_items: items,
  });

  if (error || !data?.[0]) {
    const msg = error?.message ?? "";
    if (msg.startsWith("out_of_stock")) {
      return { error: `الكمية المطلوبة من "${msg.split(":")[1] ?? "المنتج"}" غير متوفرة`, values };
    }
    const key = Object.keys(MESSAGES).find((k) => msg.includes(k));
    return { error: key ? MESSAGES[key] : "صار خطأ بإرسال الطلب، جرّب مرة ثانية", values };
  }

  redirect(`/checkout/success?n=${data[0].order_number}`);
}
