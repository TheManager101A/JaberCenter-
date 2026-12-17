export type VariantRow = { size: string; color: string | null; qty: number; barcode: string | null };

/** Reads the repeated v_size / v_color / v_qty / v_barcode inputs of the "sizes and quantities" table. */
export function parseVariantRows(fd: FormData): { rows: VariantRow[]; error?: string } {
  const sizes = fd.getAll("v_size").map((x) => String(x).trim());
  const colors = fd.getAll("v_color").map((x) => String(x).trim());
  const qtys = fd.getAll("v_qty").map((x) => String(x).trim());
  const codes = fd.getAll("v_barcode").map((x) => String(x).trim());
  const rows: VariantRow[] = [];
  const seenKey = new Set<string>(), seenCode = new Set<string>();
  for (let i = 0; i < sizes.length; i++) {
    if (!sizes[i] && !qtys[i] && !codes[i]) continue; // untouched row
    if (!sizes[i]) return { rows, error: "اكتب المقاس بكل سطر" };
    const qty = qtys[i] === "" ? 0 : Number(qtys[i]);
    if (!Number.isInteger(qty) || qty < 0) return { rows, error: `الكمية للمقاس ${sizes[i]} لازم تكون رقم صحيح` };
    const key = `${sizes[i].toLowerCase()}|${(colors[i] ?? "").toLowerCase()}`;
    if (seenKey.has(key)) return { rows, error: `المقاس ${sizes[i]} مكرر` };
    seenKey.add(key);
    const code = codes[i] || null;
    if (code) {
      if (seenCode.has(code)) return { rows, error: `الباركود ${code} مكرر` };
      seenCode.add(code);
    }
    rows.push({ size: sizes[i], color: colors[i] || null, qty, barcode: code });
  }
  if (!rows.length) return { rows, error: "أضف مقاس واحد على الأقل" };
  return { rows };
}
