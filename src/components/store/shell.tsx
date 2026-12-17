import { Suspense } from "react";
import { T } from "@/lib/i18n";
import { getStoreSettings } from "@/lib/settings";
import { Footer, Header, WhatsAppFab } from "./chrome";

async function Whats() {
  const { whatsapp } = await getStoreSettings();
  return whatsapp ? <WhatsAppFab number={whatsapp} /> : null;
}

export function StoreShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
      <Suspense fallback={null}><Whats /></Suspense>
    </>
  );
}

export function PageTitle({ children, crumbs }: { children: React.ReactNode; crumbs?: { label: string; en?: string; href?: string }[] }) {
  return (
    <div className="border-b border-gold/20 bg-coal">
      <div className="mx-auto max-w-[1400px] px-4 py-12 md:px-8">
        {crumbs && (
          <nav aria-label="مسار التنقل" className="mb-3 flex flex-wrap gap-2 text-sm text-sand">
            {crumbs.map((c, i) => (
              <span key={i} className="flex gap-2">
                {c.href ? <a href={c.href} className="hover:text-gold-soft"><T ar={c.label} en={c.en} /></a> : <span><T ar={c.label} en={c.en} /></span>}
                {i < crumbs.length - 1 && <span>/</span>}
              </span>
            ))}
          </nav>
        )}
        <h1 className="font-display text-4xl font-bold text-ivory md:text-5xl">{children}</h1>
      </div>
    </div>
  );
}
