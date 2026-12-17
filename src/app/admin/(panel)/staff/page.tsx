import { Suspense } from "react";
import { StaffHub, type CustomerRow, type StaffRow } from "@/components/admin/staff-hub";
import { money } from "@/components/admin/bits";
import { ROLE_LABEL, requireStaff, type Role } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { fmtDateTime } from "@/lib/tz";

async function Content() {
  const me = await requireStaff(["owner"]);
  const db = await createServerSupabase();
  const [{ data: staff }, { data: custs }, { data: ords }] = await Promise.all([
    db.from("jc_staff").select("id, email, full_name, role, active, must_change_password, created_at").order("created_at"),
    db.from("jc_customers").select("id, full_name, phone, email, created_at").order("created_at", { ascending: false }).limit(1000),
    db.from("jc_orders").select("customer_id, total, created_at, status").not("customer_id", "is", null).limit(10000),
  ]);
  const agg = new Map<string, { n: number; sum: number; last: string }>();
  for (const o of ords ?? []) {
    if (o.status === "cancelled") continue;
    const a = agg.get(o.customer_id!) ?? { n: 0, sum: 0, last: "" };
    a.n++; a.sum += Number(o.total); if (o.created_at > a.last) a.last = o.created_at;
    agg.set(o.customer_id!, a);
  }
  const staffRows: StaffRow[] = (staff ?? []).map((s) => ({
    id: s.id, name: s.full_name, email: s.email, role: s.role, roleLabel: ROLE_LABEL[s.role as Role], active: s.active, temp: s.must_change_password, created: fmtDateTime(s.created_at),
  }));
  const custRows: CustomerRow[] = (custs ?? []).map((c) => {
    const a = agg.get(c.id);
    return { id: c.id, name: c.full_name, email: c.email, phone: c.phone, created: fmtDateTime(c.created_at), orders: a?.n ?? 0, spent: money(a?.sum ?? 0), last: a?.last ? fmtDateTime(a.last) : null };
  });
  return <StaffHub staff={staffRows} customers={custRows} meId={me.id} />;
}
export default function StaffPage() {
  return <div className="flex flex-col gap-6"><h1 className="font-display text-4xl font-extrabold text-navy">حسابات الدخول</h1><Suspense fallback={<p>...</p>}><Content /></Suspense></div>;
}
