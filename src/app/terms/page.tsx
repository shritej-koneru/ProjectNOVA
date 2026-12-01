import type { Metadata } from 'next';
import TermsView from './terms-view';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Terms of Service',
  description:
    'Terms of service for Project NOVA laptop services: backups, warranty, refunds, support scope and service acceptance.',
  path: '/terms',
});

export default function TermsPage() {
  return <TermsView />;
}
