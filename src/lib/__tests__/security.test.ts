import { describe, expect, it, beforeAll } from 'vitest';
import { sanitizeCallbackUrl } from '@/lib/auth-validation';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { encryptField, decryptField, generateEncryptionKey, isEncrypted } from '@/lib/encryption';
import { suggestEmailTypo } from '@/lib/sorteo';
import { generateReferralCode } from '@/lib/sorteo';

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

describe('encryption', () => {
  let testKey: string;

  beforeAll(() => {
    testKey = generateEncryptionKey();
    process.env.ENCRYPTION_KEY = testKey;
  });

  it('encrypts and decrypts a string correctly', () => {
    const plaintext = '12345678-9'; // Example Uruguayan CI
    const encrypted = encryptField(plaintext);
    expect(encrypted).not.toBe(plaintext);
    expect(isEncrypted(encrypted)).toBe(true);
    const decrypted = decryptField(encrypted);
    expect(decrypted).toBe(plaintext);
  });

  it('returns null for empty/null input', () => {
    expect(encryptField('')).toBeNull();
    expect(encryptField(null)).toBeNull();
    expect(encryptField(undefined)).toBeNull();
    expect(decryptField('')).toBeNull();
    expect(decryptField(null)).toBeNull();
    expect(decryptField(undefined)).toBeNull();
  });

  it('returns original value for non-encrypted input (legacy support)', () => {
    const legacy = 'plaintext-value';
    expect(decryptField(legacy)).toBe(legacy);
  });

  it('produces different ciphertext for same plaintext (probabilistic encryption)', () => {
    const plaintext = 'test-value';
    const enc1 = encryptField(plaintext);
    const enc2 = encryptField(plaintext);
    expect(enc1).not.toBe(enc2); // Different IVs
    expect(decryptField(enc1!)).toBe(plaintext);
    expect(decryptField(enc2!)).toBe(plaintext);
  });

  it('throws on tampered ciphertext', () => {
    const encrypted = encryptField('secret');
    if (!encrypted) throw new Error('encryption failed');
    // Tamper with the ciphertext portion (after the prefix and IV)
    // Format: enc:v1:ivBase64:ciphertextBase64:tagBase64
    const parts = encrypted.split(':');
    if (parts.length !== 5) throw new Error('unexpected format');
    // Corrupt the ciphertext part
    parts[3] = parts[3].slice(0, -1) + (parts[3].slice(-1) === 'a' ? 'b' : 'a');
    const tampered = parts.join(':');
    expect(() => decryptField(tampered)).toThrow();
  });

  it('throws on wrong key', () => {
    const encrypted = encryptField('secret');
    if (!encrypted) throw new Error('encryption failed');
    // Change key
    process.env.ENCRYPTION_KEY = generateEncryptionKey();
    expect(() => decryptField(encrypted)).toThrow();
    // Restore key
    process.env.ENCRYPTION_KEY = testKey;
  });
});

describe('suggestEmailTypo (no domain enumeration)', () => {
  it('suggests correction for typo in common domain', () => {
    expect(suggestEmailTypo('user@gmal.com')).toBe('user@gmail.com');
    expect(suggestEmailTypo('user@hotmial.com')).toBe('user@hotmail.com');
    expect(suggestEmailTypo('user@outlok.com')).toBe('user@outlook.com');
  });

  it('returns null for exact known domains (no leak)', () => {
    expect(suggestEmailTypo('user@gmail.com')).toBeNull();
    expect(suggestEmailTypo('user@hotmail.com')).toBeNull();
    expect(suggestEmailTypo('user@adinet.com.uy')).toBeNull();
  });

  it('returns null for unknown domains not close to known ones', () => {
    expect(suggestEmailTypo('user@random-domain.xyz')).toBeNull();
    expect(suggestEmailTypo('user@company.com')).toBeNull();
  });

  it('does not suggest correction if distance > 2', () => {
    expect(suggestEmailTypo('user@gmaillll.com')).toBeNull();
  });
});

describe('generateReferralCode (CSPRNG)', () => {
  it('generates codes of correct length and charset', () => {
    const code = generateReferralCode(8);
    expect(code).toHaveLength(8);
    expect(code).toMatch(/^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$/);
  });

  it('generates different codes on each call', () => {
    const codes = new Set<string>();
    for (let i = 0; i < 100; i++) {
      codes.add(generateReferralCode(8));
    }
    // With 32^8 space, 100 codes should all be unique
    expect(codes.size).toBe(100);
  });

  it('supports custom length', () => {
    expect(generateReferralCode(12)).toHaveLength(12);
    expect(generateReferralCode(4)).toHaveLength(4);
  });
});
