import { redirect } from "next/navigation";
import { cache } from "react";
import { createServerSupabase } from "@/lib/supabase/server";

export type Role = "owner" | "accountant" | "cashier";
export type Staff = { id: string; email: string; fullName: string; role: Role; mustChangePassword: boolean };

export const ROLE_LABEL: Record<Role, string> = { owner: "المالك", accountant: "المحاسب", cashier: "الكاشير" };

/** Current signed-in staff member, or null. Verified against the auth server, not just the cookie. */
export const getStaff = cache(async (): Promise<Staff | null> => {
  const db = await createServerSupabase();
  const { data: auth } = await db.auth.getUser();
  if (!auth.user) return null;
  const { data } = await db
    .from("jc_staff")
    .select("id, email, full_name, role, active, must_change_password")
    .eq("auth_user_id", auth.user.id)
    .maybeSingle();
  if (!data || !data.active) return null;
  return { id: data.id, email: data.email, fullName: data.full_name, role: data.role, mustChangePassword: data.must_change_password };
});

/** Page guard: signed in, allowed role, password already changed. */
export async function requireStaff(allowed?: Role[]): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) redirect("/account");
  if (staff.mustChangePassword) redirect("/admin/change-password");
  if (allowed && !allowed.includes(staff.role)) redirect(staff.role === "cashier" ? "/admin/pos" : "/admin");
  return staff;
}
