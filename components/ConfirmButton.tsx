'use client';
export default function ConfirmButton({ children, msg, className = 'text-sm font-bold text-race underline' }: { children: React.ReactNode; msg: string; className?: string }) {
  return <button className={className} onClick={e => { if (!confirm(msg)) e.preventDefault(); }}>{children}</button>;
}
