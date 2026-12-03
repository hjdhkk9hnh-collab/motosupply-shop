'use client';
import { useRouter } from 'next/navigation';
export default function ClearGarage({ label }: { label: string }) {
  const r = useRouter();
  return <button className="btn btn-ghost" onClick={async () => { await fetch('/api/garage', { method: 'DELETE' }); r.refresh(); }}>{label}</button>;
}
