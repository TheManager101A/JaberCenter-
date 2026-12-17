"use client";

import { useT } from "@/lib/i18n";

export function SearchBox() {
  const t = useT();
  return (
    <form action="/search" className="mb-8 flex max-w-xl gap-3">
      <input name="q" placeholder={t("ابحث عن منتج", "Search for a product")} autoFocus className="w-full rounded-full border-2 border-line px-5 py-3 text-lg outline-none focus:border-brand" aria-label={t("بحث", "Search")} />
      <button className="btn btn-primary">{t("بحث", "Search")}</button>
    </form>
  );
}
