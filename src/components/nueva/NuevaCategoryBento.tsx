'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Sparkles, Diamond } from 'lucide-react';
import { CATEGORY_BENTO } from '@/lib/catalog';
import { JerseyImage } from '@/components/JerseyImage';

const CARD_ICONS = [Sparkles, ArrowUpRight, Diamond] as const;

export function NuevaCategoryBento() {
  const primaryCategories = CATEGORY_BENTO.slice(0, 3);
  const extraCategories = CATEGORY_BENTO.slice(3);

  return (
    <section
      className="w-full bg-pitch-deep py-16 lg:py-24 border-b border-border-subtle scroll-mt-[84px]"
      id="categorias"
    >
      <div className="max-w-[1440px] mx-auto px-5 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left Column: Editorial Manifesto */}
          <div className="lg:col-span-4 flex flex-col justify-between py-2 min-w-0">
            <div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-text-primary leading-none font-space text-balance">
                NO SON SOLO CAMISETAS
              </h2>
              <div className="mt-1">
                <span className="font-brush text-primary-container text-3xl sm:text-4xl lg:text-5xl tracking-normal block transform -rotate-1 hover:rotate-0 transition-transform duration-300 cursor-default">
                  ES IDENTIDAD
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
                Desde las glorias de Maracaná y Sudáfrica hasta Peñarol, Nacional, selecciones y ligas de Europa. Estampado en vinilo oficial.
              </p>
            </div>

            <div className="pt-8 space-y-4">
              <Link
                href="/catalogo"
                className="group min-h-10 inline-flex items-center gap-3 text-xs sm:text-sm font-extrabold tracking-widest text-primary hover:text-primary-container transition-colors pb-2 border-b border-border-subtle hover:border-primary-container uppercase"
              >
                <span className="relative">
                  VER COLECCIÓN COMPLETA
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 w-0 h-[1.5px] bg-primary-container transition-[width] duration-300 group-hover:w-full"
                  />
                </span>
                <ArrowRight
                  className="w-4 h-4 stroke-[2.5] transform group-hover:translate-x-2 transition-transform duration-300"
                  aria-hidden="true"
                />
              </Link>

              {extraCategories.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {extraCategories.map((extra) => (
                    <Link
                      key={extra.id}
                      href={`/catalogo?comp=${extra.filterCompetition}`}
                      className="min-h-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container border border-border-subtle text-xs font-semibold text-text-secondary hover:text-primary-container hover:border-primary-container transition-colors"
                    >
                      <span>{extra.title}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: 3 Category Cards Grid */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {primaryCategories.map((cat, idx) => {
              const Icon = CARD_ICONS[idx % CARD_ICONS.length];
              return (
                <Link
                  key={cat.id}
                  href={`/catalogo?comp=${cat.filterCompetition}`}
                  className="group relative rounded-2xl overflow-hidden bg-pitch-card border border-border-subtle flex flex-col justify-between transition-transform transition-colors duration-300 hover:-translate-y-2 hover:border-primary-container hover:bg-pitch-card-hover hover:shadow-[0_15px_30px_rgba(56,182,255,0.2)] min-w-0"
                >
                  {/* Card Image Container */}
                  <div className="relative h-[320px] sm:h-[360px] w-full overflow-hidden bg-pitch-deep flex items-center justify-center p-5">
                    <JerseyImage
                      src={cat.image}
                      alt={cat.title}
                      fallbackTitle={cat.title}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 ease-out motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-pitch-deep/80 via-transparent to-transparent pointer-events-none"
                    />
                  </div>

                  {/* Card Bottom Banner */}
                  <div className="bg-primary-container p-4 text-on-primary flex items-center gap-3.5 transition-colors duration-300 group-hover:bg-primary">
                    <div className="w-9 h-9 rounded-full bg-background flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:rotate-45 group-hover:scale-110">
                      <Icon className="w-4 h-4 text-primary-container" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-extrabold text-sm tracking-wider uppercase leading-none text-on-primary truncate">
                        {cat.title}
                      </h3>
                      <p className="text-[11px] font-medium text-on-primary/85 mt-1 leading-none truncate">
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
