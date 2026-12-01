import { describe, it, expect } from 'vitest';
import { validateEnquiry, asString, isValidEmail, isValidPhone } from '@/lib/contact-validation';

const validBody = {
  name: 'Shritej',
  email: 'student@example.com',
  phone: '9704149889',
  collegeYear: '2nd Year',
  branch: 'CSE',
  category: 'windows',
  service: 'Windows Installation',
  description: 'My laptop is very slow and full of bloatware, please help.',
  preferredTime: 'Evening',
};

describe('validateEnquiry', () => {
  it('accepts a complete valid enquiry', () => {
    const r = validateEnquiry(validBody);
    expect(r.ok).toBe(true);
    expect(r.errors).toEqual([]);
  });

  it('rejects short names', () => {
    const r = validateEnquiry({ ...validBody, name: 'A' });
    expect(r.ok).toBe(false);
    expect(r.errors.join(' ')).toMatch(/name/i);
  });

  it('rejects invalid emails', () => {
    for (const bad of ['nope', 'a@b', 'a b@c.com', '@x.com', 'x@.com']) {
      expect(isValidEmail(bad), bad).toBe(false);
    }
    expect(isValidEmail('student@example.com')).toBe(true);
  });

  it('rejects phone numbers without 7-15 digits', () => {
    expect(isValidPhone('12345')).toBe(false);
    expect(isValidPhone('+91 97041 49889')).toBe(true);
    expect(isValidPhone('9704149889')).toBe(true);
  });

  it('requires service selection and a real description', () => {
    const noService = validateEnquiry({ ...validBody, service: '' });
    expect(noService.errors.join(' ')).toMatch(/service/i);

    const thin = validateEnquiry({ ...validBody, description: 'hi' });
    expect(thin.errors.join(' ')).toMatch(/describe/i);
  });

  it('strips control characters and trims/limits field lengths', () => {
    expect(asString('hello\u0000world\u001F!')).toBe('hello world !');
    expect(asString('x'.repeat(500), 100)).toHaveLength(100);
    expect(asString(42)).toBe('');
    expect(asString(undefined)).toBe('');
  });

  it('sanitizes multiline pastes into single-line fields', () => {
    const r = validateEnquiry({ ...validBody, name: 'Bad\r\nName\u0007' });
    expect(r.fields.name).toBe('Bad Name');
  });

  it('defaults missing preferredTime to N/A', () => {
    const r = validateEnquiry({ ...validBody, preferredTime: undefined });
    expect(r.fields.preferredTime).toBe('N/A');
  });
});
