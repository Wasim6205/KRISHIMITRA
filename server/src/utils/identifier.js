/**
 * Normalizes a login identifier into either a 10-digit Indian mobile number
 * or a lowercase email address. Returns null if invalid.
 */
export function normalizeIdentifier(rawInput) {
  if (typeof rawInput !== 'string') return null;
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  // Email check
  if (trimmed.includes('@')) {
    const email = trimmed.toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email)) return null;
    return { identifier: email, identifierType: 'email' };
  }

  // Indian 10-digit mobile number normalization (supports +91, 91, leading 0, spaces, hyphens)
  const digits = trimmed.replace(/[\s\-()]/g, '');
  const stripped = digits
    .replace(/^\+91/, '')
    .replace(/^91(?=\d{10}$)/, '')
    .replace(/^0(?=\d{10}$)/, '');

  if (/^[6-9]\d{9}$/.test(stripped)) {
    return { identifier: stripped, identifierType: 'phone' };
  }

  return null;
}
