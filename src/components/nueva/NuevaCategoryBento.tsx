'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Sparkles, Diamond } from 'lucide-react';
import { CATEGORY_BENTO } from '@/lib/catalog';
import { JerseyImage } from '@/components/JerseyImage';

const CARD_ICONS = [Sparkles, ArrowUpRight, Diamond] as const;

const QUICK_CHIPS = [
  { label: 'Retro', href: '/catalogo?coleccion=retro' },
  { label: 'Shorts y conjuntos', href: '/catalogo?tipo=short,conjunto' },
  { label: 'Básquetbol', href: '/catalogo?deporte=basquet' },
];

export function NuevaCategoryBento() {
  return (
    <section
      className="w-full bg-pitch-deep py-16 lg:py-24 border-b border-border-subtle scroll-mt-[116px] sm:scroll-mt-[152px]"
      id="categorias"
    >
      <div className="max-w-[1440px] mx-auto px-5 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left Column: Editorial Manifesto */}
          <div className="lg:col-span-4 flex flex-col justify-between py-2 min-w-0">
            <div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-text-primary leading-[1.04] font-display text-balance">
                NO ES SOLO ROPA.
              </h2>
              <div className="mt-1">
                <span className="font-display font-bold uppercase text-primary-container text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-[1.04] block">
                  ES IDENTIDAD.
                </span>
                <svg
                  className="w-48 h-4 text-primary-container mt-1"
                  fill="currentColor"
                  viewBox="0 0 200 16"
                  aria-hidden="true"
                >
                  <path d="M0,12 C40,4 90,14 195,6 C160,16 80,12 0,12 Z" />
                </svg>
              </div>

              <p className="text-text-secondary text-sm sm:text-base mt-8 max-w-xs leading-relaxed text-pretty">
                De la cancha al tablero, de Maracaná al Palacio Peñarol. Elegí lo que cuenta tu historia.
              </p>
            </div>

            <div className="pt-8 space-y-4">
              <Link
                href="/catalogo"
                className="group min-h-10 inline-flex items-center gap-3 text-sm font-bold text-primary hover:text-primary-container transition-colors pb-2 border-b border-border-subtle hover:border-primary-container"
              >
                <span className="relative">
                  Ver todo el catálogo
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 w-full h-[1.5px] bg-primary-container origin-left scale-x-0 transition-transform duration-200 ease-out hover-fine:group-hover:scale-x-100 motion-reduce:transition-none motion-reduce:transform-none"
                  />
                </span>
                <ArrowRight
                  className="w-4 h-4 stroke-[2.5] transform hover-fine:group-hover:translate-x-2 transition-transform duration-200 ease-out motion-reduce:transition-none motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </Link>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {QUICK_CHIPS.map((chip) => (
                  <Link
                    key={chip.label}
                    href={chip.href}
                    className="min-h-11 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container border border-border-subtle text-xs font-semibold text-text-secondary hover:text-primary-container hover:border-primary-container transition-colors"
                  >
                    <span>{chip.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Asymmetric Category Grid */}
          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {CATEGORY_BENTO.map((cat, idx) => {
              const Icon = CARD_ICONS[idx % CARD_ICONS.length];
              return (
                <Link
                  key={cat.id}
                  href={cat.href}
                  style={{ '--stagger-idx': idx } as React.CSSProperties}
                  className={`ds-stagger-item group relative rounded-2xl overflow-hidden bg-pitch-card border border-border-subtle flex flex-col justify-between transition-[transform,background-color,border-color,color] duration-200 ease-out hover-fine:hover:-translate-y-1 hover:border-primary-container hover:bg-pitch-card-hover motion-reduce:transform-none min-w-0 ${idx === 0 ? 'md:col-span-2' : ''}`}
                >
                  {/* Card Image Container */}
                  <div className="relative h-[320px] sm:h-[360px] w-full overflow-hidden bg-pitch-deep flex items-center justify-center p-5">
                    <JerseyImage
                      src={cat.image}
                      alt={cat.title}
                      fallbackTitle={cat.title}
                      className="w-full h-full object-contain hover-fine:group-hover:scale-[1.03] transition-transform duration-250 ease-out motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-pitch-deep/80 via-transparent to-transparent pointer-events-none"
                    />
                  </div>

                  {/* Card Bottom Banner */}
                  <div className="bg-primary-container p-4 text-on-primary flex items-center gap-3.5 transition-colors duration-300 group-hover:bg-primary">
                    <div className="w-9 h-9 rounded-full bg-background flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-primary-container" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-base leading-none text-on-primary truncate">
                        {cat.title}
                      </h3>
                      <p className="text-[13px] font-medium text-on-primary/85 mt-1.5 leading-none truncate">
                        {cat.subtitle}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
