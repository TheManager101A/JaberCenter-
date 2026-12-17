import Image from "next/image";
import Link from "next/link";

/** A clothes hanger (as on the store's sign: Men's Fashion), used for empty image placeholders. */
export function Hanger({
  className = "",
  stroke = "currentColor",
  strokeWidth = 7,
}: {
  className?: string;
  stroke?: string;
  strokeWidth?: number;
}) {
  return (
    <svg viewBox="0 0 100 80" fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M50 30C50 10 68 10 68 24C68 32 56 30 50 38L9 62C3 66 6 72 13 72L87 72C94 72 97 66 91 62L50 38" />
    </svg>
  );
}

/** The crown from the Jaber Center logo, used as the brand motif. */
export function Crown({ className = "" }: { className?: string }) {
  return (
    <Image
      src="/brand/jc-crown-gold.png"
      alt=""
      aria-hidden="true"
      width={290}
      height={240}
      className={`object-contain ${className}`}
    />
  );
}

/** Horizontal lockup for the header: gold crown + JABER CENTER wordmark. */
export function Logo({ size = "md", href = "/" }: { size?: "md" | "sm"; rounded?: boolean; href?: string }) {
  const md = size === "md";
  return (
    <Link href={href} aria-label="Jaber Center — جابر سنتر" className="flex shrink-0 items-center gap-2.5 sm:gap-3.5">
      <Crown className={md ? "h-8 w-10 sm:h-10 sm:w-12" : "h-8 w-10"} />
      <span className="flex flex-col leading-none" dir="ltr">
        <span className={`font-latin tracking-[0.14em] text-gold ${md ? "text-lg sm:text-2xl" : "text-lg"}`}>JABER CENTER</span>
        <span className="mt-1 font-latin text-[8px] tracking-[0.42em] text-sand sm:text-[10px]">LUXURY MENSWEAR</span>
      </span>
    </Link>
  );
}

/** The full stacked logo (crown, wordmark, LUXURY MENSWEAR). */
export function LogoFull({ className = "" }: { className?: string }) {
  return (
    <Image src="/brand/jc-logo-gold.png" alt="Jaber Center — Luxury Menswear" width={641} height={626} className={`h-auto ${className}`} />
  );
}

export function SectionTitle({
  children,
  href,
  linkLabel,
  eyebrow,
}: {
  children: React.ReactNode;
  href?: string;
  linkLabel?: React.ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-2.5">
        {eyebrow && <span className="eyebrow" dir="ltr">{eyebrow}</span>}
        <h2 className="font-display text-3xl font-bold text-navy md:text-[2.6rem]">{children}</h2>
      </div>
      {href && (
        <Link href={href} className="font-medium text-brand-deep hover:text-navy">
          {linkLabel} <span className="rtl:hidden">→</span><span className="ltr:hidden">←</span>
        </Link>
      )}
    </div>
  );
}
