import React from 'react';
import Image from 'next/image';

export type GoltexLogoVariant = 'horizontal' | 'circular';
export type GoltexLogoSurface = 'dark' | 'light' | 'mono';

const LOGO_PATHS: Record<GoltexLogoVariant, Record<GoltexLogoSurface, string>> = {
  horizontal: {
    dark: '/logos/02_Horizontal/horizontal_celeste_blanco.webp',
    light: '/logos/02_Horizontal/horizontal_original_celeste_negro.webp',
    mono: '/logos/02_Horizontal/horizontal_invertido_negro_blanco.webp',
  },
  circular: {
    dark: '/logos/01_Circular/circular_celeste_blanco.webp',
    light: '/logos/01_Circular/circular_original_celeste_negro.webp',
    mono: '/logos/01_Circular/circular_invertido_negro_blanco.webp',
  },
};

const LOGO_DIMENSIONS: Record<GoltexLogoVariant, { width: number; height: number }> = {
  horizontal: { width: 2512, height: 816 },
  circular: { width: 1600, height: 1600 },
};

interface GoltexLogoProps {
  variant?: GoltexLogoVariant;
  surface?: GoltexLogoSurface;
  alt?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

export function GoltexLogo({
  variant = 'horizontal',
  surface = 'dark',
  alt = 'Goltex.uy',
  className = '',
  priority = false,
  sizes,
}: GoltexLogoProps) {
  const src = LOGO_PATHS[variant][surface];
  const { width, height } = LOGO_DIMENSIONS[variant];
  const defaultSizes = variant === 'horizontal' ? '200px' : '48px';

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      sizes={sizes ?? defaultSizes}
      className={
        variant === 'circular'
          ? `rounded-full object-contain shrink-0 ${className}`
          : `object-contain shrink-0 ${className}`
      }
    />
  );
}
