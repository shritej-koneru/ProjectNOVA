import { describe, it, expect } from 'vitest';
import { services } from '@/data/services';
import { menuItems } from '@/data/menu';
import { allServiceSlugs, serviceForSlug, priceForSlug } from '@/lib/seo';

describe('services data integrity', () => {
  it('has 8+ categories with services', () => {
    const cats = Object.values(services);
    expect(cats.length).toBeGreaterThanOrEqual(8);
    for (const cat of cats) expect(cat.services.length).toBeGreaterThan(0);
  });

  it('generates unique, resolvable slugs for every service', () => {
    const slugs = allServiceSlugs();
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(serviceForSlug(slug), `slug ${slug}`).not.toBeNull();
    }
  });

  it('every service has a non-empty icon key (no iconify URLs)', () => {
    for (const cat of Object.values(services)) {
      for (const svc of cat.services) {
        expect(svc.image).not.toMatch(/^https?:/);
        expect(svc.image.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('menu items reference icon keys, not hotlinked URLs', () => {
    for (const section of menuItems) {
      for (const item of section.items) {
        expect(item.image).not.toMatch(/^https?:/);
      }
    }
  });

  it('resolves a price for the flagship services', () => {
    expect(priceForSlug('windows-installation')).toMatch(/^₹/);
    expect(priceForSlug('dual-boot')).toMatch(/^₹/);
  });
});
