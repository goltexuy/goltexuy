'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun } from '@phosphor-icons/react';
import { useTheme, type SiteTheme } from '@/context/ThemeContext';

export type DesignSystemTheme = SiteTheme;

export function useDesignSystemTheme() {
  return useTheme();
}

export function DesignSystemThemeShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { theme } = useTheme();

  return (
    <div
      data-ds-theme={theme}
      className="ds-theme-shell relative w-full bg-background text-on-surface transition-colors duration-200"
    >
      {children}
    </div>
  );
}

export function ThemeModeSwitch() {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label="Seleccionar esquema de color"
      className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface-container-low p-1"
    >
      <button
        type="button"
        aria-pressed={theme === 'dark'}
        onClick={() => setTheme('dark')}
        className={`relative inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em] transition-colors active:scale-[0.98] ${
          theme === 'dark'
            ? 'text-on-primary'
            : 'text-text-secondary hover:text-text-primary'
        }`}
      >
        {theme === 'dark' && (
          <motion.span
            layoutId="ds-theme-pill"
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            className="absolute inset-0 rounded-full bg-primary-container"
          />
        )}
        <Moon
          size={14}
          weight="regular"
          aria-hidden="true"
          className="relative z-10"
        />
        <span className="ds-trim-both relative z-10">Dark</span>
      </button>

      <button
        type="button"
        aria-pressed={theme === 'light'}
        onClick={() => setTheme('light')}
        className={`relative inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em] transition-colors active:scale-[0.98] ${
          theme === 'light'
            ? 'text-on-primary'
            : 'text-text-secondary hover:text-text-primary'
        }`}
      >
        {theme === 'light' && (
          <motion.span
            layoutId="ds-theme-pill"
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            className="absolute inset-0 rounded-full bg-primary-container"
          />
        )}
        <Sun
          size={14}
          weight="regular"
          aria-hidden="true"
          className="relative z-10"
        />
        <span className="ds-trim-both relative z-10">Light</span>
      </button>
    </div>
  );
}
