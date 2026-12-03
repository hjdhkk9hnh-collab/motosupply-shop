'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

type Items = Record<number, number>;
type Ctx = { items: Items; count: number; ready: boolean; add: (id: number, n?: number) => void; set: (id: number, n: number) => void; remove: (id: number) => void; clear: () => void; lines: { id: number; qty: number }[] };
const C = createContext<Ctx | null>(null);
const KEY = 'ms_cart_v2';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Items>({});
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); if (v && typeof v === 'object') setItems(v); } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {} }, [items, ready]);
  const add = useCallback((id: number, n = 1) => setItems(s => ({ ...s, [id]: Math.min(20, (s[id] || 0) + n) })), []);
  const set = useCallback((id: number, n: number) => setItems(s => { const c = { ...s }; if (n <= 0) delete c[id]; else c[id] = Math.min(20, n); return c; }), []);
  const remove = useCallback((id: number) => setItems(s => { const c = { ...s }; delete c[id]; return c; }), []);
  const clear = useCallback(() => setItems({}), []);
  const value = useMemo<Ctx>(() => ({
    items, ready, add, set, remove, clear,
    count: Object.values(items).reduce((a, b) => a + b, 0),
    lines: Object.entries(items).map(([id, qty]) => ({ id: Number(id), qty }))
  }), [items, ready, add, set, remove, clear]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
export const useCart = () => { const c = useContext(C); if (!c) throw new Error('CartProvider missing'); return c; };
