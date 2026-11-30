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
}

export function NuevaJerseyImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  priority = false,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
}: NuevaJerseyImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0f1f33] via-[#081423] to-[#030f1d] text-center p-4 ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-14 h-14 rounded-full bg-primary-container/15 border border-primary-container/30 flex items-center justify-center mb-2">
          <Shield className="w-7 h-7 text-primary-container" />
        </div>
        <span className="font-display text-sm uppercase tracking-wider text-text-primary line-clamp-2">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  const isLocalApiOrSvg = src.startsWith('/api/images/') || src.endsWith('.svg');

  return (
    <Image
      src={src}
      alt={alt}
      width={800}
      height={800}
      sizes={sizes}
      priority={priority}
      unoptimized={isLocalApiOrSvg}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
