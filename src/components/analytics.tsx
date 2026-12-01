'use client';

import Script from 'next/script';

// Privacy-friendly analytics (Plausible/Umami style). Drop-in: set
// NEXT_PUBLIC_ANALYTICS_SRC to the script URL (and optionally
// NEXT_PUBLIC_ANALYTICS_DOMAIN) in the deployment environment —
// no code changes needed. Nothing loads when unset.
const SRC = process.env.NEXT_PUBLIC_ANALYTICS_SRC;
const DOMAIN = process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN;

export default function Analytics() {
  if (!SRC) return null;

  return (
    <Script src={SRC} strategy="lazyOnload" data-domain={DOMAIN} />
  );
}
