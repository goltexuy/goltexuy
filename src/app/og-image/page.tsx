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
        className="relative overflow-hidden grid grid-cols-[minmax(0,1.28fr)_minmax(0,0.72fr)] gap-10 p-12 select-none"
        style={{
          width: '1200px',
          height: '630px',
          background:
            'radial-gradient(circle at 82% 24%, var(--color-celeste-glow) 0%, transparent 56%), linear-gradient(145deg, var(--color-pitch-deep) 0%, var(--color-background) 100%)',
          color: 'var(--color-text-primary)',
        }}
      >
        {/* Left Hero Column */}
        <div className="relative z-10 flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between gap-4">
            <GoltexLogo
              variant="horizontal"
              surface="dark"
              priority
              sizes="200px"
              className="h-12 w-auto"
            />
            <span
              className="font-sans text-xs font-semibold tracking-[0.22em] uppercase"
              style={{ color: 'var(--color-primary)' }}
            >
              Montevideo e Interior · 19 Departamentos
            </span>
          </div>

          <div className="my-auto py-2">
            <h1 className="font-space text-[64px] font-bold tracking-tight uppercase leading-[0.94] mb-5">
              <span className="block" style={{ color: 'var(--color-text-primary)' }}>
                LA PASIÓN
              </span>
              <span
                className="font-brush block text-[54px] tracking-normal -rotate-1 mt-1"
                style={{ color: 'var(--color-primary-container)' }}
              >
                SE LLEVA PUESTA
              </span>
            </h1>

            <p
              className="font-sans text-[19px] leading-relaxed max-w-xl mb-7"
              style={{ color: 'var(--color-on-surface)' }}
            >
              Camisetas de La Celeste, clubes uruguayos, ligas europeas y retros históricas.
              Confirmamos talle y stock por WhatsApp antes de coordinar el pago.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <span
                className="inline-flex items-center justify-center gap-2 font-sans font-extrabold text-xs tracking-wider px-6 py-3.5 rounded-md uppercase"
                style={{
                  backgroundColor: 'var(--color-primary-container)',
                  color: 'var(--color-on-primary)',
                  boxShadow: '0 0 22px var(--color-celeste-glow)',
                }}
              >
                EXPLORAR COLECCIÓN
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </span>

              <span
                className="inline-flex items-center gap-2.5 font-sans font-extrabold text-sm tracking-wide px-5 py-3 rounded-md"
                style={{
                  backgroundColor: 'var(--color-surface-container-low)',
                  border: '1px solid var(--color-border-subtle)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 32 32"
                  width="22"
                  height="22"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <circle cx="16" cy="16" r="16" fill="#25D366" />
                  <path
                    fill="#FFFFFF"
                    d="M23.5 19.3c-.4-.2-2.2-1.1-2.5-1.2-.3-.1-.6-.2-.8.2-.2.4-.9 1.2-1.1 1.4-.2.2-.4.3-.8.1-.4-.2-1.6-.6-3-1.9-1.1-1-1.9-2.2-2.1-2.6-.2-.4 0-.6.2-.8.2-.2.4-.4.5-.7.2-.2.2-.4.3-.6.1-.2 0-.5-.1-.7-.1-.2-.8-2-1.1-2.7-.3-.7-.6-.6-.8-.6h-.7c-.2 0-.6.1-.9.4-.3.4-1.2 1.2-1.2 2.9 0 1.7 1.2 3.4 1.4 3.6.2.2 2.4 3.7 5.8 5.1.8.4 1.4.6 1.9.7.8.3 1.5.2 2.1.1.6-.1 2.2-.9 2.5-1.7.3-.9.3-1.6.2-1.7-.1-.2-.4-.3-.8-.5Z"
                  />
                </svg>
                <span>092 864 559</span>
              </span>
            </div>
          </div>

          <div
            className="pt-4 flex items-center justify-between text-sm font-sans"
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
            <span>WhatsApp directo: 092 864 559</span>
          </div>
        </div>

        {/* Right Product Stage */}
        <div className="relative z-10 flex items-center justify-end min-w-0">
          <div
            className="relative w-full h-full max-h-[534px] rounded-2xl overflow-hidden"
            style={{
              backgroundColor: 'var(--color-pitch-card)',
              border: '1px solid var(--color-border-subtle)',
              boxShadow: '0 24px 56px rgba(0, 0, 0, 0.55)',
            }}
          >
            <Image
              src="/images/og-stage-jerseys.webp"
              alt="Camisetas de La Celeste, clubes y retros en Goltex.uy"
              fill
              priority
              unoptimized
              sizes="420px"
              className="object-cover object-center"
            />
          </div>
        </div>
      </div>
    </>
  );
}
