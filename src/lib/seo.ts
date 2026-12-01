import { services, serviceDetails } from '@/data/services';
import { menuItems } from '@/data/menu';

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://projectnova.example';
export const SITE_NAME = 'Project NOVA';

export function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

/** Every service detail route (same slugification the pages use). */
export function allServiceSlugs(): string[] {
  const slugs = new Set<string>();
  for (const cat of Object.values(services)) {
    for (const svc of cat.services) slugs.add(slugify(svc.name));
  }
  return [...slugs];
}

/**
 * Price for a service name: exact menu match first, then prefix fallback
 * (e.g. service "Dual Boot" ↔ menu "Dual Boot Setup", "Obsidian Sync" ↔
 * "Obsidian Sync Setup"). Returns '' when nothing matches.
 */
export function priceForServiceName(serviceName: string): string {
  for (const section of menuItems) {
    for (const item of section.items) {
      if (item.name === serviceName) return item.price;
    }
  }
  for (const section of menuItems) {
    for (const item of section.items) {
      if (item.name.startsWith(serviceName) || serviceName.startsWith(item.name)) {
        return item.price;
      }
    }
  }
  return '';
}

/** First pricing entry whose name slug-matches the service slug. */
export function priceForSlug(slug: string): string | null {
  for (const section of menuItems) {
    for (const item of section.items) {
      if (slugify(item.name) === slug) return item.price;
    }
  }
  // prefix fallback on slugs (dual-boot ↔ dual-boot-setup)
  for (const section of menuItems) {
    for (const item of section.items) {
      const itemSlug = slugify(item.name);
      if (itemSlug.startsWith(slug) || slug.startsWith(itemSlug)) return item.price;
    }
  }
  return null;
}

export function serviceForSlug(slug: string) {
  for (const [key, cat] of Object.entries(services)) {
    for (const svc of cat.services) {
      if (slugify(svc.name) === slug) {
        return { ...svc, category: cat.title, categoryKey: key };
      }
    }
  }
  return null;
}

interface PageMetaInput {
  title: string;
  description: string;
  path: string; // e.g. '/services' or '/services/windows-installation'
}

/** Standard metadata + OpenGraph/Twitter cards for any route. */
export function pageMetadata({ title, description, path }: PageMetaInput) {
  const url = new URL(path, SITE_URL).toString();
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url,
      siteName: SITE_NAME,
      type: 'website' as const,
    },
    twitter: {
      card: 'summary_large_image' as const,
      title: `${title} | ${SITE_NAME}`,
      description,
    },
  };
}

/** JSON-LD: a service offer. */
export function serviceJsonLd(name: string, description: string, category: string, price: string | null) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `${name} | ${SITE_NAME}`,
    serviceType: name,
    description,
    category,
    provider: businessJsonLd(),
    ...(price ? { offers: { '@type': 'Offer', price: price.replace(/[^0-9]/g, ''), priceCurrency: 'INR' } } : {}),
  };
}

/** JSON-LD: FAQ page. */
export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}

/** JSON-LD: the business providing the services. */
export function businessJsonLd() {
  return {
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    email: 'projectnovaservices@gmail.com',
    telephone: '+91-9704149889',
    description: 'Student-focused laptop transformation service: Windows debloat, Linux setup, developer environments, gaming configuration and productivity systems.',
  };
}

/** Serialize JSON-LD for embedding in a <script type="application/ld+json">. */
export function jsonLdScript(data: object) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
