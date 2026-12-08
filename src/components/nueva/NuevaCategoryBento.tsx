'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { CATEGORY_BENTO } from '@/lib/catalog';
import { JerseyImage } from '@/components/JerseyImage';

const QUICK_CHIPS = [
  { label: 'Retro', href: '/catalogo?coleccion=retro' },
  { label: 'Shorts y conjuntos', href: '/catalogo?tipo=short,conjunto' },
  { label: 'Básquetbol', href: '/catalogo?deporte=basquet' },
];

export function NuevaCategoryBento() {
  return (
    <section
      className="w-full bg-pitch-deep py-16 lg:py-20 border-b border-border-subtle scroll-mt-[112px] sm:scroll-mt-[144px]"
      id="categorias"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Editorial Manifesto */}
          <div className="lg:col-span-4 flex flex-col justify-between py-2 min-w-0">
            <div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-text-primary leading-[1.06] font-display text-balance">
                Selecciones, clubes
                <span className="block text-primary-container mt-1">
                  y ediciones retro
                </span>
              </h2>

              <p className="text-text-secondary text-sm sm:text-base mt-6 max-w-xs leading-relaxed text-pretty">
                Elegí entre camisetas actuales, clásicos de época y conjuntos listos para salir a la cancha
              </p>
            </div>

            <div className="pt-8 space-y-4">
              <Link
                href="/catalogo"
                className="group min-h-10 inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary-container transition-colors pb-2 border-b border-border-subtle hover:border-primary-container"
              >
                <span>Ver todo el catálogo</span>
                <ArrowRight
                  className="w-4 h-4 stroke-[1.5] transform hover-fine:group-hover:translate-x-1 transition-transform duration-150 ease-out motion-reduce:transition-none motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </Link>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {QUICK_CHIPS.map((chip) => (
                  <Link
                    key={chip.label}
                    href={chip.href}
                    className="min-h-10 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container border border-border-subtle text-xs font-medium text-text-secondary hover:text-primary-container hover:border-primary-container transition-colors"
                  >
                    <span>{chip.label}</span>
                    <ArrowUpRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Asymmetric Category Grid */}
          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {CATEGORY_BENTO.map((cat, idx) => (
              <Link
                key={cat.id}
                href={cat.href}
                style={{ '--stagger-idx': idx } as React.CSSProperties}
                className={`ds-stagger-item group relative rounded-xl overflow-hidden bg-pitch-card border border-border-subtle flex flex-col justify-between transition-colors duration-150 ease-out hover:border-primary-container/50 hover:bg-pitch-card-hover min-w-0 ${idx === 0 ? 'md:col-span-2' : ''}`}
              >
                {/* Card Image Container */}
                <div className="relative h-[300px] sm:h-[340px] w-full overflow-hidden bg-surface-container-low flex items-center justify-center p-6">
                  <JerseyImage
                    src={cat.image}
                    alt={cat.title}
                    fallbackTitle={cat.title}
                    className="w-full h-full object-contain"
                  />
                </div>

                {/* Card Bottom Bar */}
                <div className="bg-pitch-card border-t border-border-subtle p-4 flex items-center justify-between gap-3 transition-colors duration-150 group-hover:bg-pitch-card-hover">
                  <div className="min-w-0">
                    <h3 className="font-display font-medium text-lg leading-tight text-text-primary group-hover:text-primary-container transition-colors truncate">
                      {cat.title}
                    </h3>
                    <p className="text-[13px] text-text-secondary mt-1 leading-none truncate">
                      {cat.subtitle}
                    </p>
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 stroke-[1.5] text-text-muted group-hover:text-primary-container transition-colors shrink-0"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
