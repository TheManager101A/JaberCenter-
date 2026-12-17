"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { posLookup, posSale, type PosItem } from "@/app/admin/actions";
import { money } from "./bits";

type Line = PosItem & { qty: number };

export function Pos() {
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [results, setResults] = useState<PosItem[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [payment, setPayment] = useState<"cash" | "card">("cash");
  const [discount, setDiscount] = useState(0);
  const [received, setReceived] = useState("");
  const [receipt, setReceipt] = useState<{ number: number; total: number; lines: Line[]; discount: number; payment: string; at: string } | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => { input.current?.focus(); }, [receipt]);

  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
  const total = Math.max(0, subtotal - discount);
  const change = received ? Number(received) - total : null;

  function add(item: PosItem) {
    setMsg(null);
    setLines((prev) => {
      const found = prev.find((l) => l.variantId === item.variantId);
      if (found) {
        if (found.qty + 1 > item.stock) { setMsg({ ok: false, text: `المتوفر ${item.stock} فقط` }); return prev; }
        return prev.map((l) => (l.variantId === item.variantId ? { ...l, qty: l.qty + 1 } : l));
      }
      if (item.stock < 1) { setMsg({ ok: false, text: "نفد المخزون" }); return prev; }
      return [...prev, { ...item, qty: 1 }];
    });
    setResults([]);
    setQ("");
    input.current?.focus();
  }

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim()) return;
    start(async () => {
      const r = await posLookup(q);
      if (r.exact && r.items[0]) return add(r.items[0]);
      setResults(r.items);
      setMsg(r.items.length ? null : { ok: false, text: "ما لقيت صنف بهذا الباركود أو الاسم" });
    });
  }

  function checkout() {
    if (!lines.length) return;
    start(async () => {
      const r = await posSale(lines.map((l) => ({ variantId: l.variantId, qty: l.qty })), payment, discount);
      if (r.error || !r.number) return setMsg({ ok: false, text: r.error ?? "خطأ" });
      setReceipt({ number: r.number, total: r.total ?? total, lines, discount, payment, at: new Date().toLocaleString("en-GB", { timeZone: "Asia/Jerusalem" }) });
      setLines([]); setDiscount(0); setReceived(""); setMsg(null);
    });
  }

  if (receipt) {
    return (
      <div className="mx-auto flex max-w-md flex-col gap-4">
        <div id="receipt" className="rounded-[20px] bg-white p-6 text-[15px] shadow-sm print:shadow-none">
          <h2 className="text-center font-display text-3xl font-extrabold text-navy">JABER CENTER</h2>
          <p className="text-center text-muted">Luxury Menswear · 0569000019</p>
          <p className="mt-3 flex justify-between"><span>فاتورة #{receipt.number}</span><span dir="ltr">{receipt.at}</span></p>
          <table className="mt-3 w-full">
            <tbody>
              {receipt.lines.map((l) => (
                <tr key={l.variantId} className="border-t border-line">
                  <td className="py-1.5">{l.name}<br /><span className="text-sm text-muted">{[l.size, l.color].filter(Boolean).join(" ")} × {l.qty}</span></td>
                  <td className="py-1.5 text-end">{money(l.price * l.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {receipt.discount > 0 && <p className="mt-2 flex justify-between"><span>خصم</span><span>- {money(receipt.discount)}</span></p>}
          <p className="mt-2 flex justify-between border-t border-ink pt-2 text-lg font-bold"><span>الإجمالي</span><span>{money(receipt.total)}</span></p>
          <p className="mt-1 text-muted">الدفع: {receipt.payment === "cash" ? "نقدي" : "بطاقة"}</p>
        </div>
        <div className="flex gap-3 print:hidden">
          <button onClick={() => window.print()} className="btn btn-secondary flex-1">طباعة</button>
          <button onClick={() => setReceipt(null)} className="btn btn-primary flex-1">بيع جديد</button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <div className="flex flex-col gap-4">
        <form onSubmit={submitSearch} className="flex gap-3">
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoFocus
            autoComplete="off"
            inputMode="search"
            placeholder="امسح الباركود أو اكتب اسم المنتج"
            aria-label="باركود أو اسم المنتج"
            className="flex-1 rounded-2xl border-2 border-brand bg-white px-5 py-4 text-xl outline-none focus:border-orange"
          />
          <button disabled={pending} className="btn btn-dark rounded-2xl px-8 text-lg">بحث</button>
        </form>
        {msg && <p role="status" className={`font-bold ${msg.ok ? "text-green-700" : "text-red-700"}`}>{msg.text}</p>}
        {results.length > 0 && (
          <ul className="grid gap-2 rounded-[20px] bg-white p-3 shadow-sm sm:grid-cols-2">
            {results.map((r) => (
              <li key={r.variantId}>
                <button onClick={() => add(r)} className="flex w-full items-center justify-between rounded-xl border-2 border-line px-3 py-2.5 text-start hover:border-brand">
                  <span><strong>{r.name}</strong><br /><span className="text-sm text-muted">{[r.size, r.color].filter(Boolean).join(" · ")} · مخزون {r.stock}</span></span>
                  <span className="font-bold text-navy">{money(r.price)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="rounded-[20px] bg-white p-4 shadow-sm">
          {lines.length === 0 ? (
            <p className="py-10 text-center text-lg text-muted">امسح أول صنف لتبدأ الفاتورة</p>
          ) : (
            <ul>
              {lines.map((l) => (
                <li key={l.variantId} className="flex items-center gap-3 border-b border-line py-3">
                  <div className="flex-1"><strong>{l.name}</strong><br /><span className="text-sm text-muted">{[l.size, l.color].filter(Boolean).join(" · ")}</span></div>
                  <div className="flex items-center gap-2" dir="ltr">
                    <button aria-label="نقصان" onClick={() => setLines((p) => p.flatMap((x) => x.variantId === l.variantId ? (x.qty > 1 ? [{ ...x, qty: x.qty - 1 }] : []) : [x]))} className="h-9 w-9 rounded-full border border-line text-xl font-bold">−</button>
                    <span className="w-8 text-center text-lg font-bold">{l.qty}</span>
                    <button aria-label="زيادة" onClick={() => add(l)} className="h-9 w-9 rounded-full border border-line text-xl font-bold">+</button>
                  </div>
                  <span className="w-24 text-end font-bold text-navy">{money(l.price * l.qty)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <aside className="h-fit rounded-[20px] bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-display text-2xl font-extrabold text-navy">الدفع</h2>
        <div className="flex justify-between text-lg"><span>المجموع</span><strong>{money(subtotal)}</strong></div>
        <label className="mt-3 flex items-center justify-between gap-3 font-bold">خصم (₪)
          <input type="number" min="0" step="0.5" value={discount || ""} onChange={(e) => setDiscount(Math.min(subtotal, Math.max(0, Number(e.target.value))))} dir="ltr" className="w-28 rounded-lg border-2 border-line px-2 py-1.5 text-end" />
        </label>
        <div className="mt-3 flex justify-between border-t border-line pt-3 text-2xl font-extrabold text-navy"><span>الإجمالي</span><span>{money(total)}</span></div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {(["cash", "card"] as const).map((p) => (
            <button key={p} aria-pressed={payment === p} onClick={() => setPayment(p)} className={`rounded-full border-2 py-2.5 font-bold ${payment === p ? "border-navy bg-navy text-white" : "border-line"}`}>
              {p === "cash" ? "نقدي" : "بطاقة"}
            </button>
          ))}
        </div>
        {payment === "cash" && (
          <label className="mt-3 flex items-center justify-between gap-3 font-bold">المبلغ المستلم
            <input type="number" min="0" value={received} onChange={(e) => setReceived(e.target.value)} dir="ltr" className="w-28 rounded-lg border-2 border-line px-2 py-1.5 text-end" />
          </label>
        )}
        {payment === "cash" && change !== null && change >= 0 && <p className="mt-2 flex justify-between text-lg"><span>الباقي للزبون</span><strong className="text-navy">{money(change)}</strong></p>}
        <button disabled={!lines.length || pending} onClick={checkout} className="btn btn-primary btn-lg btn-block mt-5">
          {pending ? "..." : "إتمام البيع"}
        </button>
      </aside>
    </div>
  );
}
