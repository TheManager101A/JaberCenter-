"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { useT } from "@/lib/i18n";
import { getWishlistIds, toggleWishlist } from "@/app/wishlist/actions";

let shared: Promise<{ signedIn: boolean; ids: string[] }> | null = null;

export function WishlistButton({ productId, className }: { productId: string; className: string }) {
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const t = useT();
  useEffect(() => {
    shared ??= getWishlistIds();
    let live = true;
    shared.then((r) => live && setSaved(r.ids.includes(productId)));
    return () => { live = false; };
  }, [productId]);
  return (
    <button
      aria-label={saved ? t("إزالة من المفضلة", "Remove from favorites") : t("إضافة إلى المفضلة", "Add to favorites")}
      aria-pressed={saved}
      disabled={pending}
      className={className}
      onClick={() =>
        start(async () => {
          const r = await toggleWishlist(productId);
          if (!r.signedIn) return router.push("/account");
          setSaved(r.saved);
          shared = null;
        })
      }
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill={saved ? "#F0953A" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z" /></svg>
    </button>
  );
}
