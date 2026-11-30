'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { CATEGORY_BENTO } from '@/lib/catalog';
import { NuevaJerseyImage } from './NuevaJerseyImage';

const EASE_CURVE = [0.22, 1, 0.36, 1] as const;

export function NuevaCategoryBento() {
  return (
    <section
      className="w-full bg-background py-12 scroll-mt-[116px] sm:scroll-mt-[152px]"
      id="categorias"
    >
      <div className="max-w-[1360px] mx-auto px-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-7">
          <h2 className="font-display text-[38px] sm:text-[46px] font-bold text-text-primary leading-none text-balance">
            Elegí tu categoría de juego
          </h2>
          <p className="text-[14px] text-text-secondary max-w-md text-pretty">
            Desde las glorias de Maracaná y Sudáfrica hasta las camisetas de Peñarol, Nacional y las ligas europeas.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2 gap-4">
          {CATEGORY_BENTO.map((cat, idx) => {
            const isHeroTile = idx === 0;
            return (
              <motion.div
                key={cat.id}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2, ease: EASE_CURVE }}
                className={`min-w-0 ${
                  isHeroTile ? 'sm:col-span-2 lg:col-span-2 lg:row-span-2' : ''
                }`}
              >
                <Link
                  href={`/catalogo?comp=${cat.filterCompetition}`}
                  className={`group relative rounded-2xl overflow-hidden bg-surface-container border border-border-subtle/50 flex flex-col justify-end p-5 shadow-md hover:border-primary-container/50 transition-colors ${
                    isHeroTile ? 'h-72 lg:h-full lg:min-h-[420px]' : 'h-56 lg:h-[202px]'
                  }`}
                >
                  <div className="absolute inset-0 overflow-hidden">
                    <NuevaJerseyImage
                      src={cat.image}
                      alt=""
                      fallbackTitle={cat.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-pitch-deep via-pitch-deep/75 to-transparent" />
                  <div className="relative z-10 flex flex-col">
                    <span
                      className={`text-[11px] font-semibold uppercase tracking-wider mb-1 ${
                        cat.goldKicker ? 'text-gold-edition' : 'text-primary-container'
                      }`}
                    >
                      {cat.kicker}
                    </span>
                    <h3
                      className={`font-display font-semibold text-text-primary leading-tight text-balance ${
                        isHeroTile ? 'text-[30px] sm:text-[34px]' : 'text-[22px]'
                      }`}
                    >
                      {cat.title}
                    </h3>
                    <span className="text-[13px] text-text-secondary mt-1 flex items-center gap-1 group-hover:text-primary-container transition-colors">
                      {cat.subtitle} <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
