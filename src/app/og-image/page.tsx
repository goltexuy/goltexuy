'use client';

import React from 'react';
import Image from 'next/image';
import { GoltexLogo } from '@/components/GoltexLogo';

export default function OgImagePage() {
  return (
    <>
      <style jsx global>{`
        header,
        footer,
        .ds-scroll-progress,
        [data-nextjs-dialog-overlay],
        [data-nextjs-dialog],
        nextjs-portal,
        #__next-build-indicator {
          display: none !important;
        }
        main {
          padding-top: 0 !important;
        }
      `}</style>

      <div
        className="relative overflow-hidden grid grid-cols-[minmax(0,1.22fr)_minmax(0,0.78fr)] gap-10 p-14 select-none"
        style={{
          width: '1200px',
          height: '630px',
          background:
            'radial-gradient(circle at 82% 24%, var(--color-celeste-glow) 0%, transparent 56%), linear-gradient(145deg, var(--color-pitch-deep) 0%, var(--color-background) 100%)',
          color: 'var(--color-text-primary)',
        }}
      >
        {/* Left Editorial Column */}
        <div className="relative z-10 flex flex-col justify-between min-w-0">
          <div className="flex items-center">
            <GoltexLogo
              variant="horizontal"
              surface="dark"
              priority
              sizes="220px"
              className="h-14 w-auto"
            />
          </div>

          <div className="space-y-5 max-w-xl">
            <h1
              className="font-display text-[74px] font-bold uppercase leading-[0.94] tracking-tight"
              style={{
                color: 'var(--color-text-primary)',
                overflowWrap: 'break-word',
                minWidth: 0,
              }}
            >
              La Celeste, clubes y retros en Uruguay
            </h1>
            <p
              className="font-sans text-[22px] leading-snug"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              Stock verificado por WhatsApp y envíos a los 19 departamentos.
            </p>
          </div>

          <div
            className="pt-5 flex items-center justify-between text-base font-sans"
            style={{
              borderTop: '1px solid var(--color-border-subtle)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <span
              className="font-semibold"
              style={{ color: 'var(--color-primary-container)' }}
            >
              goltexuy.vercel.app
            </span>
            <span>Montevideo y todo el país</span>
          </div>
        </div>

        {/* Right Product Stage */}
        <div className="relative z-10 flex items-center justify-end min-w-0">
          <div
            className="relative w-full h-full max-h-[518px] rounded-2xl overflow-hidden"
            style={{
              backgroundColor: 'var(--color-pitch-card)',
              border: '1px solid var(--color-border-subtle)',
              boxShadow: '0 24px 56px rgba(0, 0, 0, 0.55)',
            }}
          >
            <Image
              src="/nuevas/uruguay-2026_post1_01.webp"
              alt="Camiseta oficial de Uruguay en Goltex.uy"
              fill
              priority
              sizes="420px"
              className="object-cover object-center"
            />
          </div>
        </div>
      </div>
    </>
  );
}
