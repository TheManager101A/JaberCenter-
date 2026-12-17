"use server";

import { redirect } from "next/navigation";
import { getStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

export type AccState = { error?: string; ok?: string };

export async function customerSignIn(_p: AccState, fd: FormData): Promise<AccState> {
  const db = await createServerSupabase();
  const { error } = await db.auth.signInWithPassword({
    email: String(fd.get("email") ?? "").trim().toLowerCase(),
    password: String(fd.get("password") ?? ""),
  });
  if (error) return { error: "الإيميل أو كلمة السر غير صحيحة" };
  const staff = await getStaff();
  if (staff) {
    if (staff.mustChangePassword) redirect("/admin/change-password");
    redirect(staff.role === "cashier" ? "/admin/pos" : "/admin");
  }
  await db.rpc("jc_ensure_customer");
  redirect("/account");
}

export async function customerSignUp(_p: AccState, fd: FormData): Promise<AccState> {
  const password = String(fd.get("password") ?? "");
  if (password.length < 8) return { error: "كلمة السر 8 أحرف على الأقل" };
  const db = await createServerSupabase();
  const { data, error } = await db.auth.signUp({
    email: String(fd.get("email") ?? "").trim().toLowerCase(),
    password,
    options: { data: { full_name: String(fd.get("name") ?? "").trim(), phone: String(fd.get("phone") ?? "").trim() } },
  });
  if (error) return { error: "ما قدرت أنشئ الحساب: " + error.message };
  if (data.session) {
    await db.rpc("jc_ensure_customer");
    redirect("/account");
  }
  return { ok: "أرسلنا رابط تأكيد على إيميلك. بعد التأكيد سجّل دخولك." };
}

export async function customerSignOut() {
  const db = await createServerSupabase();
  await db.auth.signOut();
  redirect("/account");
}

export type TrackState = { error?: string; result?: { status: string; total: number; at: string } };
const LABEL: Record<string, string> = { new: "جديد", confirmed: "مؤكد", preparing: "قيد التجهيز", out_for_delivery: "بالتوصيل", delivered: "تم التسليم", cancelled: "ملغي", returned: "مرتجع" };

export async function trackOrder(_p: TrackState, fd: FormData): Promise<TrackState> {
  const n = Number(String(fd.get("number") ?? "").replace(/\D/g, ""));
  const phone = String(fd.get("phone") ?? "");
  if (!n) return { error: "اكتب رقم الطلب" };
  const db = await createServerSupabase();
  const { data } = await db.rpc("jc_track_order", { p_number: n, p_phone: phone });
  const r = data?.[0];
  if (!r) return { error: "ما لقينا طلب بهذه البيانات" };
  return { result: { status: LABEL[r.status] ?? r.status, total: Number(r.total), at: new Date(r.created_at).toLocaleDateString("en-GB", { timeZone: "Asia/Jerusalem" }) } };
}
