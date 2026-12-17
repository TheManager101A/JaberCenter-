"use client";

import { useState } from "react";

const cell = "w-full rounded-lg border-2 border-line bg-white px-2.5 py-2 outline-none focus:border-brand";

/** Table of sizes: each row = size, quantity brought, barcode. Submits repeated v_* fields. */
export function VariantRows({ withColor = false, initial = ["S", "M", "L", "XL"] }: { withColor?: boolean; initial?: string[] }) {
  const [rows, setRows] = useState(() => initial.map((size, i) => ({ id: i, size })));
  const [next, setNext] = useState(initial.length);
  return (
    <div className="overflow-x-auto rounded-2xl border-2 border-line">
      <table className="w-full min-w-[480px]">
        <thead>
          <tr className="bg-mist text-start">
            <th className="p-2.5 text-start font-bold">المقاس</th>
            {withColor && <th className="p-2.5 text-start font-bold">اللون (اختياري)</th>}
            <th className="p-2.5 text-start font-bold">الكمية اللي جبتها</th>
            <th className="p-2.5 text-start font-bold">الباركود</th>
            <th className="w-10" />
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-line">
              <td className="p-2"><input name="v_size" defaultValue={r.size} dir="ltr" placeholder="M" className={cell} aria-label="المقاس" /></td>
              {withColor && <td className="p-2"><input name="v_color" className={cell} aria-label="اللون" /></td>}
              <td className="p-2"><input name="v_qty" type="number" min={0} step={1} defaultValue={0} dir="ltr" className={cell} aria-label="الكمية" /></td>
              <td className="p-2"><input name="v_barcode" dir="ltr" placeholder="امسح الباركود" className={cell} aria-label="الباركود" /></td>
              <td className="p-2 text-center">
                <button type="button" onClick={() => setRows(rows.filter((x) => x.id !== r.id))} aria-label="حذف السطر" className="h-8 w-8 rounded-full text-xl text-red-700 hover:bg-red-50">×</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="border-t border-line p-2">
        <button type="button" onClick={() => { setRows([...rows, { id: next, size: "" }]); setNext(next + 1); }} className="btn btn-secondary btn-sm">+ مقاس جديد</button>
      </div>
    </div>
  );
}
