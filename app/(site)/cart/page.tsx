import type { Metadata } from 'next';
import { getT } from '@/lib/i18n';
import CartView from '@/components/CartView';
import { cartLabels } from '@/lib/labels';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'עגלה', robots: { index: false } };
export default async function CartPage() { const { t } = await getT(); return <CartView t={cartLabels(t)} />; }
