'use client';

import React from 'react';
import Link from 'next/link';
import { GoltexLogo } from '@/components/GoltexLogo';
import { useTheme } from '@/context/ThemeContext';

interface AuthCardProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  const { theme } = useTheme();

  return (
    <div className="min-h-[calc(100vh-80px)] pt-24 pb-16 px-4 flex items-center justify-center">
      <div className="w-full max-w-md bg-pitch-card border border-border-subtle rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex flex-col items-center text-center gap-3">
          <Link
            href="/"
            aria-label="Volver al inicio de Goltex.uy"
            className="inline-flex items-center gap-2.5 group rounded-full focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
          >
            <GoltexLogo
              variant="circular"
              surface={theme}
              sizes="48px"
              className="w-12 h-12 rounded-full ring-2 ring-primary-container/30 transition-transform hover-fine:group-hover:scale-105 motion-reduce:transition-none motion-reduce:transform-none"
            />
          </Link>
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-text-primary leading-none text-balance">
              {title}
            </h1>
            <p className="text-sm text-text-secondary mt-2">{subtitle}</p>
          </div>
        </div>

        {children}

        {footer && (
          <div className="pt-4 border-t border-border-subtle text-center text-sm text-text-secondary space-y-2">
            <div>{footer}</div>
            <p className="text-xs text-text-secondary">
              Al continuar aceptás nuestras{' '}
              <Link
                href="/condiciones"
                className="text-primary-container hover:underline rounded focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
              >
                Condiciones del Servicio
              </Link>{' '}
              y la{' '}
              <Link
                href="/privacidad"
                className="text-primary-container hover:underline rounded focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
              >
                Política de Privacidad
              </Link>
              .
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
