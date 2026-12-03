const P: Record<string, React.ReactNode> = {
  engine: <><rect x="22" y="8" width="20" height="26" rx="3" /><path d="M22 16h20M22 22h20M32 34v14" /><circle cx="32" cy="53" r="6" className="acc" /></>,
  filters: <><rect x="19" y="16" width="26" height="38" rx="4" /><path d="M26 16v-6h12v6M19 26h26M19 34h26M19 42h26" /><path className="acc" d="M32 54v6" /></>,
  brakes: <><circle cx="32" cy="32" r="22" /><circle cx="32" cy="32" r="7" /><circle cx="32" cy="16" r="1.4" /><circle cx="48" cy="32" r="1.4" /><circle cx="32" cy="48" r="1.4" /><circle cx="16" cy="32" r="1.4" /><path className="acc" d="M49 9A28 28 0 0 1 59 25" /></>,
  body: <><path d="M6 42C8 25 24 13 46 16l12 5C56 35 42 47 20 47z" /><path d="M14 38C22 30 34 26 48 26" /><path className="acc" d="M46 16l12 5" /></>,
  kits: <><rect x="8" y="22" width="48" height="30" rx="3" /><path d="M24 22v-6h16v6M8 36h48" /><path className="acc" d="M28 36v6h8v-6" /></>,
  transmission: <><circle cx="32" cy="32" r="11" /><circle cx="32" cy="32" r="4" /><path d="M32 8v8M32 48v8M8 32h8M48 32h8M15 15l6 6M43 43l6 6M49 15l-6 6M21 43l-6 6" className="acc" /></>,
  electrical: <><path d="M36 6L16 36h14l-4 22 22-32H34z" /><path className="acc" d="M52 10l4-4M56 18h5" /></>,
  suspension: <><path d="M24 8h16M32 8v6l-11 6 22 6-22 6 22 6-22 6 11 6v6M24 56h16" /><path className="acc" d="M50 20v24" /></>,
  wheels: <><circle cx="32" cy="32" r="23" /><circle cx="32" cy="32" r="5" /><path d="M32 9v18M32 37v18M9 32h18M37 32h18M16 16l12 12M36 36l12 12M48 16L36 28M28 36L16 48" /><circle cx="32" cy="32" r="16" className="acc" /></>,
  cooling: <><rect x="12" y="16" width="40" height="32" rx="3" /><path d="M22 16v32M32 16v32M42 16v32M12 10h8M44 10h8M16 10v6M48 10v6" /><path className="acc" d="M12 52h40" /></>,
  exhaust: <><path d="M6 38h28c8 0 10-14 24-14M6 46h28c12 0 14-14 24-14" /><path className="acc" d="M58 24v8" /></>,
  accessories: <><circle cx="32" cy="24" r="12" /><path d="M32 36v20M24 56h16" /><path className="acc" d="M26 20a8 8 0 0 1 8-4" /></>
};
export function CatIcon({ slug, className = 'h-12 w-12' }: { slug: string; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={`${className} fill-none stroke-current [&_.acc]:stroke-race`} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {P[slug] ?? P.accessories}
    </svg>
  );
}
export const Arrow = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 16 16" className={`h-4 w-4 flex-none rtl:-scale-x-100 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 8h12M9 3l5 5-5 5" /></svg>
);
