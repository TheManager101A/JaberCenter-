"use client";

import { useActionState } from "react";
import type { FS } from "@/app/admin/modules";

export const inputCls = "w-full rounded-xl border-2 border-line bg-white px-3 py-2.5 outline-none focus:border-brand";

export function ActionForm({
  action, children, label = "حفظ", className = "flex flex-col gap-3",
}: { action: (p: FS, fd: FormData) => Promise<FS>; children: React.ReactNode; label?: string; className?: string }) {
  const [s, a, pending] = useActionState<FS, FormData>(action, {});
  return (
    <form action={a} className={className}>
      {children}
      {s.error && <p role="alert" className="rounded-xl bg-red-50 p-3 font-bold text-red-700">{s.error}</p>}
      {s.ok && <p role="status" className="rounded-xl bg-green-50 p-3 font-bold text-green-800">{s.ok}</p>}
      <button disabled={pending} className="btn btn-primary self-start">{pending ? "..." : label}</button>
    </form>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="flex flex-col gap-1.5 font-bold">{label}{children}</label>;
}
