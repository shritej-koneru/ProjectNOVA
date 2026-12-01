import { NextResponse } from 'next/server';
import { validateEnquiry } from '@/lib/contact-validation';

const FORM_EMAIL = 'projectnovaservices@gmail.com';
const FORM_SUBMIT_URL = 'https://formsubmit.co/ajax/' + FORM_EMAIL;

// ---------------------------------------------------------------------------
// Rate limiting: simple in-memory sliding window (per server instance).
// Fine for a small site on a single Node process; swap for Upstash/Redis if
// this ever scales beyond one instance.
// ---------------------------------------------------------------------------
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_PER_WINDOW = 5;

const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  // opportunistic cleanup so the map can't grow unbounded
  if (hits.size > 1000) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
    }
  }
  return false;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown';

  if (rateLimited(ip)) {
    return NextResponse.json(
      { success: false, error: 'Too many submissions. Please try again later or contact us on WhatsApp.' },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid request.' }, { status: 400 });
  }

  // Honeypot: real users never fill this hidden field. Fake success so bots learn nothing.
  const website = typeof body.website === 'string' ? body.website : '';
  if (website.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().length > 0) {
    return NextResponse.json({ success: true });
  }

  const result = validateEnquiry(body);
  if (!result.ok) {
    return NextResponse.json({ success: false, error: result.errors.join(' ') }, { status: 400 });
  }

  const f = result.fields;

  try {
    const formData = new URLSearchParams();
    formData.append('name', f.name);
    formData.append('phone', f.phone);
    formData.append('email', f.email);
    formData.append('_subject', 'New enquiry from ' + f.name + ' — ' + f.service);
    formData.append('College Year', f.collegeYear);
    formData.append('Branch', f.branch);
    formData.append('Category', f.category);
    formData.append('Service', f.service);
    formData.append('Description', f.description);
    formData.append('Preferred Time', f.preferredTime);

    const res = await fetch(FORM_SUBMIT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body: formData.toString(),
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) throw new Error('FormSubmit returned ' + res.status);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('FormSubmit error:', err);
    return NextResponse.json(
      {
        success: false,
        error: 'Could not send your message right now. Please try again, or reach us directly on WhatsApp.',
      },
      { status: 502 }
    );
  }
}
