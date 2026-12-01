import type { MetadataRoute } from 'next';
import { SITE_URL, allServiceSlugs } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ['', '/services', '/contact', '/about', '/terms', '/privacy'].map((path) => ({
    url: new URL(path, SITE_URL).toString(),
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: path === '' ? 1 : 0.8,
  }));

  const serviceRoutes = allServiceSlugs().map((slug) => ({
    url: new URL(`/services/${slug}`, SITE_URL).toString(),
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...serviceRoutes];
}
