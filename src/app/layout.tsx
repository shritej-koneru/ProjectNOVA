import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Inter, Inter_Tight } from 'next/font/google';
import Navbar from '@/components/navbar';
import Footer from '@/components/footer';
import WhatsAppFloat from '@/components/whatsapp-float';
import Analytics from '@/components/analytics';
import JsonLd from '@/components/json-ld';
import { businessJsonLd, SITE_URL } from '@/lib/seo';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const interTight = Inter_Tight({ subsets: ['latin'], variable: '--font-inter-tight', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Project NOVA — Laptop Transformation for Students',
    template: '%s | Project NOVA',
  },
  description:
    'Premium student-focused laptop transformation service. Windows debloat, Linux setup, developer environments, gaming tuning and productivity systems — one booking.',
  applicationName: 'Project NOVA',
  keywords: [
    'laptop optimization',
    'Windows debloat',
    'Linux installation',
    'dual boot setup',
    'developer environment setup',
    'gaming optimization',
    'student laptop setup',
  ],
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
  openGraph: {
    type: 'website',
    siteName: 'Project NOVA',
    title: 'Project NOVA — Laptop Transformation for Students',
    description:
      'Debloat, optimize, dual-boot and fully set up your laptop in one booking. Built for students, by students.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Project NOVA — Laptop Transformation for Students',
    description:
      'Debloat, optimize, dual-boot and fully set up your laptop in one booking. Built for students, by students.',
  },
};

export const viewport: Viewport = {
  themeColor: '#0a0f1e',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${interTight.variable} scroll-smooth antialiased`} suppressHydrationWarning>
      <body className="bg-background text-foreground min-h-screen antialiased" suppressHydrationWarning>
        <Navbar />
        <main className="pt-16">
          {children}
        </main>
        <Footer />
        <WhatsAppFloat />
        <Analytics />
        <JsonLd data={businessJsonLd()} />
      </body>
    </html>
  );
}
