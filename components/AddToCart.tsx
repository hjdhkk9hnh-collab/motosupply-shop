'use client';
import { useState } from 'react';
import { useCart } from './CartProvider';

export default function AddToCart({ id, stock, label, soldOut, qtyLabel, addedLabel, withQty = false, compact = false }:
  { id: number; stock: number; label: string; soldOut: string; qtyLabel: string; addedLabel: string; withQty?: boolean; compact?: boolean }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [done, setDone] = useState(false);
  const max = Math.min(20, stock);
  const go = () => { add(id, qty); setDone(true); setTimeout(() => setDone(false), 1800); };
  if (stock <= 0) return <button className="btn btn-ghost w-full" disabled>{soldOut}</button>;
  return (
    <div className={withQty ? 'flex flex-wrap items-stretch gap-3' : ''}>
      {withQty && (
        <div className="flex h-[46px] items-center rounded border-2 border-ink bg-white" role="group" aria-label={qtyLabel}>
          <button type="button" className="h-full w-10 text-xl" aria-label="-" onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
          <input aria-label={qtyLabel} className="w-12 border-0 bg-transparent text-center font-mono" inputMode="numeric" value={qty}
            onChange={e => setQty(Math.max(1, Math.min(max, parseInt(e.target.value.replace(/\D/g, ''), 10) || 1)))} />
          <button type="button" className="h-full w-10 text-xl" aria-label="+" onClick={() => setQty(q => Math.min(max, q + 1))}>+</button>
        </div>
      )}
      <button type="button" onClick={go} className={`btn btn-red ${withQty ? 'flex-1' : 'w-full'} ${compact ? '!min-h-[40px] text-sm' : ''}`} aria-live="polite">
        {done ? `✓ ${addedLabel}` : label}
      </button>
    </div>
  );
}
