'use client';

import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { siteConfig } from '@/data/site-config';

export default function WhatsAppFloat() {
  const [dismissed, setDismissed] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem('nova-wa-dismissed') === '1');
    } catch {
      // storage unavailable — keep it visible
    }
    setMounted(true);
  }, []);

  const dismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem('nova-wa-dismissed', '1');
    } catch {
      // ignore
    }
  };

  if (!siteConfig.whatsappFloat?.enabled || !mounted || dismissed) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[80] print:hidden">
      <a
        href={siteConfig.whatsappFloat.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={siteConfig.whatsappFloat.label}
        className="group flex items-center gap-0 overflow-hidden rounded-full bg-[#25D366] text-white shadow-lg shadow-black/30 transition-all hover:shadow-xl hover:shadow-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <span className="flex h-14 w-14 items-center justify-center">
          <MessageCircle className="h-7 w-7" aria-hidden="true" />
        </span>
        <span className="max-w-0 pr-0 text-sm font-semibold opacity-0 transition-all duration-300 group-hover:max-w-[180px] group-hover:pr-5 group-hover:opacity-100">
          Chat with us
        </span>
      </a>
      <button
        onClick={dismiss}
        aria-label="Hide WhatsApp button"
        className="absolute -left-2 -top-2 hidden h-6 w-6 items-center justify-center rounded-full border border-surface/40 bg-surface text-muted-foreground shadow-md hover:text-accent md:flex"
      >
        ✕
      </button>
    </div>
  );
}
