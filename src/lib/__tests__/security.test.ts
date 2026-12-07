import { describe, expect, it } from 'vitest';
import { sanitizeCallbackUrl } from '@/lib/auth-validation';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

describe('sanitizeCallbackUrl', () => {
  it('allows relative same-origin paths and preserves query/hash', () => {
    expect(sanitizeCallbackUrl('/cuenta')).toBe('/cuenta');
    expect(sanitizeCallbackUrl('/catalogo?comp=retro#top')).toBe('/catalogo?comp=retro#top');
  });

  it('rejects protocol-relative, backslash, and external URLs', () => {
    expect(sanitizeCallbackUrl('//evil.com')).toBe('/cuenta');
    expect(sanitizeCallbackUrl('/\\evil.com')).toBe('/cuenta');
    expect(sanitizeCallbackUrl('https://evil.com/phish')).toBe('/cuenta');
    expect(sanitizeCallbackUrl('javascript:alert(1)')).toBe('/cuenta');
    expect(sanitizeCallbackUrl('')).toBe('/cuenta');
    expect(sanitizeCallbackUrl(null)).toBe('/cuenta');
  });
});

describe('getClientIp', () => {
  it('prefers platform-verified IP headers over x-forwarded-for', () => {
    const req = new Request('http://localhost/api/sorteo', {
      headers: {
        'x-forwarded-for': '1.2.3.4, 5.6.7.8',
        'x-vercel-forwarded-for': '9.9.9.9',
      },
    });
    expect(getClientIp(req)).toBe('9.9.9.9');
  });

  it('uses the rightmost x-forwarded-for IP rather than spoofable leftmost', () => {
    const req = new Request('http://localhost/api/orders', {
      headers: {
        'x-forwarded-for': '203.0.113.1, 198.51.100.42',
      },
    });
    expect(getClientIp(req)).toBe('198.51.100.42');
  });
});

describe('checkRateLimit', () => {
  it('enforces limit within window and tracks remaining count', () => {
    const key = `test-rl-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    const blocked = checkRateLimit(key, 2, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });
});
