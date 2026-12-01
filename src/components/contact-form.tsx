'use client';

import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { services } from '@/data/services';

const categoryEntries = Object.entries(services);

const collegeYears = ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year', 'Other'];

const branches = ['CSE', 'IT', 'ECE', 'EEE', 'Mechanical', 'Civil', 'Other'];

function Input({ id, label, ...props }: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-muted-foreground mb-1.5">{label}</label>
      <input
        id={id}
        {...props}
        className="w-full px-4 py-3 bg-surface/50 border border-surface/30 rounded-lg text-foreground placeholder-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 transition-colors"
      />
    </div>
  );
}

function Select({ id, label, children, className, ...props }: { id: string; label: string; children: React.ReactNode } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-muted-foreground mb-1.5">{label}</label>
      <select
        id={id}
        {...props}
        className={`w-full px-4 py-3 rounded-lg text-foreground placeholder-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 transition-colors ${className || 'bg-surface/50 border border-surface/30'}`}
      >
        {children}
      </select>
    </div>
  );
}

export default function ContactForm() {
  const searchParams = useSearchParams();
  const preselectedService = searchParams.get('service') || '';
  const preselectedCategory = categoryEntries.find(([, cat]) =>
    cat.services.some(s => s.name === preselectedService)
  )?.[0] || '';
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(preselectedCategory);
  const [selectedService, setSelectedService] = useState(preselectedService);

  const currentServices = categoryEntries.find(([key]) => key === selectedCategory)?.[1]?.services || [];

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const form = e.currentTarget;
    const data = new FormData(form);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.get('name'),
          email: data.get('email'),
          phone: data.get('phone'),
          collegeYear: data.get('collegeYear'),
          branch: data.get('branch'),
          category: data.get('category'),
          service: data.get('service'),
          description: data.get('description'),
          preferredTime: data.get('preferredTime'),
          website: data.get('website'), // honeypot
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setSuccess(true);
      } else {
        setError(json.error || 'Something went wrong. Please try again.');
      }
    } catch {
      setError('Network error — check your connection and try again, or reach us on WhatsApp.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-12 bg-surface/30 backdrop-blur-sm border border-accent/30 rounded-xl p-8" role="status">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent/15 text-accent">
          <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <p className="text-accent text-xl font-semibold">Thank you! Your enquiry has been sent.</p>
        <p className="text-muted-foreground text-sm mt-2">We&apos;ll get back to you within 24 hours.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-surface/30 backdrop-blur-sm border border-surface/20 rounded-xl p-8">
      {/* Honeypot — hidden from humans, catches bots */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input id="contact-name" label="Name" name="name" type="text" required maxLength={100} />
        <Input id="contact-phone" label="Phone Number" name="phone" type="tel" required maxLength={20} />
        <Input id="contact-email" label="Email" name="email" type="email" required maxLength={254} />
        <Select id="contact-college-year" label="College Year" name="collegeYear" required>
          <option value="">Select year</option>
          {collegeYears.map((y) => <option key={y} value={y}>{y}</option>)}
        </Select>
        <Select id="contact-branch" label="Branch" name="branch" required>
          <option value="">Select branch</option>
          {branches.map((b) => <option key={b} value={b}>{b}</option>)}
        </Select>
        <Select id="contact-category" label="Category" name="category" required
          value={selectedCategory}
          onChange={e => { setSelectedCategory(e.target.value); setSelectedService(''); }}
        >
          <option value="">Select category</option>
          {categoryEntries.map(([key, cat]) => (
            <option key={key} value={key}>{cat.title}</option>
          ))}
        </Select>
        <Select id="contact-service" label="Service" name="service" required
          value={selectedService}
          onChange={e => setSelectedService(e.target.value)}
          disabled={!selectedCategory}
          className={`w-full px-4 py-3 rounded-lg text-foreground placeholder-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 transition-colors ${
            selectedCategory
              ? 'bg-surface/50 border border-surface/30'
              : 'bg-surface/20 border border-surface/10 text-muted-foreground/40 cursor-not-allowed'
          }`}
        >
          <option value="">{selectedCategory ? 'Select service' : 'Choose a category first'}</option>
          {currentServices.map((svc) => (
            <option key={svc.name} value={svc.name}>{svc.name}</option>
          ))}
        </Select>
      </div>
      <div>
        <label htmlFor="contact-description" className="block text-sm font-medium text-muted-foreground mb-1.5">Requirement Description</label>
        <textarea id="contact-description" name="description" rows={4} required maxLength={2000} className="w-full px-4 py-3 bg-surface/50 border border-surface/30 rounded-lg text-foreground placeholder-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 transition-colors resize-none" />
      </div>
      <Input id="contact-preferred-time" label="Preferred Time (optional)" name="preferredTime" type="text" maxLength={120} />

      {error && (
        <div role="alert" className="rounded-lg border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <button type="submit" disabled={loading} className="w-full py-3 bg-accent/20 hover:bg-accent/30 text-accent font-medium rounded-lg transition-colors border border-accent/30 disabled:opacity-50">
        {loading ? 'Sending…' : 'Send Enquiry'}
      </button>
      <p className="text-center text-xs text-muted-foreground">
        We respond within 24 hours. Prefer instant chat? <a href="https://wa.me/919704149889" target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-2 hover:text-accent/80">Message us on WhatsApp</a>.
      </p>
    </form>
  );
}
