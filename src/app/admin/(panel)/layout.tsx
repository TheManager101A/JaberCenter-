import Link from "next/link";
import { NavLinks } from "@/components/admin/nav-links";
import { Suspense } from "react";
import { signOut } from "@/app/admin/actions";
import { Logo } from "@/components/store/brand";
import { ROLE_LABEL, requireStaff, type Role } from "@/lib/auth";

const NAV: { href: string; label: string; roles: Role[] }[] = [
  { href: "/admin", label: "لوحة التحكم", roles: ["owner", "accountant"] },
  { href: "/admin/orders", label: "الطلبات", roles: ["owner", "accountant"] },
  { href: "/admin/products", label: "المخزون", roles: ["accountant"] },
  { href: "/admin/invoices", label: "الفواتير", roles: ["owner", "accountant"] },
  { href: "/admin/pos", label: "نقطة البيع", roles: ["owner", "cashier"] },
  { href: "/admin/cash", label: "الصندوق", roles: ["owner", "cashier"] },
  { href: "/admin/purchases", label: "المشتريات", roles: ["owner", "accountant"] },
  { href: "/admin/suppliers", label: "الموردون", roles: ["owner", "accountant"] },
  { href: "/admin/stock-count", label: "الجرد", roles: ["owner", "accountant"] },
  { href: "/admin/employees", label: "الموظفون والدوام", roles: ["owner", "accountant"] },
  { href: "/admin/reports", label: "التقارير", roles: ["owner", "accountant"] },
  { href: "/admin/staff", label: "حسابات الدخول", roles: ["owner"] },
];

const STORE_NAV = [
  { href: "/admin/products", label: "المنتجات والأسعار" },
  { href: "/admin/categories", label: "الأقسام" },
  { href: "/admin/banners", label: "البانرات" },
  { href: "/admin/settings", label: "إعدادات المتجر" },
];

async function Shell({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  const home = staff.role === "cashier" ? "/admin/pos" : "/admin";
  return (
    <div className="flex min-h-screen flex-col bg-mist md:flex-row">
      <aside className="print:hidden flex flex-col gap-6 border-e border-gold/25 bg-noir p-5 text-ivory md:w-[260px] md:min-h-screen md:shrink-0">
        <Logo rounded href={home} />
        <NavLinks items={NAV.filter((n) => n.roles.includes(staff.role)).map(({ href, label }) => ({ href, label }))} />
        {staff.role === "owner" && (
          <div className="flex flex-col gap-1 border-t border-gold/25 pt-4">
            <p className="px-3.5 pb-1 text-sm font-extrabold tracking-wide text-white/90">إدارة المتجر</p>
            <NavLinks items={STORE_NAV} />
          </div>
        )}
        <div className="mt-auto flex flex-col gap-2 border-t border-gold/25 pt-4 text-sm">
          <span className="font-bold">{staff.fullName} · {ROLE_LABEL[staff.role]}</span>
          <span dir="ltr" className="text-start text-white">{staff.email}</span>
          <form action={signOut}><button className="btn btn-light btn-sm">خروج</button></form>
          <Link href="/" className="text-white underline">عرض المتجر</Link>
          <p dir="ltr" className="mt-2 border-t border-gold/25 pt-3 text-start text-xs text-white/90">Designed &amp; built by <a href="https://themanager101.com/ar#top" target="_blank" rel="noopener noreferrer" className="font-extrabold underline underline-offset-4">The Manager</a></p>
        </div>
      </aside>
      <div className="flex-1 p-4 md:p-8">{children}</div>
    </div>
  );
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<div className="min-h-screen bg-mist" />}><Shell>{children}</Shell></Suspense>;
}
