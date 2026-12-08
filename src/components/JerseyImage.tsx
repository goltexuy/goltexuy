'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Shield } from 'lucide-react';
import { classifyImageSrc } from '@/lib/image-utils';

interface JerseyImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  priority?: boolean;
  sizes?: string;
  compact?: boolean;
}

export function JerseyImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  priority = false,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
  compact = false,
}: JerseyImageProps) {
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
      fetchPriority={priority ? 'high' : undefined}
      unoptimized={unoptimized}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={`outline-1 -outline-offset-1 outline-white/10 ${className}`}
    />
  );
}
