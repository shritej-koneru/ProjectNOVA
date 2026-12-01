import type { Metadata } from 'next';
import ServiceDetail from './service-detail';
import JsonLd from '@/components/json-ld';
import { pageMetadata, serviceForSlug, serviceJsonLd, priceForSlug, slugify } from '@/lib/seo';
import { services } from '@/data/services';

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  // Same enumeration the sitemap uses, so every service page prerenders statically.
  const slugs = new Set<string>();
  for (const cat of Object.values(services)) {
    for (const svc of cat.services) slugs.add(slugify(svc.name));
  }
  return [...slugs].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = serviceForSlug(slug);
  if (!service) return { title: 'Service Not Found' };

  return pageMetadata({
    title: service.name,
    description: service.description.slice(0, 155),
    path: `/services/${slug}`,
  });
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const service = serviceForSlug(slug);

  if (!service) return <ServiceDetail slug={slug} />;

  return (
    <>
      <JsonLd
        data={serviceJsonLd(service.name, service.description, service.category, priceForSlug(slug))}
      />
      <ServiceDetail slug={slug} />
    </>
  );
}
