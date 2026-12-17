import Link from "next/link";
import { MENU } from "@/lib/catalog";
import { LangSwitch, T } from "@/lib/i18n";
import { Logo, LogoFull } from "./brand";
import { CartButton } from "./cart";

const Facebook = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M14 8h3V4h-3a4 4 0 00-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z" />
  </svg>
);
const Instagram = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
  </svg>
);

const FB = "https://www.facebook.com/Jaber.Center.Palestine";
const IG = "https://www.instagram.com/jaber_center_ps";
const PHONE = "0569000019";

export const BRANCHES = [
  { name: "فرع بيت إيبا", en: "Beit Iba branch", addr: "الشارع الرئيسي، مقابل مدخل بيت إيبا — عمارة الحاج هاني جابر", addrEn: "Main road, opposite the Beit Iba entrance" },
  { name: "فرع سيتي مول", en: "City Mall branch", addr: "نابلس البلد — السيتي مول", addrEn: "Old City, Nablus — City Mall" },
  { name: "فرع عمر المختار", en: "Omar Al-Mukhtar branch", addr: "نابلس البلد — شارع عمر المختار", addrEn: "Old City, Nablus — Omar Al-Mukhtar St." },
];

const iconBtn =
  "flex h-10 w-10 items-center justify-center rounded-full text-ivory transition hover:text-gold-soft hover:bg-white/5 sm:h-11 sm:w-11";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-gold/25 bg-noir/95 backdrop-blur">
      <div className="bg-gold px-4 py-2 text-center text-[13px] font-medium text-noir md:px-8 xl:px-14">
        <T ar={`توصيل لكل الضفة · الدفع عند الاستلام · للطلب ${PHONE}`} en={`Delivery across the West Bank · Cash on delivery · Orders ${PHONE}`} />
      </div>
      <div className="mx-auto flex h-16 max-w-none items-center justify-between gap-2 px-3 sm:h-20 sm:gap-4 sm:px-4 md:px-8 xl:px-14">
        <Logo />
        <nav aria-label="القائمة الرئيسية" className="hidden items-center gap-5 text-[15px] font-medium text-ivory xl:flex">
          {MENU.map((m) => (
            <Link key={m.href} href={m.href} className={`whitespace-nowrap transition hover:text-gold-soft ${m.href === "/c/jc" ? "font-latin tracking-widest text-gold" : ""}`}>
              <T ar={m.label} en={m.en} />
            </Link>
          ))}
        </nav>
        <div className="flex items-center">
          <div className="me-1 hidden items-center text-white md:flex">
            <a href={FB} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className={iconBtn}><Facebook /></a>
            <a href={IG} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className={iconBtn}><Instagram /></a>
          </div>
          <div className="me-1 text-sm text-ivory sm:me-3"><LangSwitch /></div>
          <Link href="/search" aria-label="بحث" className={iconBtn}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          </Link>
          <Link href="/account" aria-label="حسابي" className={iconBtn}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></svg>
          </Link>
          <Link href="/wishlist" aria-label="المفضلة" className={`${iconBtn} hidden sm:flex`}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z" /></svg>
          </Link>
          <CartButton className={iconBtn} />
          <details className="group relative xl:hidden">
            <summary aria-label="القائمة" className={`${iconBtn} cursor-pointer list-none`}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            </summary>
            <nav className="absolute end-0 top-14 w-64 rounded-md border border-gold/30 bg-noir p-3 shadow-xl">
              {MENU.map((m) => (
                <Link key={m.href} href={m.href} className="block rounded px-4 py-3 font-medium text-ivory hover:bg-white/5 hover:text-gold-soft">
                  <T ar={m.label} en={m.en} />
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const col = "flex flex-col gap-3 text-[15px] text-sand";
  const title = "mb-1 text-[16px] font-bold text-ivory";
  const social = "flex h-11 w-11 items-center justify-center border border-gold/40 text-gold transition hover:bg-gold hover:text-noir";
  return (
    <footer className="mt-24 border-t border-gold/30 bg-noir text-ivory">
      <div className="mx-auto grid max-w-[1400px] gap-6 px-4 pt-16 md:grid-cols-3 md:px-8">
        {BRANCHES.map((b, i) => (
          <div key={b.name} className="flex flex-col gap-2 border border-gold/25 p-6">
            <span className="font-latin text-xs tracking-[0.3em] text-gold" dir="ltr">0{i + 1}</span>
            <span className="font-display text-xl font-semibold"><T ar={b.name} en={b.en} /></span>
            <span className="text-sm leading-7 text-sand"><T ar={b.addr} en={b.addrEn} /></span>
          </div>
        ))}
      </div>
      <div className="mx-auto flex max-w-[1400px] flex-wrap gap-10 px-4 pb-8 pt-14 md:px-8">
        <div className="flex min-w-[min(18rem,100%)] flex-[2] flex-col gap-4">
          <LogoFull className="w-32" />
          <p className="max-w-xs leading-7 text-sand"><T ar="وجهتك للأناقة والستايل العصري منذ 1992 — ملابس رجالية بجودة عالية وأسعار منافسة." en="Your destination for modern menswear since 1992 — high quality at fair prices." /></p>
          <div className="flex gap-2">
            <a href={FB} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className={social}><Facebook /></a>
            <a href={IG} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className={social}><Instagram /></a>
          </div>
        </div>
        <div className={`${col} min-w-[min(10rem,100%)] flex-1`}>
          <span className={title}><T ar="تسوّق" en="Shop" /></span>
          {MENU.slice(0, 4).concat(MENU.slice(6)).map((m) => (
            <Link key={m.href} href={m.href} className="hover:text-gold-soft"><T ar={m.label} en={m.en} /></Link>
          ))}
        </div>
        <div className={`${col} min-w-40 flex-1`}>
          <span className={title}><T ar="حسابي" en="My account" /></span>
          <Link href="/account" className="hover:text-gold-soft"><T ar="تسجيل الدخول" en="Sign in" /></Link>
          <Link href="/wishlist" className="hover:text-gold-soft"><T ar="المفضلة" en="Favorites" /></Link>
          <Link href="/track" className="hover:text-gold-soft"><T ar="تتبّع طلبيتك" en="Track your order" /></Link>
        </div>
        <div className={`${col} min-w-[min(11rem,100%)] flex-1`}>
          <span className={title}><T ar="تواصل معنا" en="Contact" /></span>
          <a href={`tel:${PHONE}`} dir="ltr" className="text-start text-gold-soft rtl:text-right">{PHONE}</a>
          <a href="mailto:jaber.center2023@gmail.com" className="hover:text-gold-soft">jaber.center2023@gmail.com</a>
          <Link href="/privacy-policy" className="hover:text-gold-soft"><T ar="سياسة الخصوصية" en="Privacy policy" /></Link>
          <Link href="/refund-returns" className="hover:text-gold-soft"><T ar="سياسة التبديل والإرجاع" en="Exchange & return policy" /></Link>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-2 border-t border-gold/15 px-4 py-5 text-sm text-sand md:px-8">
        <span dir="ltr">© 2026 Jaber Center · Since 1992</span>
        <span dir="ltr">Designed &amp; built by <a href="https://themanager101.com/ar#top" target="_blank" rel="noopener noreferrer" className="font-bold text-gold-soft underline decoration-gold/50 underline-offset-4 hover:decoration-gold">The Manager</a></span>
      </div>
    </footer>
  );
}

export function WhatsAppFab({ number }: { number?: string }) {
  return (
    <a
      href={`https://wa.me/${number}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="تواصل عبر واتساب"
      className="fixed bottom-6 start-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-lg transition hover:scale-105"
    >
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 20l1.3-4A8 8 0 118 18.7L4 20z" />
        <path d="M9 9c0 3 3 6 6 6l1.5-1.5-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2L9 9z" fill="#fff" stroke="none" />
      </svg>
    </a>
  );
}
