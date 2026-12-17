import Link from "next/link";
import { Suspense } from "react";
import { cashStatus } from "@/app/admin/modules";
import { Pos } from "@/components/admin/pos";
import { requireStaff } from "@/lib/auth";

async function Content() {
  await requireStaff(["owner", "cashier"]);
  const status = await cashStatus();
  if (!status) {
    return (
      <div className="rounded-[20px] bg-white p-8 shadow-sm">
        <p className="text-lg font-bold">لازم تفتح الصندوق قبل البيع.</p>
        <Link href="/admin/cash" className="btn btn-primary mt-4 inline-block">فتح الصندوق</Link>
      </div>
    );
  }
  return <Pos />;
}
export default function PosPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-4xl font-extrabold text-navy print:hidden">نقطة البيع</h1>
      <Suspense fallback={<p>...</p>}><Content /></Suspense>
    </div>
  );
}
