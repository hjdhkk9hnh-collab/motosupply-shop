import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { POLICIES } from '@/lib/policies';
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return Object.keys(POLICIES).map(slug => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { slug } = await params; return { title: POLICIES[slug]?.title }; }
export default async function Policy({ params }: Props) {
  const { slug } = await params; const p = POLICIES[slug]; if (!p) notFound();
  return (
    <div className="wrap max-w-2xl py-10">
      <h1 className="mb-6 text-4xl">{p.title}</h1>
      <p className="mb-6 rounded border-2 border-race bg-race-soft p-3 text-sm font-bold">טיוטה: יש לעבור על הנוסח עם עורך דין לפני עליית האתר.</p>
      {p.body.map((x, i) => <p key={i} className="mb-4 leading-relaxed">{x}</p>)}
    </div>
  );
}
