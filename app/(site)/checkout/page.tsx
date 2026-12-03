import type { Metadata } from 'next';
import { getT } from '@/lib/i18n';
import CheckoutForm from '@/components/CheckoutForm';
import { cartLabels } from '@/lib/labels';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'תשלום', robots: { index: false } };
export default async function Checkout() {
  const { t } = await getT();
  const keys = { orderTitle: 'o.title', name: 'o.name', phone: 'o.phone', email: 'o.email', delivery: 'o.delivery', courier: 'o.courier', pickup: 'o.pickup', city: 'o.city', street: 'o.street', notes: 'o.notes', payment: 'o.payment', cod: 'o.cod', card: 'o.card', place: 'o.place', required: 'o.required', badPhone: 'o.badPhone', summary: 'o.summary', guest: 'o.guest' };
  const extra = Object.fromEntries(Object.entries(keys).map(([k, v]) => [k, t(v)]));
  return <CheckoutForm t={{ ...cartLabels(t), ...extra }} />;
}
