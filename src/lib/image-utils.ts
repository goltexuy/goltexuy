export const PLACEHOLDER_IMAGE_SRC = '/images/jersey-placeholder.svg';

export function isPlaceholderImage(src: string): boolean {
  return !src || !src.trim() || src.trim() === PLACEHOLDER_IMAGE_SRC;
}

const CONFIGURED_IMAGE_HOSTS = new Set([
  'picsum.photos',
  'lh3.googleusercontent.com',
]);

function isConfiguredImageHost(hostname: string): boolean {
  return (
    CONFIGURED_IMAGE_HOSTS.has(hostname) ||
    hostname.endsWith('.public.blob.vercel-storage.com') ||
    hostname.endsWith('.private.blob.vercel-storage.com')
  );
}

export function classifyImageSrc(src: string): {
  valid: boolean;
  unoptimized: boolean;
} {
  if (!src || !src.trim()) return { valid: false, unoptimized: false };
  const trimmed = src.trim();
  const pathWithoutQuery = trimmed.split('?')[0].toLowerCase();
  const isSvg = pathWithoutQuery.endsWith('.svg');

  if (trimmed.startsWith('/')) {
    return {
      valid: true,
      unoptimized:
        trimmed.startsWith('/api/images/') ||
        trimmed.startsWith('/api/blob/') ||
        isSvg,
    };
  }

  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return { valid: true, unoptimized: true };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { valid: false, unoptimized: false };
    }
    const isConfiguredHost = isConfiguredImageHost(parsed.hostname);
    return {
      valid: true,
      unoptimized: !isConfiguredHost || isSvg,
    };
  } catch {
    return { valid: false, unoptimized: false };
  }
}
