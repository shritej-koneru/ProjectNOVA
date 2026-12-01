import type { Metadata } from 'next';
import ServicesCatalog from './services-catalog';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Services & Pricing',
  description:
    'Browse 50+ laptop services — Windows setup, debloating, performance tuning, Linux dual boot, developer environments, gaming configuration and more, with transparent student pricing.',
  path: '/services',
});

export default function ServicesPage() {
  return <ServicesCatalog />;
}
