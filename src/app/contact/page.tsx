import type { Metadata } from 'next';
import ContactView from './contact-view';
import JsonLd from '@/components/json-ld';
import { pageMetadata, faqJsonLd } from '@/lib/seo';
import { faqItems } from '@/data/faq';

export const metadata: Metadata = pageMetadata({
  title: 'Contact & Booking',
  description:
    'Book your laptop transformation: fill out the booking form or reach us on WhatsApp, Instagram or email. We respond within 24 hours.',
  path: '/contact',
});

export default function ContactPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(faqItems)} />
      <ContactView />
    </>
  );
}
