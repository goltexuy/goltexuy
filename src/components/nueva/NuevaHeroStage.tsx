'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ShoppingCart,
  Gift,
  Shirt,
} from 'lucide-react';
import { Product, formatUYU } from '@/lib/catalog';
import { WHATSAPP_PHONE } from '@/lib/commerce';
import { useStore } from '@/context/StoreContext';
import { JerseyImage } from '@/components/JerseyImage';
import { buildQuickAddCustomization } from '@/lib/product-card-utils';
import { SorteoRegistrationCard } from '@/components/sorteo/SorteoRegistrationCard';

interface NuevaHeroStageProps {
  showcaseProducts: Product[];
  totalCount?: number;
  immediateCount?: number;
  sorteoCount?: number;
  sorteoClosed?: boolean;
  defaultHeroMode?: 'sorteo' | 'productos';
}

const WHATSAPP_HERO_URL = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
  'Hola Goltex.uy! Quiero consultar stock y talles disponibles.'
)}`;

export function NuevaHeroStage({
  showcaseProducts,
  totalCount,
  immediateCount,
  sorteoCount = 0,
  sorteoClosed = false,
  defaultHeroMode = 'sorteo',
}: NuevaHeroStageProps) {
  const shouldReduceMotion = useReducedMotion();
  const { addToCart, recordRecentlyViewed } = useStore();
  const [heroMode, setHeroMode] = useState<'sorteo' | 'productos'>(defaultHeroMode);
  const [activeIndex, setActiveIndex] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const tiltCardRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const sorteoTabRef = useRef<HTMLButtonElement>(null);
  const productosTabRef = useRef<HTMLButtonElement>(null);
  const productTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const safeIndex =
    activeIndex >= 0 && activeIndex < showcaseProducts.length ? activeIndex : 0;
  const featuredProduct = showcaseProducts[safeIndex];

  useEffect(() => {
    const stage = stageRef.current;
    const tiltCard = tiltCardRef.current;
    const canHover =
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!stage || !tiltCard || shouldReduceMotion || !canHover) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = stage.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -5;
      const rotateY = ((x - centerX) / centerX) * 6;

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        tiltCard.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.01, 1.01, 1.01)`;
      });
    };

    const handleMouseLeave = () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        tiltCard.style.transform =
          'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      });
    };

    stage.addEventListener('mousemove', handleMouseMove);
    stage.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      stage.removeEventListener('mousemove', handleMouseMove);
      stage.removeEventListener('mouseleave', handleMouseLeave);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [shouldReduceMotion]);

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
    <section
      id="home"
      className="relative w-full overflow-x-clip bg-background pt-5 pb-10 sm:pt-8 sm:pb-14 lg:pt-12 lg:pb-16 border-b border-border-subtle scroll-mt-[116px] sm:scroll-mt-[152px]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-5 lg:px-14 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Left Column: Copy & Actions */}
          <div className="lg:col-span-5 flex flex-col justify-center pt-1 lg:pt-0 min-w-0">
            <h1 className="ds-trim-start font-display text-4xl sm:text-6xl xl:text-7xl font-bold tracking-tight uppercase mb-3.5 sm:mb-5 leading-[1.04] text-balance break-words min-w-0">
              <span className="block text-text-primary">La pasión</span>
              <span className="block text-primary-container">se lleva puesta</span>
            </h1>

            <p className="text-on-surface text-[15px] sm:text-base font-normal max-w-sm mb-6 sm:mb-7 leading-relaxed text-pretty">
              Camisetas, shorts y conjuntos con fotos reales y envío a los 19 departamentos.
            </p>

            {/* Primary CTA + Quiet WhatsApp Link */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
              <a
                href="#destacados"
                className="btn-shop-glow group w-full sm:w-auto min-h-12 inline-flex items-center justify-center gap-2 bg-primary-container text-on-primary font-bold text-sm px-7 py-3.5 rounded-md whitespace-nowrap"
              >
                <span className="ds-trim-both">Ver catálogo</span>
                <ArrowRight
                  className="w-4 h-4 stroke-[2.5] transform hover-fine:group-hover:translate-x-1.5 transition-transform duration-200 motion-reduce:transition-none motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </a>
              <a
                href={WHATSAPP_HERO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-10 inline-flex items-center justify-center text-sm font-semibold text-primary hover:text-primary-container transition-colors whitespace-nowrap"
              >
                Consultar por WhatsApp
              </a>
            </div>

            {/* Catalog Summary */}
            <div className="text-[13px] leading-snug tabular-nums">
              {typeof immediateCount === 'number' && typeof totalCount === 'number' ? (
                <p className="text-text-secondary font-medium">
                  <strong className="text-text-primary">{totalCount} productos</strong> ·{' '}
                  <strong className="text-primary-container">
                    {immediateCount} con entrega inmediata
                  </strong>
                </p>
              ) : (
                <p className="text-text-secondary font-medium">
                  <strong className="text-primary-container">Stock confirmado por WhatsApp</strong>{' '}
                  con envíos a todo Uruguay
                </p>
              )}
            </div>
          </div>

          {/* Right Column: Switchable Giveaway Registration OR Featured Product Showcase */}
          <div className="lg:col-span-7 relative min-w-0">
            <div
              className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-3"
              role="tablist"
              aria-label="Modo del hero"
            >
              <button
                ref={sorteoTabRef}
                id="hero-mode-tab-sorteo"
                type="button"
                role="tab"
                aria-selected={heroMode === 'sorteo'}
                aria-controls="hero-mode-panel-sorteo"
                onClick={() => setHeroMode('sorteo')}
                onKeyDown={(e) => {
                  if (!featuredProduct) return;
                  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    setHeroMode('productos');
                    productosTabRef.current?.focus();
                  }
                }}
                className={`min-h-10 px-4 py-2 rounded-xl text-[13px] font-bold inline-flex items-center gap-2 border transition-colors cursor-pointer ${
                  heroMode === 'sorteo'
                    ? 'bg-primary-container text-on-primary border-primary-container'
                    : 'bg-surface-container text-text-secondary border-border-subtle hover:text-text-primary'
                }`}
              >
                <Gift className="w-4 h-4" aria-hidden="true" />
                <span>Anotate al sorteo</span>
              </button>
              {featuredProduct && (
                <button
                  ref={productosTabRef}
                  id="hero-mode-tab-productos"
                  type="button"
                  role="tab"
                  aria-selected={heroMode === 'productos'}
                  aria-controls="hero-mode-panel-productos"
                  onClick={() => setHeroMode('productos')}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                      e.preventDefault();
                      setHeroMode('sorteo');
                      sorteoTabRef.current?.focus();
                    }
                  }}
                  className={`min-h-10 px-4 py-2 rounded-xl text-[13px] font-bold inline-flex items-center gap-2 border transition-colors cursor-pointer ${
                    heroMode === 'productos'
                      ? 'bg-primary-container text-on-primary border-primary-container'
                      : 'bg-surface-container text-text-secondary border-border-subtle hover:text-text-primary'
                  }`}
                >
                  <Shirt className="w-4 h-4" aria-hidden="true" />
                  <span>Ver camiseta destacada</span>
                </button>
              )}
            </div>

            {heroMode === 'sorteo' || !featuredProduct ? (
              <div
                id="hero-mode-panel-sorteo"
                role="tabpanel"
                aria-labelledby="hero-mode-tab-sorteo"
                className="scroll-mt-[116px] sm:scroll-mt-[152px]"
              >
                <div id="participar" className="scroll-mt-[116px] sm:scroll-mt-[152px]">
                  <Suspense
                    fallback={
                      <div className="rounded-2xl bg-surface-container border border-border-subtle p-6 min-h-[420px]" />
                    }
                  >
                    <SorteoRegistrationCard
                      initialCount={sorteoCount}
                      isClosed={sorteoClosed}
                      showOfferHeader={true}
                      idPrefix="hero-sorteo"
                    />
                  </Suspense>
                </div>
              </div>
            ) : (
              <div
                id="hero-mode-panel-productos"
                role="tabpanel"
                aria-labelledby="hero-mode-tab-productos"
                ref={stageRef}
                className="relative hero-perspective-stage min-w-0"
                aria-label="Producto destacado"
              >
              {/* Framed 3D Tilt Stage */}
              <div
                ref={tiltCardRef}
                className="relative w-full rounded-2xl overflow-hidden min-h-[340px] sm:min-h-[520px] lg:min-h-[560px] flex flex-col justify-between p-4 sm:p-7 border border-border-subtle transition-transform duration-200 ease-out will-change-transform [transform-style:preserve-3d]"
              >
                {/* Celeste Night Backdrop */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-tr from-pitch-deep via-pitch-card to-primary-container/20 z-0"
                />

                {/* Top Club & Edition Metadata */}
                <div className="relative z-10 flex items-center justify-between gap-2 text-[13px] font-semibold">
                  <span className="text-primary-container truncate">
                    {featuredProduct.club}
                  </span>
                  {featuredProduct.badge && (
                    <span className="text-gold-edition shrink-0">
                      {featuredProduct.badge.text}
                    </span>
                  )}
                </div>

                {/* Central Jersey Image */}
                <Link
                  href={`/producto/${featuredProduct.slug}`}
                  onClick={() => recordRecentlyViewed(featuredProduct.id)}
                  className="group relative z-10 flex-1 flex items-center justify-center py-4 sm:py-6"
                >
                  <JerseyImage
                    src={featuredProduct.image}
                    alt={featuredProduct.name}
                    fallbackTitle={featuredProduct.shortName}
                    priority
                    sizes="(max-width: 1024px) 360px, 440px"
                    className="max-h-[290px] sm:max-h-[340px] lg:max-h-[370px] w-auto object-contain [filter:drop-shadow(var(--drop-shadow-hero-cutout))] hover-fine:group-hover:scale-[1.03] transition-transform duration-250 ease-out motion-reduce:transition-none"
                  />
                </Link>

                {/* Bottom Product Bar + Manual Selector */}
                <div className="relative z-10 flex flex-col gap-3">
                  {showcaseProducts.length > 1 && (
                    <div
                      className="flex items-center gap-2 overflow-x-auto no-scrollbar"
                      role="tablist"
                      aria-label="Seleccionar producto destacado"
                    >
                      {showcaseProducts.map((item, idx) => {
                        const isSelected = idx === safeIndex;
                        return (
                          <button
                            key={item.id}
                            ref={(el) => {
                              productTabRefs.current[idx] = el;
                            }}
                            id={`hero-product-tab-${item.id}`}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            aria-controls="hero-featured-product-panel"
                            onClick={() => setActiveIndex(idx)}
                            onKeyDown={(e) => {
                              let nextIdx: number | null = null;
                              if (e.key === 'ArrowRight') {
                                nextIdx = (idx + 1) % showcaseProducts.length;
                              } else if (e.key === 'ArrowLeft') {
                                nextIdx =
                                  (idx - 1 + showcaseProducts.length) % showcaseProducts.length;
                              } else if (e.key === 'Home') {
                                nextIdx = 0;
                              } else if (e.key === 'End') {
                                nextIdx = showcaseProducts.length - 1;
                              }
                              if (nextIdx !== null) {
                                e.preventDefault();
                                setActiveIndex(nextIdx);
                                productTabRefs.current[nextIdx]?.focus();
                              }
                            }}
                            className={`min-h-10 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                              isSelected
                                ? 'bg-primary-container text-on-primary border-primary-container'
                                : 'bg-pitch-deep/75 text-text-secondary border-border-subtle hover:text-text-primary hover:border-primary-container/50'
                            }`}
                          >
                            {item.shortName}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div
                    id="hero-featured-product-panel"
                    role="tabpanel"
                    aria-labelledby={`hero-product-tab-${featuredProduct.id}`}
                    className="p-3.5 sm:p-4 rounded-xl bg-pitch-deep/90 border border-border-subtle backdrop-blur-md flex items-center justify-between gap-4"
                  >
                    <Link
                      href={`/producto/${featuredProduct.slug}`}
                      onClick={() => recordRecentlyViewed(featuredProduct.id)}
                      className="min-w-0 group"
                    >
                      <p className="text-[13px] font-medium text-primary truncate">
                        {featuredProduct.leagueLabel}
                      </p>
                      <h2 className="font-display text-xl sm:text-2xl text-text-primary font-bold tracking-tight truncate group-hover:text-primary-container transition-colors">
                        {featuredProduct.name}
                      </h2>
                    </Link>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-display text-2xl sm:text-3xl font-bold text-primary-container tabular-nums">
                        {formatUYU(featuredProduct.priceUYU)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleHeroAddToCart(featuredProduct)}
                        aria-label={`Agregar ${featuredProduct.shortName} al carrito`}
                        className="min-h-11 px-4 rounded-lg bg-primary-container text-on-primary font-bold text-[13px] flex items-center gap-2 hover:bg-surface-tint transition-colors whitespace-nowrap ds-press"
                      >
                        <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                        <span className="hidden sm:inline">Comprar</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
