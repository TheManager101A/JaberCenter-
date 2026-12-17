import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ChangePasswordForm } from "@/components/admin/forms";
import { getStaff } from "@/lib/auth";

export const metadata: Metadata = { title: "تغيير كلمة السر | Jaber Center", robots: { index: false } };

async function Guard() {
  const staff = await getStaff();
  if (!staff) redirect("/account");
  return (
    <div className="w-full max-w-md rounded-[28px] bg-white p-8 shadow-xl">
      <h1 className="mb-2 text-center font-display text-3xl font-extrabold text-navy">غيّر كلمة السر</h1>
      <p className="mb-6 text-center text-muted">أهلاً {staff.fullName}. كلمة السر الحالية مؤقتة، اختر كلمة جديدة قبل المتابعة.</p>
      <ChangePasswordForm />
    </div>
  );
}

export default function ChangePasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-mist p-4">
      <Suspense fallback={null}><Guard /></Suspense>
    </div>
  );
}
