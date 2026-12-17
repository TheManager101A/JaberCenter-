"use client";

import { useActionState, useState } from "react";
import { useT } from "@/lib/i18n";
import { customerSignIn, customerSignUp, trackOrder, type AccState, type TrackState } from "@/app/account/actions";

const field = "w-full rounded-xl border-2 border-line bg-white px-4 py-3 text-[17px] outline-none focus:border-brand";
const btn = "btn btn-primary btn-lg";

function Note({ s }: { s: AccState }) {
  if (s.error) return <p role="alert" className="rounded-xl bg-red-50 p-3 font-bold text-red-700">{s.error}</p>;
  if (s.ok) return <p role="status" className="rounded-xl bg-green-50 p-3 font-bold text-green-800">{s.ok}</p>;
  return null;
}

export function SignInForm() {
  const t = useT();
  const [s, a, p] = useActionState<AccState, FormData>(customerSignIn, {});
  return (
    <form action={a} className="flex flex-col gap-4">
      <h2 className="font-display text-2xl font-extrabold text-navy">{t("تسجيل الدخول", "Sign in")}</h2>
      <input name="email" type="email" required dir="ltr" placeholder={t("الإيميل", "Email")} autoComplete="username" className={`${field} text-end`} aria-label={t("الإيميل", "Email")} />
      <input name="password" type="password" required dir="ltr" placeholder={t("كلمة السر", "Password")} autoComplete="current-password" className={`${field} text-end`} aria-label={t("كلمة السر", "Password")} />
      <Note s={s} />
      <button disabled={p} className={btn}>{t("دخول", "Sign in")}</button>
    </form>
  );
}

export function SignUpForm() {
  const t = useT();
  const [s, a, p] = useActionState<AccState, FormData>(customerSignUp, {});
  return (
    <form action={a} className="flex flex-col gap-4">
      <h2 className="font-display text-2xl font-extrabold text-navy">{t("حساب جديد", "New account")}</h2>
      <input name="name" required placeholder={t("الاسم الكامل", "Full name")} autoComplete="name" className={field} aria-label={t("الاسم", "Name")} />
      <input name="phone" type="tel" required dir="ltr" placeholder={t("رقم الهاتف", "Phone number")} autoComplete="tel" className={`${field} text-end`} aria-label={t("الهاتف", "Phone")} />
      <input name="email" type="email" required dir="ltr" placeholder={t("الإيميل", "Email")} autoComplete="email" className={`${field} text-end`} aria-label={t("الإيميل", "Email")} />
      <input name="password" type="password" required minLength={8} dir="ltr" placeholder={t("كلمة السر (8 أحرف على الأقل)", "Password (at least 8 characters)")} autoComplete="new-password" className={`${field} text-end`} aria-label={t("كلمة السر", "Password")} />
      <Note s={s} />
      <button disabled={p} className={btn}>{t("إنشاء حساب", "Create account")}</button>
    </form>
  );
}

export function TrackForm() {
  const t = useT();
  const [s, a, p] = useActionState<TrackState, FormData>(trackOrder, {});
  return (
    <form action={a} className="mx-auto flex max-w-md flex-col gap-4">
      <input name="number" required inputMode="numeric" dir="ltr" placeholder={t("رقم الطلب", "Order number")} className={`${field} text-end`} aria-label={t("رقم الطلب", "Order number")} />
      <input name="phone" type="tel" required dir="ltr" placeholder={t("رقم الهاتف المستخدم بالطلب", "Phone number used for the order")} className={`${field} text-end`} aria-label={t("الهاتف", "Phone")} />
      {s.error && <p role="alert" className="rounded-xl bg-red-50 p-3 font-bold text-red-700">{s.error}</p>}
      {s.result && (
        <div role="status" className="rounded-sm bg-mist p-4 text-lg">
          <p>{t("الحالة", "Status")}: <strong className="text-navy">{s.result.status}</strong></p>
          <p>{t("الإجمالي", "Total")}: <strong>₪ {s.result.total}</strong></p>
          <p className="text-muted">{t("تاريخ الطلب", "Order date")}: <span dir="ltr">{s.result.at}</span></p>
        </div>
      )}
      <button disabled={p} className={btn}>{t("تتبّع", "Track")}</button>
    </form>
  );
}

export function AuthPanel() {
  const t = useT();
  const [mode, setMode] = useState<"in" | "up">("in");
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5">
      {mode === "in" ? <SignInForm /> : <SignUpForm />}
      <p className="text-center text-muted">
        {mode === "in" ? t("ما عندك حساب؟ ", "No account? ") : t("عندك حساب؟ ", "Have an account? ")}
        <button type="button" onClick={() => setMode(mode === "in" ? "up" : "in")} className="font-bold text-brand underline hover:text-brand-deep">
          {mode === "in" ? t("أنشئ حسابك", "Create one") : t("سجّل دخولك", "Sign in")}
        </button>
      </p>
    </div>
  );
}
