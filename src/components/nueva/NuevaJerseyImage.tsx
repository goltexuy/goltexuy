'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Shield } from 'lucide-react';

interface NuevaJerseyImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  priority?: boolean;
  sizes?: string;
  compact?: boolean;
}

const CONFIGURED_IMAGE_HOSTS = new Set([
  'picsum.photos',
  'lh3.googleusercontent.com',
]);

function classifyImageSrc(src: string): {
  valid: boolean;
  unoptimized: boolean;
} {
  if (!src) return { valid: false, unoptimized: false };
  const pathWithoutQuery = src.split('?')[0].toLowerCase();
  const isSvg = pathWithoutQuery.endsWith('.svg');

  if (src.startsWith('/')) {
    return {
      valid: true,
      unoptimized: src.startsWith('/api/images/') || isSvg,
    };
  }

  if (src.startsWith('data:')) {
    return { valid: true, unoptimized: true };
  }

  try {
    const parsed = new URL(src);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { valid: false, unoptimized: false };
    }
    const isConfiguredHost = CONFIGURED_IMAGE_HOSTS.has(parsed.hostname);
    return {
      valid: true,
      unoptimized: !isConfiguredHost || isSvg,
    };
  } catch {
    return { valid: false, unoptimized: false };
  }
}

export function NuevaJerseyImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  priority = false,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
  compact = false,
}: NuevaJerseyImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const { valid, unoptimized } = classifyImageSrc(src);
  const failed = !valid || failedSrc === src;
  const isDecorative = alt === '';

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-pitch-card via-surface-container-low to-pitch-deep text-center ${
          compact ? 'p-1.5' : 'p-4'
        } outline-1 -outline-offset-1 outline-white/10 ${className}`}
        {...(isDecorative
          ? { 'aria-hidden': true }
          : { role: 'img', 'aria-label': alt })}
      >
        <div
          className={`rounded-full bg-primary-container/15 border border-primary-container/30 flex items-center justify-center ${
            compact ? 'w-6 h-6' : 'w-14 h-14 mb-2'
          }`}
        >
          <Shield
            className={`text-primary-container ${compact ? 'w-3.5 h-3.5' : 'w-7 h-7'}`}
            aria-hidden="true"
          />
        </div>
        {!compact && (
          <span className="font-display text-sm text-text-primary line-clamp-2 text-balance">
            {fallbackTitle || alt}
          </span>
        )}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={800}
      height={800}
      sizes={sizes}
      priority={priority}
      unoptimized={unoptimized}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={`outline-1 -outline-offset-1 outline-white/10 ${className}`}
    />
  );
}
