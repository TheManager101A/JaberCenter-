import type { Metadata } from "next";
import { LangSync } from "@/lib/i18n";
import { CartDrawer } from "@/components/store/cart";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://jaber-center.vercel.app"),
  title: "جابر سنتر | Jaber Center — Luxury Menswear",
  applicationName: "Jaber Center",
  openGraph: { siteName: "Jaber Center", type: "website", locale: "ar_PS", title: "جابر سنتر | Jaber Center — Luxury Menswear" },
  twitter: { card: "summary_large_image" },
  description:
    "جابر سنتر — ملابس رجالية فاخرة وماركة JC الخاصة منذ 1992. فروعنا في نابلس، اطلب أونلاين وادفع عند الاستلام.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen antialiased">
        <LangSync />
        {children}
        <CartDrawer />
      </body>
    </html>
  );
}
