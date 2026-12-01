import type { Metadata } from 'next';
import Breadcrumbs from '@/components/breadcrumbs';
import { privacySection } from '@/data/terms';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Privacy Policy',
  description: 'What Project NOVA collects when you book a service, how it is used, how long it is kept and how to have it deleted.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Privacy Policy' }]} />
        <h1 className="text-3xl md:text-4xl font-bold text-accent mb-8">Privacy Policy</h1>
        <div className="space-y-4 text-muted-foreground leading-relaxed break-words">
          {privacySection.content.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
