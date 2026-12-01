import type { Metadata } from 'next';
import AboutView from './about-view';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'About',
  description:
    'Project NOVA is a student-focused laptop transformation service — built for students, by students. Meet the mission behind the service.',
  path: '/about',
});

export default function AboutPage() {
  return <AboutView />;
}
