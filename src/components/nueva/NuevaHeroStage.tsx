'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Shield,
  Truck,
  Palette,
  BadgeCheck,
  RefreshCw,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Product, formatUYU } from '@/lib/catalog';
import { useStore } from '@/context/StoreContext';
import { NuevaJerseyImage } from './NuevaJerseyImage';

const EASE_CURVE = [0.22, 1, 0.36, 1] as const;

const FEATURED_TEAMS_RIBBON = [
  'Uruguay',
  'Peñarol',
  'Nacional',
  'Real Madrid',
  'Liverpool',
  'Inter Miami',
  'Barcelona',
  'Manchester United',
  'Arsenal',
  'Argentina',
  'Brasil',
  'Alemania',
  'Italia',
  'Portugal',
  'España',
  'Colombia',
  'Boca',
] as const;

interface NuevaHeroStageProps {
  showcaseProducts: Product[];
  totalCount?: number;
  immediateCount?: number;
}

export function NuevaHeroStage({
  showcaseProducts,
  totalCount,
  immediateCount,
}: NuevaHeroStageProps) {
  const { addToCart, recordRecentlyViewed } = useStore();
  const [heroIndex, setHeroIndex] = useState(0);

  const safeIndex =
    showcaseProducts.length > 0 ? heroIndex % showcaseProducts.length : 0;
  const activeHeroProduct = showcaseProducts[safeIndex];

  const handleHeroAddToCart = () => {
    if (!activeHeroProduct) return;
    recordRecentlyViewed(activeHeroProduct.id);
    addToCart({
      productId: activeHeroProduct.id,
      size: activeHeroProduct.defaultSize,
      unitBasePrice: activeHeroProduct.priceUYU,
      customization: activeHeroProduct.playerPreset
        ? {
            dorsalEnabled: true,
            playerName: activeHeroProduct.playerPreset.name,
            playerNumber: activeHeroProduct.playerPreset.number,
            copaPatch: false,
          }
        : undefined,
      openDrawer: true,
    });
  };

  return (
    <section className="relative w-full overflow-x-clip bg-pitch-deep">
      <div className="absolute inset-0 pointer-events-none opacity-50 bg-[radial-gradient(ellipse_at_top_right,_rgba(56,182,255,0.22)_0%,_rgba(7,14,24,0)_65%)]" />

      <div className="max-w-[1360px] mx-auto px-5 py-8 lg:py-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-8 lg:gap-10 items-center">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_CURVE }}
            className="flex flex-col items-start min-w-0"
          >
            <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-surface-container border border-border-subtle/60 text-primary-container text-[13px] font-medium mb-4 tabular-nums">
              {typeof immediateCount === 'number' && typeof totalCount === 'number'
                ? `${immediateCount} modelos con entrega inmediata, de ${totalCount} en catálogo`
                : 'Stock disponible en Montevideo y envíos a los 19 departamentos'}
            </span>

            <h1 className="font-display text-[46px] sm:text-[62px] lg:text-[70px] font-extrabold text-text-primary tracking-tight leading-[0.96] mb-4 text-balance">
              La pasión se lleva puesta.
            </h1>

            <p className="text-[16px] sm:text-[17px] leading-relaxed text-text-secondary max-w-xl mb-7 text-pretty">
              Camisetas de La Celeste, clubes de acá y de afuera, y retros que marcaron época. Confirmamos talle y stock por WhatsApp y enviamos a los 19 departamentos.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 w-full sm:w-auto mb-8">
              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                href="#destacados"
                className="w-full sm:w-auto min-h-12 inline-flex items-center justify-center gap-2 px-7 py-3 bg-primary-container text-pitch-deep font-display text-[20px] font-bold rounded-xl hover:bg-surface-tint transition-colors shadow-lg"
              >
                <span>Explorar colección</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </motion.a>
              <Link
                href="/catalogo"
                className="w-full sm:w-auto min-h-12 inline-flex items-center justify-center gap-2 px-6 py-3 bg-transparent border border-border-subtle text-text-primary font-display text-[18px] font-semibold rounded-xl hover:bg-pitch-card hover:border-primary-container/50 transition-colors"
              >
                <Shield className="w-4 h-4 text-primary-container" aria-hidden="true" />
                <span>Catálogo completo</span>
              </Link>
            </div>

            {/* Consolidated Trust Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full">
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-container-low border border-border-subtle/50">
                <Truck className="w-4 h-4 text-primary-container shrink-0" aria-hidden="true" />
                <span className="text-[12px] font-medium text-text-secondary leading-tight">
                  Montevideo e Interior (19 deptos)
                </span>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-container-low border border-border-subtle/50">
                <Palette className="w-4 h-4 text-primary-container shrink-0" aria-hidden="true" />
                <span className="text-[12px] font-medium text-text-secondary leading-tight">
                  Estampado oficial al instante
                </span>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-container-low border border-border-subtle/50">
                <BadgeCheck className="w-4 h-4 text-primary-container shrink-0" aria-hidden="true" />
                <span className="text-[12px] font-medium text-text-secondary leading-tight">
                  Transferencia, Mercado Pago o Efectivo
                </span>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-container-low border border-border-subtle/50">
                <RefreshCw className="w-4 h-4 text-primary-container shrink-0" aria-hidden="true" />
                <span className="text-[12px] font-medium text-text-secondary leading-tight">
                  Confirmación de stock por WhatsApp
                </span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Interactive Matchday Stage */}
          {activeHeroProduct && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.08, ease: EASE_CURVE }}
              className="relative flex flex-col items-center min-w-0"
            >
              <div
                className="relative w-full max-w-[430px] aspect-[4/4.6] rounded-[26px] overflow-hidden bg-surface-container-low border border-border-subtle/70 shadow-2xl"
                role="region"
                aria-roledescription="carrusel"
                aria-label="Camisetas destacadas"
              >
                <span className="sr-only" aria-live="polite">
                  {activeHeroProduct.shortName}
                </span>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeHeroProduct.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.24, ease: EASE_CURVE }}
                    className="w-full h-full relative p-6 pb-28 flex items-center justify-center"
                  >
                    <Link
                      href={`/producto/${activeHeroProduct.slug}`}
                      onClick={() => recordRecentlyViewed(activeHeroProduct.id)}
                      className="w-full h-full flex items-center justify-center"
                    >
                      <NuevaJerseyImage
                        src={activeHeroProduct.image}
                        alt={activeHeroProduct.name}
                        fallbackTitle={activeHeroProduct.shortName}
                        priority
                        sizes="(max-width: 1024px) 100vw, 430px"
                        className="w-full h-full object-contain rounded-xl"
                      />
                    </Link>
                  </motion.div>
                </AnimatePresence>

                {/* Top controls for cycling hero jerseys */}
                {showcaseProducts.length > 1 && (
                  <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex items-center justify-between gap-2">
                    <span className="px-3 py-1.5 rounded-lg bg-pitch-deep/85 border border-border-subtle/60 text-primary-container text-[12px] font-semibold backdrop-blur-md truncate">
                      {activeHeroProduct.club}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label="Camiseta anterior"
                        onClick={() =>
                          setHeroIndex(
                            (i) => (i - 1 + showcaseProducts.length) % showcaseProducts.length
                          )
                        }
                        className="w-10 h-10 rounded-full bg-pitch-deep/85 border border-border-subtle/60 text-text-primary hover:text-primary-container flex items-center justify-center backdrop-blur-md transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label="Siguiente camiseta"
                        onClick={() =>
                          setHeroIndex((i) => (i + 1) % showcaseProducts.length)
                        }
                        className="w-10 h-10 rounded-full bg-pitch-deep/85 border border-border-subtle/60 text-text-primary hover:text-primary-container flex items-center justify-center backdrop-blur-md transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Bottom Action Bar (concentric with outer rounded-[26px] + p-3.5 -> rounded-xl) */}
                <div className="absolute bottom-3.5 left-3.5 right-3.5 z-20 flex flex-col gap-2">
                  {showcaseProducts.length > 1 && (
                    <div className="flex items-center justify-center gap-1.5">
                      {showcaseProducts.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          aria-label={`Ver ${item.shortName}`}
                          aria-current={idx === safeIndex ? 'true' : undefined}
                          onClick={() => setHeroIndex(idx)}
                          className="p-2 flex items-center justify-center"
                        >
                          <span
                            className={`h-2 rounded-full transition-all duration-200 ${
                              idx === safeIndex
                                ? 'w-6 bg-primary-container'
                                : 'w-2 bg-text-secondary/50 hover:bg-text-secondary'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="p-3.5 rounded-xl bg-surface-container/95 border border-border-subtle/60 backdrop-blur-md flex items-center justify-between gap-3">
                    <Link
                      href={`/producto/${activeHeroProduct.slug}`}
                      onClick={() => recordRecentlyViewed(activeHeroProduct.id)}
                      className="min-w-0"
                    >
                      <h2 className="font-display text-[19px] text-text-primary font-semibold truncate hover:text-primary-container transition-colors">
                        {activeHeroProduct.shortName}
                      </h2>
                      <p className="font-display text-[21px] font-bold text-primary-container tabular-nums">
                        {formatUYU(activeHeroProduct.priceUYU)}
                      </p>
                    </Link>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={handleHeroAddToCart}
                      aria-label={`Agregar ${activeHeroProduct.shortName} al carrito`}
                      className="w-11 h-11 rounded-xl bg-primary-container text-pitch-deep flex items-center justify-center hover:bg-surface-tint transition-colors shrink-0"
                    >
                      <ShoppingCart className="w-5 h-5" aria-hidden="true" />
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Team & Selection Ribbon */}
        <div
          aria-label="Equipos y selecciones disponibles"
          className="mt-10 pt-5 border-t border-border-subtle/40 flex items-center gap-2 overflow-x-auto no-scrollbar"
        >
          {FEATURED_TEAMS_RIBBON.map((team) => (
            <Link
              key={team}
              href={`/catalogo?q=${encodeURIComponent(team)}`}
              className="px-3 py-1.5 rounded-lg bg-surface-container-low border border-border-subtle/50 text-[12px] font-medium text-text-secondary hover:text-primary-container hover:border-primary-container/50 whitespace-nowrap shrink-0 transition-colors"
            >
              {team}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
