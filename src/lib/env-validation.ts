/**
 * Validates required environment variables at startup.
 * Call this early in the application lifecycle (e.g., in a root layout or API route).
 */

const REQUIRED_ENV_VARS = [
  'DATABASE_URL',
  'AUTH_SECRET',
  'SORTEO_IP_SALT',
  'ENCRYPTION_KEY',
] as const;

const OPTIONAL_ENV_VARS = [
  'NEXTAUTH_URL',
  'APP_URL',
  'AUTH_GOOGLE_ID',
  'AUTH_GOOGLE_SECRET',
  'GEMINI_API_KEY',
  'GOLTEX_CAMISETAS_READ_WRITE_TOKEN',
  'BLOB_READ_WRITE_TOKEN',
  'NEXT_PUBLIC_SORTEO_CLOSE_AT',
] as const;

export interface EnvValidationResult {
  ok: boolean;
  missing: string[];
  warnings: string[];
}

let validated = false;

/**
 * Checks if we're in a build-time context (Next.js static generation)
 */
function isBuildTime(): boolean {
  return process.env.NEXT_PHASE === 'phase-production-build' ||
         process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL;
}

export function validateEnv(): EnvValidationResult {
  if (validated) {
    return { ok: true, missing: [], warnings: [] };
  }

  // Skip strict validation during build
  if (isBuildTime()) {
    validated = true;
    return { ok: true, missing: [], warnings: ['Build-time validation skipped'] };
  }

  const missing: string[] = [];
  const warnings: string[] = [];

  for (const varName of REQUIRED_ENV_VARS) {
    if (!process.env[varName]) {
      missing.push(varName);
    }
  }

  // Check ENCRYPTION_KEY format if present
  if (process.env.ENCRYPTION_KEY) {
    try {
      const key = Buffer.from(process.env.ENCRYPTION_KEY, 'base64');
      if (key.length !== 32) {
        warnings.push('ENCRYPTION_KEY must be 32 bytes (base64-encoded)');
      }
    } catch {
      warnings.push('ENCRYPTION_KEY is not valid base64');
    }
  }

  // Check SORTEO_IP_SALT strength
  if (process.env.SORTEO_IP_SALT && process.env.SORTEO_IP_SALT.length < 32) {
    warnings.push('SORTEO_IP_SALT should be at least 32 characters');
  }

  // Check AUTH_SECRET strength
  if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.length < 32) {
    warnings.push('AUTH_SECRET should be at least 32 characters');
  }

  validated = true;

  if (missing.length > 0) {
    const msg = `[env-validation] Missing required environment variables: ${missing.join(', ')}`;
    if (process.env.NODE_ENV === 'production') {
      throw new Error(msg);
    }
    console.error(msg);
  }

  if (warnings.length > 0) {
    for (const w of warnings) {
      console.warn(`[env-validation] ${w}`);
    }
  }

  return { ok: missing.length === 0, missing, warnings };
}

/**
 * Generates a secure random key for ENCRYPTION_KEY or SORTEO_IP_SALT.
 * Usage: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
 */
export function generateSecureKey(bytes = 32): string {
  const crypto = require('node:crypto');
  return crypto.randomBytes(bytes).toString('base64');
}