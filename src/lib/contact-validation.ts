// Pure validation + sanitization for contact-form submissions.
// Kept framework-free so it can be unit-tested directly.

export interface EnquiryFields {
  name: string;
  email: string;
  phone: string;
  collegeYear: string;
  branch: string;
  category: string;
  service: string;
  description: string;
  preferredTime: string;
}

export interface ValidationResult {
  ok: boolean;
  errors: string[];
  fields: EnquiryFields;
}

/** Coerce unknown input to a clean single-line string, capped at max chars. */
export function asString(v: unknown, max = 200): string {
  if (typeof v !== 'string') return '';
  // strip control characters, then collapse whitespace runs
  return v
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^\d]/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

/** Validate + sanitize a raw submission body. */
export function validateEnquiry(body: Record<string, unknown>): ValidationResult {
  const fields: EnquiryFields = {
    name: asString(body.name, 100),
    email: asString(body.email, 254),
    phone: asString(body.phone, 20),
    collegeYear: asString(body.collegeYear, 40),
    branch: asString(body.branch, 40),
    category: asString(body.category, 60),
    service: asString(body.service, 120),
    description: asString(body.description, 2000),
    preferredTime: asString(body.preferredTime, 120) || 'N/A',
  };

  const errors: string[] = [];
  if (fields.name.length < 2) errors.push('Please enter your name.');
  if (!isValidEmail(fields.email)) errors.push('Please enter a valid email address.');
  if (!isValidPhone(fields.phone)) errors.push('Please enter a valid phone number.');
  if (!fields.collegeYear) errors.push('Please select your college year.');
  if (!fields.branch) errors.push('Please select your branch.');
  if (!fields.service) errors.push('Please select a service.');
  if (fields.description.length < 10) errors.push('Please describe your requirement (at least 10 characters).');

  return { ok: errors.length === 0, errors, fields };
}
