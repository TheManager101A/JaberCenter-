"use client";

import { useState, useTransition } from "react";
import { createGoodsForPurchase, findVariants, receivePurchase, type VariantHit } from "@/app/admin/modules";
import { Card, money, td, th } from "./bits";
import { inputCls } from "./action-form";
import { VariantRows } from "./variant-rows";

type Line = VariantHit & { qty: number; unitCost: number };

export function PurchaseForm({ suppliers, categories, canCreate }: { suppliers: { id: string; name: string }[]; categories: { id: string; name_ar: string }[]; canCreate: boolean }) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<VariantHit[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [supplier, setSupplier] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const [adding, setAdding] = useState(false);
  const [newMsg, setNewMsg] = useState<string | null>(null);
  const total = lines.reduce((n, l) => n + l.qty * l.unitCost, 0);

  function search(e: React.FormEvent) {
    e.preventDefault();
    start(async () => setHits(await findVariants(q)));
  }
  function add(h: VariantHit) {
    setLines((p) => (p.some((l) => l.variantId === h.variantId) ? p : [...p, { ...h, qty: 1, unitCost: h.cost }]));
    setHits([]); setQ("");
  }
  function addNew(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    start(async () => {
      const r = await createGoodsForPurchase(fd);
      if (r.error) return setNewMsg(r.error);
      setLines((p) => [...p, ...(r.lines ?? []).map((l) => ({ ...l, unitCost: l.cost }))]);
      setMsg({ ok: true, text: r.ok ?? "" });
      setNewMsg(null); setAdding(false);
    });
  }
  function save() {
    if (lines.some((l) => !(l.qty > 0) || l.unitCost < 0 || Number.isNaN(l.unitCost))) return setMsg({ ok: false, text: "تأكد من الكميات والتكاليف" });
    start(async () => {
      const r = await receivePurchase(supplier || null, note, lines.map((l) => ({ variantId: l.variantId, qty: l.qty, cost: l.unitCost })));
      if (r.error) return setMsg({ ok: false, text: r.error });
      setMsg({ ok: true, text: `${r.ok} (فاتورة شراء #${r.number})` });
      setLines([]); setNote("");
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <div className="flex flex-col gap-6">
        <Card title="إضافة صنف">
          <form onSubmit={search} className="flex gap-3">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="اسم المنتج أو الباركود" className={inputCls} />
            <button className="btn btn-dark">بحث</button>
          </form>
          {hits.length > 0 && (
            <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
              {hits.map((h) => (
                <li key={h.variantId}><button type="button" onClick={() => add(h)} className="flex w-full justify-between p-3 text-start hover:bg-mist">
                  <span>{h.name} · {[h.size, h.color].filter(Boolean).join(" · ")}</span><span className="text-muted">مخزون {h.stock}</span></button></li>
              ))}
            </ul>
          )}
        </Card>
        {canCreate && (
          <Card title="بضاعة جديدة (مش موجودة بالنظام)">
            {!adding ? (
              <button type="button" onClick={() => setAdding(true)} className="btn btn-secondary">+ إضافة بضاعة جديدة للفاتورة</button>
            ) : (
              <form onSubmit={addNew} className="flex flex-col gap-4">
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="flex flex-col gap-1.5 font-bold md:col-span-2">اسم البضاعة (مثلاً: قميص قطن)<input name="name" required className={inputCls} /></label>
                  <label className="flex flex-col gap-1.5 font-bold">القسم<select name="category_id" className={inputCls}><option value="">بدون قسم</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name_ar}</option>)}</select></label>
                  <label className="flex flex-col gap-1.5 font-bold">تكلفة القطعة (₪)<input name="cost" type="number" min={0} step="0.01" required dir="ltr" className={inputCls} /></label>
                  <label className="flex flex-col gap-1.5 font-bold">سعر البيع للزبون (₪)<input name="price" type="number" min={0} step="0.01" required dir="ltr" className={inputCls} /></label>
                </div>
                <label className="flex flex-col gap-1.5 font-bold">صورة البضاعة (اختياري)<input name="image" type="file" accept="image/jpeg,image/png,image/webp" className={inputCls} /></label>
                <div className="flex flex-col gap-2"><span className="font-bold">المقاسات والكمية والباركود</span><VariantRows withColor /></div>
                {newMsg && <p role="alert" className="rounded-xl bg-red-50 p-3 font-bold text-red-700">{newMsg}</p>}
                <div className="flex gap-3">
                  <button disabled={pending} className="btn btn-primary">{pending ? "..." : "إضافة للفاتورة"}</button>
                  <button type="button" onClick={() => { setAdding(false); setNewMsg(null); }} className="btn btn-secondary">إلغاء</button>
                </div>
              </form>
            )}
          </Card>
        )}
        <Card title="الأصناف المستلمة" className="overflow-x-auto">
          <table className="w-full min-w-[520px]">
            <thead><tr><th className={th}>الصنف</th><th className={th}>الكمية</th><th className={th}>تكلفة الوحدة</th><th className={th}>المجموع</th><th className={th} /></tr></thead>
            <tbody>
              {lines.map((l) => (
                <tr key={l.variantId} className="border-t border-line">
                  <td className={td}>{l.name} · {[l.size, l.color].filter(Boolean).join(" · ")}</td>
                  <td className={td}><input type="number" min={1} value={l.qty} onChange={(e) => setLines((p) => p.map((x) => x.variantId === l.variantId ? { ...x, qty: Math.floor(Number(e.target.value)) } : x))} className="w-20 rounded-lg border-2 border-line px-2 py-1" dir="ltr" /></td>
                  <td className={td}><input type="number" min={0} step="0.01" value={l.unitCost} onChange={(e) => setLines((p) => p.map((x) => x.variantId === l.variantId ? { ...x, unitCost: Number(e.target.value) } : x))} className="w-24 rounded-lg border-2 border-line px-2 py-1" dir="ltr" /></td>
                  <td className={td}>{money(l.qty * l.unitCost)}</td>
                  <td className={td}><button onClick={() => setLines((p) => p.filter((x) => x.variantId !== l.variantId))} className="text-red-700" aria-label="حذف">✕</button></td>
                </tr>
              ))}
              {!lines.length && <tr><td colSpan={5} className="p-6 text-center text-muted">ابحث وأضف الأصناف</td></tr>}
            </tbody>
          </table>
        </Card>
      </div>
      <Card title="الفاتورة" className="h-fit">
        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5 font-bold">المورد
            <select value={supplier} onChange={(e) => setSupplier(e.target.value)} className={inputCls}><option value="">بدون مورد</option>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <label className="flex flex-col gap-1.5 font-bold">ملاحظة<input value={note} onChange={(e) => setNote(e.target.value)} className={inputCls} /></label>
          <p className="text-xl font-extrabold">الإجمالي: {money(total)}</p>
          {msg && <p role="status" className={`rounded-xl p-3 font-bold ${msg.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}>{msg.text}</p>}
          <button onClick={save} disabled={pending || !lines.length} className="btn btn-primary">استلام وتحديث المخزون</button>
        </div>
      </Card>
    </div>
  );
}
