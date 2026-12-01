'use client';

import React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { MOTION_DURATION, MOTION_EASE } from '@/lib/motion';
import {
  ArrowRight,
  Shield,
  Truck,
  Palette,
  BadgeCheck,
  RefreshCw,
  ShoppingCart,
} from 'lucide-react';
import { Product, formatUYU } from '@/lib/catalog';
import { useStore } from '@/context/StoreContext';
import { JerseyImage } from '@/components/JerseyImage';
import { CardSwap, Card } from '@/components/CardSwap';
import { buildQuickAddCustomization } from '@/lib/product-card-utils';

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
  const shouldReduceMotion = useReducedMotion();
  const { addToCart, recordRecentlyViewed } = useStore();

  const handleHeroAddToCart = (product: Product) => {
    recordRecentlyViewed(product.id);
    addToCart({
      productId: product.id,
      product,
      size: product.defaultSize,
      unitBasePrice: product.priceUYU,
      customization: buildQuickAddCustomization(product),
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
            transition={{ duration: MOTION_DURATION.slow, ease: MOTION_EASE }}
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
                whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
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

          {/* Right Column: Interactive 3D CardSwap Stage */}
          {showcaseProducts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: MOTION_DURATION.slow, delay: 0.08, ease: MOTION_EASE }}
              className="relative flex items-center justify-center min-w-0 pt-10 pb-6 lg:pt-14 lg:pb-8"
              aria-label="Camisetas destacadas"
            >
              <div className="relative flex items-center justify-center w-[290px] h-[360px] sm:w-[340px] sm:h-[410px] translate-x-[-14px] sm:translate-x-[-20px] translate-y-[18px]">
                <CardSwap
                  width={320}
                  height={395}
                  cardDistance={36}
                  verticalDistance={38}
                  delay={4200}
                  pauseOnHover
                  skewAmount={4}
                  easing="elastic"
                >
                  {showcaseProducts.map((product, idx) => (
                    <Card
                      key={product.id}
                      customClass="overflow-hidden group bg-surface-container-low/95 backdrop-blur-md"
                    >
                      <div className="relative w-full h-full flex flex-col justify-between p-4 bg-[radial-gradient(circle_at_top_right,_rgba(56,182,255,0.14)_0%,_rgba(15,31,51,0)_60%)]">
                        {/* Top Club Pill */}
                        <div className="flex items-center justify-between gap-2 z-10">
                          <span className="px-3 py-1 rounded-lg bg-pitch-deep/85 border border-border-subtle/60 text-primary-container text-[12px] font-semibold backdrop-blur-md truncate">
                            {product.club}
                          </span>
                          {product.badge && (
                            <span className="px-2.5 py-1 rounded-md bg-gold-edition/15 text-gold-edition text-[11px] font-bold shrink-0">
                              {product.badge.text}
                            </span>
                          )}
                        </div>

                        {/* Jersey Visual */}
                        <Link
                          href={`/producto/${product.slug}`}
                          onClick={() => recordRecentlyViewed(product.id)}
                          className="relative flex-1 min-h-0 flex items-center justify-center py-2"
                        >
                          <JerseyImage
                            src={product.image}
                            alt={product.name}
                            fallbackTitle={product.shortName}
                            priority={idx === 0}
                            sizes="(max-width: 1024px) 320px, 340px"
                            className="w-full h-full object-contain rounded-xl group-hover:scale-[1.03] transition-transform duration-500 ease-out motion-reduce:transition-none"
                          />
                        </Link>

                        {/* Bottom Info + Quick Add */}
                        <div className="p-3 rounded-xl bg-surface-container/95 border border-border-subtle/60 backdrop-blur-md flex items-center justify-between gap-3 z-10">
                          <Link
                            href={`/producto/${product.slug}`}
                            onClick={() => recordRecentlyViewed(product.id)}
                            className="min-w-0"
                          >
                            <h2 className="font-display text-[18px] text-text-primary font-semibold truncate hover:text-primary-container transition-colors">
                              {product.shortName}
                            </h2>
                            <p className="font-display text-[20px] font-bold text-primary-container tabular-nums">
                              {formatUYU(product.priceUYU)}
                            </p>
                          </Link>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleHeroAddToCart(product);
                            }}
                            aria-label={`Agregar ${product.shortName} al carrito`}
                            className="w-11 h-11 rounded-xl bg-primary-container text-pitch-deep flex items-center justify-center hover:bg-surface-tint transition-colors shrink-0"
                          >
                            <ShoppingCart className="w-5 h-5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </CardSwap>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
