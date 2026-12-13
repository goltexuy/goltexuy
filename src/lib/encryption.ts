import crypto from 'node:crypto';

/**
 * Field-level encryption for PII (docCi, phone, address) using AES-256-GCM.
 * Encryption key is derived from ENCRYPTION_KEY env var (32 bytes base64).
 * Each field is encrypted independently with a random IV.
 * Format: `enc:v1:${ivBase64}:${ciphertextBase64}:${authTagBase64}`
 */

const ENCRYPTION_VERSION = 'v1';
const ENCRYPTION_PREFIX = `enc:${ENCRYPTION_VERSION}:`;
const KEY_LENGTH = 32; // 256 bits
const IV_LENGTH = 12; // 96 bits for GCM
const TAG_LENGTH = 16; // 128 bits

function getEncryptionKey(): Buffer {
  const keyB64 = process.env.ENCRYPTION_KEY;
  if (!keyB64) {
    throw new Error('ENCRYPTION_KEY environment variable is required for field-level encryption');
  }
  const key = Buffer.from(keyB64, 'base64');
  if (key.length !== KEY_LENGTH) {
    throw new Error(`ENCRYPTION_KEY must be ${KEY_LENGTH} bytes (base64-encoded), got ${key.length}`);
  }
  return key;
}

/**
 * Encrypts a plaintext string.
 * Returns null if input is null/empty.
 * Throws if encryption fails or key not configured.
 */
export function encryptField(plaintext: string | null | undefined): string | null {
  if (!plaintext || plaintext.trim().length === 0) return null;

  try {
    const key = getEncryptionKey();
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);

    const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();

    const ivB64 = iv.toString('base64');
    const ctB64 = ciphertext.toString('base64');
    const tagB64 = authTag.toString('base64');

    return `${ENCRYPTION_PREFIX}${ivB64}:${ctB64}:${tagB64}`;
  } catch (err) {
    console.error('[encryption] Failed to encrypt field:', err);
    throw new Error('Encryption failed');
  }
}

/**
 * Decrypts a field encrypted with encryptField.
 * Returns null if input is null/empty or not an encrypted value.
 * Returns the original plaintext if decryption succeeds.
 * Throws if decryption fails (tampering, wrong key, corrupt data).
 */
export function decryptField(ciphertext: string | null | undefined): string | null {
  if (!ciphertext || ciphertext.trim().length === 0) return null;

  // If not encrypted (legacy plaintext), return as-is
  if (!ciphertext.startsWith(ENCRYPTION_PREFIX)) {
    return ciphertext;
  }

  try {
    const key = getEncryptionKey();
    const payload = ciphertext.slice(ENCRYPTION_PREFIX.length);
    const parts = payload.split(':');
    if (parts.length !== 3) {
      throw new Error('Invalid encrypted format');
    }

    const [ivB64, ctB64, tagB64] = parts;
    const iv = Buffer.from(ivB64, 'base64');
    const encrypted = Buffer.from(ctB64, 'base64');
    const authTag = Buffer.from(tagB64, 'base64');

    if (iv.length !== IV_LENGTH || authTag.length !== TAG_LENGTH) {
      throw new Error('Invalid IV or auth tag length');
    }

    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);

    const plaintext = Buffer.concat([decipher.update(encrypted), decipher.final()]);
    return plaintext.toString('utf8');
  } catch (err) {
    console.error('[encryption] Failed to decrypt field:', err);
    throw new Error('Decryption failed - data may be corrupted or key mismatch');
  }
}

/**
 * Checks if a value is encrypted (has the encryption prefix).
 */
export function isEncrypted(value: string | null | undefined): boolean {
  return typeof value === 'string' && value.startsWith(ENCRYPTION_PREFIX);
}

/**
 * Generates a new 32-byte encryption key (base64-encoded).
 * Run once to generate ENCRYPTION_KEY for .env
 */
export function generateEncryptionKey(): string {
  return crypto.randomBytes(KEY_LENGTH).toString('base64');
}