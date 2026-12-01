'use client';

import React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Flame, Shield, Trophy } from 'lucide-react';
import { CATEGORY_BENTO } from '@/lib/catalog';
import { JerseyImage } from '@/components/JerseyImage';
import { MOTION_DURATION, MOTION_EASE } from '@/lib/motion';

const CARD_ICONS = [Trophy, Shield, Flame] as const;

export function NuevaCategoryBento() {
  const shouldReduceMotion = useReducedMotion();
  const primaryCategories = CATEGORY_BENTO.slice(0, 3);
  const extraCategories = CATEGORY_BENTO.slice(3);

  return (
    <section
      className="w-full bg-background py-14 scroll-mt-[116px] sm:scroll-mt-[152px]"
      id="categorias"
    >
      <div className="max-w-[1360px] mx-auto px-5">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-8 lg:gap-10 items-center">
          {/* Columna editorial izquierda */}
          <div className="space-y-5">
            <h2 className="font-display text-[40px] sm:text-[48px] font-extrabold uppercase tracking-tight leading-[0.94] text-balance">
              <span className="block text-text-primary">No son solo</span>
              <span className="block text-text-primary">camisetas.</span>
              <span className="block text-primary-container italic mt-1">
                Es identidad.
              </span>
            </h2>

            <p className="text-[14px] sm:text-[15px] text-text-secondary leading-relaxed max-w-sm text-pretty">
              Desde las glorias de Maracaná y Sudáfrica hasta Peñarol, Nacional, selecciones y ligas de Europa.
            </p>

            <div className="pt-1 space-y-4">
              <Link
                href="/catalogo"
                className="min-h-10 inline-flex items-center gap-2 pb-1 border-b border-primary-container/60 text-text-primary hover:text-primary-container font-display text-[17px] font-bold uppercase tracking-wider transition-colors group"
              >
                <span>Ver colección completa</span>
                <ArrowRight
                  className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                  aria-hidden="true"
                />
              </Link>

              {extraCategories.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {extraCategories.map((extra) => (
                    <Link
                      key={extra.id}
                      href={`/catalogo?comp=${extra.filterCompetition}`}
                      className="min-h-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-container border border-border-subtle/60 text-[12px] font-semibold text-text-secondary hover:text-primary-container hover:border-primary-container/50 transition-colors"
                    >
                      <span>{extra.title}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 3 tarjetas verticales con zócalo celeste de alto contraste */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {primaryCategories.map((cat, idx) => {
              const Icon = CARD_ICONS[idx % CARD_ICONS.length];
              return (
                <motion.div
                  key={cat.id}
                  whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                  transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
                  className="min-w-0"
                >
                  <Link
                    href={`/catalogo?comp=${cat.filterCompetition}`}
                    className="group flex flex-col rounded-2xl overflow-hidden bg-surface-container border border-border-subtle/60 hover:border-primary-container/60 shadow-xl transition-colors h-full"
                  >
                    <div className="relative w-full aspect-[4/4.4] bg-surface-container-low overflow-hidden flex items-center justify-center p-4">
                      <JerseyImage
                        src={cat.image}
                        alt={cat.title}
                        fallbackTitle={cat.title}
                        className="w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                    </div>

                    {/* Zócalo sólido de alto contraste (#070E18 sobre #38B6FF -> AAA) */}
                    <div className="bg-primary-container text-pitch-deep px-4 py-3.5 flex items-center gap-3 mt-auto">
                      <span className="w-9 h-9 rounded-full bg-pitch-deep text-primary-container flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-[19px] font-extrabold uppercase leading-tight truncate text-pitch-deep">
                          {cat.title}
                        </h3>
                        <p className="text-[12px] font-semibold text-pitch-deep/85 truncate">
                          {cat.subtitle}
                        </p>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
