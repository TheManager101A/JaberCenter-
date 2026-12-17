"use client";

export type CartItem = {
  variantId: string;
  slug: string;
  name: string;
  nameEn?: string | null;
  size: string | null;
  color: string | null;
  price: number;
  image: string | null;
  qty: number;
};

type State = { items: CartItem[]; open: boolean };

const KEY = "jc-cart-v1";
const EMPTY: State = { items: [], open: false };
let state: State = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const items = JSON.parse(raw) as CartItem[];
      if (Array.isArray(items)) state = { items, open: false };
    }
  } catch {
    /* storage unavailable: keep an in-memory cart */
  }
}

function set(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next.items));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export const cartStore = {
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  getSnapshot(): State {
    load();
    return state;
  },
  getServerSnapshot(): State {
    return EMPTY;
  },
  add(item: Omit<CartItem, "qty">, qty = 1) {
    load();
    const found = state.items.find((i) => i.variantId === item.variantId);
    const items = found
      ? state.items.map((i) => (i.variantId === item.variantId ? { ...i, qty: Math.min(20, i.qty + qty) } : i))
      : [...state.items, { ...item, qty }];
    set({ items, open: true });
  },
  setQty(variantId: string, qty: number) {
    load();
    if (qty <= 0) return this.remove(variantId);
    set({ ...state, items: state.items.map((i) => (i.variantId === variantId ? { ...i, qty: Math.min(20, qty) } : i)) });
  },
  remove(variantId: string) {
    load();
    set({ ...state, items: state.items.filter((i) => i.variantId !== variantId) });
  },
  clear() {
    load();
    set({ items: [], open: false });
  },
  setOpen(open: boolean) {
    load();
    state = { ...state, open };
    listeners.forEach((l) => l());
  },
};

export function cartTotals(items: CartItem[]) {
  return {
    count: items.reduce((n, i) => n + i.qty, 0),
    subtotal: items.reduce((n, i) => n + i.qty * i.price, 0),
  };
}
