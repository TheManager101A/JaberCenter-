"use client";

import { useEffect, useSyncExternalStore } from "react";

export type Lang = "ar" | "en";
const listeners = new Set<() => void>();

function read(): Lang {
  try {
    return localStorage.getItem("lang") === "en" ? "en" : "ar";
  } catch {
    return "ar";
  }
}

export const langStore = {
  subscribe(cb: () => void) {
    listeners.add(cb);
    return () => { listeners.delete(cb); };
  },
  getSnapshot: read,
  getServerSnapshot: (): Lang => "ar",
  set(l: Lang) {
    try { localStorage.setItem("lang", l); } catch { /* private mode */ }
    listeners.forEach((f) => f());
  },
};

export function useLang(): Lang {
  return useSyncExternalStore(langStore.subscribe, langStore.getSnapshot, langStore.getServerSnapshot);
}

/** Pick a string for the current language: const t = useT(); t("عربي", "English"). */
export function useT() {
  const l = useLang();
  return (ar: string, en?: string | null) => (l === "en" && en ? en : ar);
}

/** Inline text that follows the language; usable from server and client components. */
export function T({ ar, en }: { ar: string; en?: string | null }) {
  const l = useLang();
  return <>{l === "en" && en ? en : ar}</>;
}

/** Keeps <html lang/dir> in step with the chosen language. */
export function LangSync() {
  const l = useLang();
  useEffect(() => {
    document.documentElement.lang = l;
    document.documentElement.dir = l === "en" ? "ltr" : "rtl";
  }, [l]);
  return null;
}

export function LangSwitch() {
  const l = useLang();
  const on = "rounded-full bg-white px-3.5 py-0.5 text-navy";
  const off = "px-2 hover:underline";
  return (
    <div className="flex items-center gap-2 font-bold">
      <button type="button" aria-pressed={l === "ar"} onClick={() => langStore.set("ar")} className={l === "ar" ? on : off}>عربي</button>
      <button type="button" aria-pressed={l === "en"} onClick={() => langStore.set("en")} className={l === "en" ? on : off}>EN</button>
    </div>
  );
}
