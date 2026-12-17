import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

export const IMG_TYPES = /^image\/(jpeg|png|webp)$/;
export const MAX_IMG = 4 * 1024 * 1024;

/** Validates an uploaded image file; returns an Arabic error message or null. */
export function imageError(file: unknown): string | null {
  if (!(file instanceof File) || file.size === 0) return "اختر صورة";
  if (!IMG_TYPES.test(file.type)) return "الصيغ المسموحة: JPG أو PNG أو WEBP";
  if (file.size > MAX_IMG) return "حجم الصورة أكبر من 4MB";
  return null;
}

/** Stores the image in the public "products" bucket under <folder>/ and returns its public URL. */
export async function storeImage(db: SupabaseClient, file: File, folder: string): Promise<{ url?: string; error?: string }> {
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const path = `${folder}/${randomUUID()}.${ext}`;
  const up = await db.storage.from("jc-products").upload(path, file, { contentType: file.type });
  if (up.error) return { error: "ما قدرت أرفع الصورة، جرّب مرة ثانية" };
  return { url: db.storage.from("jc-products").getPublicUrl(path).data.publicUrl };
}

/** Files from a multi-file input, ignoring the empty entry browsers send when nothing was chosen. */
export function filesOf(fd: FormData, key: string): File[] {
  return fd.getAll(key).filter((f): f is File => f instanceof File && f.size > 0);
}
