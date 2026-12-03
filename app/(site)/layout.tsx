import { CartProvider } from '@/components/CartProvider';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (<CartProvider><Header /><main id="main">{children}</main><Footer /></CartProvider>);
}
