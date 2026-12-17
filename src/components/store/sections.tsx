import Image from "next/image";
import Link from "next/link";
import type { Banner } from "@/lib/settings";
import { CATEGORY_TILES } from "@/lib/catalog";
import { T } from "@/lib/i18n";
import { Hanger, LogoFull, SectionTitle } from "./brand";

/** Full-bleed dark hero. Uses the owner's hero banner when one is set, else the lit storefront sign. */
export function Hero({ banner }: { banner?: Banner }) {
  const img = banner?.image ?? "/brand/jc-storefront.jpg";
  return (
    <section className="relative isolate flex min-h-[560px] items-center overflow-hidden bg-noir md:min-h-[660px]">
      <Image src={img} alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-noir via-noir/70 to-noir/20 md:bg-gradient-to-l md:from-noir md:via-noir/80 md:to-noir/10 ltr:md:bg-gradient-to-r" />
      <div className="mx-auto w-full max-w-[1400px] px-5 py-16 md:px-10">
        <div className="flex max-w-xl animate-[jc-rise_.9s_ease-out_both] flex-col items-start gap-6 motion-reduce:animate-none">
          <span className="eyebrow" dir="ltr">Since 1992 · Nablus</span>
          <h1 className="font-display text-5xl font-bold leading-[1.2] text-ivory md:text-7xl">
            <T ar="أناقة الرجل" en="A man's elegance" /><br />
            <T ar="تبدأ من هنا" en="starts here" />
          </h1>
          <p className="max-w-md text-lg leading-8 text-[#cfc4ae] md:text-xl md:leading-9">
            {banner?.title ?? <T ar="تشكيلة رجالية مختارة بعناية وماركتنا الخاصة JC — جودة عالية، قصّات عصرية، وأسعار منافسة." en="A carefully chosen menswear edit and our own JC label — high quality, modern cuts, fair prices." />}
          </p>
          <div className="mt-2 flex flex-wrap gap-3.5">
            <Link href={banner?.href ?? "/shop"} className="btn btn-primary btn-lg"><T ar="تسوّق التشكيلة" en="Shop the collection" /></Link>
            <Link href="/c/jc" className="btn btn-light btn-lg"><T ar="اكتشف ماركة JC" en="Discover JC" /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}

const PERKS = [
  { title: "أزياء رجالية", en: "Men's fashion", text: "كاجوال، رسمي وشتوي", textEn: "Casual, formal & winter", d: "M12 4a2 2 0 011 3.7L21 13H3l8-5.3M3 13v2h18v-2" },
  { title: "جودة عالية", en: "High quality", text: "خامات مختارة قطعة قطعة", textEn: "Fabrics chosen piece by piece", d: "M12 3a9 9 0 100 18 9 9 0 000-18zM8 12l3 3 5-6" },
  { title: "أفضل الأسعار", en: "Best prices", text: "فخامة بسعر منافس", textEn: "Luxury at a fair price", d: "M20 12l-8 8-8-8V4h8l8 8zM8.5 7.2a1.3 1.3 0 100 2.6 1.3 1.3 0 000-2.6" },
  { title: "توصيل سريع", en: "Fast delivery", text: "الدفع عند الاستلام", textEn: "Cash on delivery", d: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 18a2 2 0 100 .01M17 18a2 2 0 100 .01" },
];

/** Four promises from the storefront sign, on a thin black band under the hero. */
export function Marquee() {
  return (
    <section className="border-b border-gold/20 bg-noir text-ivory">
      <div className="mx-auto grid max-w-[1400px] sm:grid-cols-2 lg:grid-cols-4">
        {PERKS.map((p) => (
          <div key={p.title} className="flex items-center gap-4 border-gold/15 px-6 py-7 lg:border-e lg:last:border-e-0">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#c49848" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={p.d} /></svg>
            <div>
              <div className="font-bold"><T ar={p.title} en={p.en} /></div>
              <div className="text-sm text-sand"><T ar={p.text} en={p.textEn} /></div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function CategoryTiles() {
  return (
    <section className="mx-auto max-w-[1400px] px-4 pt-20 md:px-8">
      <SectionTitle eyebrow="Collections"><T ar="تسوّق حسب القسم" en="Shop by category" /></SectionTitle>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        {CATEGORY_TILES.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="group relative flex aspect-[4/3] flex-col justify-end overflow-hidden bg-coal p-5 text-ivory transition md:aspect-[16/10] md:p-7"
          >
            <Hanger className="absolute end-6 top-6 h-10 w-12 text-gold/40 transition group-hover:text-gold" strokeWidth={3} />
            <span aria-hidden="true" className="absolute inset-0 border border-gold/0 transition group-hover:border-gold/60" />
            <span className={`font-display text-xl font-semibold md:text-3xl ${c.href === "/c/jc" ? "text-gold-soft" : ""}`}><T ar={c.label} en={c.en} /></span>
            <span className="mt-1 text-sm text-gold"><T ar={c.note} en={c.noteEn} /> <span className="rtl:hidden">→</span><span className="ltr:hidden">←</span></span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/** The JC private-label feature. Promo banners set by the owner show beside it as campaign images. */
export function PromoBanners({ banners = [] }: { banners?: Banner[] }) {
  const b = banners[0];
  return (
    <section className="mt-24 border-y border-gold/25 bg-coal text-ivory">
      <div className="mx-auto flex max-w-[1400px] flex-wrap">
        <div className="flex flex-[1_1_420px] flex-col justify-center gap-6 px-6 py-16 md:px-12 md:py-24">
          <LogoFull className="w-36" />
          <span className="eyebrow" dir="ltr">The JC Label</span>
          <h2 className="font-display text-4xl font-bold leading-snug md:text-5xl">
            <T ar="ماركتنا الخاصة." en="Our own label." /><br />
            <T ar="توقيعنا على كل قطعة." en="Our signature on every piece." />
          </h2>
          <p className="max-w-lg text-lg leading-8 text-[#cfc4ae]">
            <T ar="مجموعة JC مصمّمة لجابر سنتر وحده: قصّات مدروسة، خامات نختارها بأنفسنا، وتفاصيل لا تجدها في مكان آخر." en="JC is made for Jaber Center alone: considered cuts, fabrics we choose ourselves, and details you won't find elsewhere." />
          </p>
          <Link href={b?.href ?? "/c/jc"} className="btn btn-light self-start"><T ar="تسوّق مجموعة JC" en="Shop JC" /></Link>
        </div>
        <div className="relative min-h-[360px] flex-[1_1_420px] bg-noir">
          {b ? (
            <Image src={b.image} alt={b.title ?? ""} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
          ) : (
            <div className="flex h-full min-h-[360px] items-center justify-center">
              <span className="font-latin text-[9rem] leading-none text-gold/15 md:text-[13rem]" dir="ltr" aria-hidden="true">JC</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

const SERVICES = [
  { title: "توصيل لكل الضفة", en: "Delivery across the West Bank", text: "برسوم واضحة حسب منطقتك", textEn: "Clear fees by area" },
  { title: "الدفع عند الاستلام", en: "Cash on delivery", text: "ادفع لما توصلك الطلبية", textEn: "Pay when it arrives" },
  { title: "تبديل سهل", en: "Easy exchange", text: "سياسة واضحة ومكتوبة قبل ما تطلب", textEn: "A clear written policy" },
];

export function ValueStrip() {
  return (
    <section className="mx-auto mt-20 grid max-w-[1400px] gap-4 px-4 md:grid-cols-3 md:px-8">
      {SERVICES.map((p) => (
        <div key={p.title} className="flex flex-col gap-1 border border-line bg-white px-6 py-6">
          <span className="font-display text-lg font-semibold text-navy"><T ar={p.title} en={p.en} /></span>
          <span className="text-[15px] text-muted"><T ar={p.text} en={p.textEn} /></span>
        </div>
      ))}
    </section>
  );
}
