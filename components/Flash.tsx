export default function Flash({ sp }: { sp: { err?: string; ok?: string } }) {
  if (sp.err) return <p role="alert" className="rounded border-2 border-race bg-race-soft p-3 text-sm font-bold">{sp.err}</p>;
  if (sp.ok) return <p role="status" className="rounded border-2 border-ok bg-[#EAF4EE] p-3 text-sm font-bold">{sp.ok === '1' ? 'נשמר' : sp.ok}</p>;
  return null;
}
