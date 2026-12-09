'use client';

import React, { Suspense, useRef, useState } from 'react';
import Link from 'next/link';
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
  defaultHeroMode = 'productos',
}: NuevaHeroStageProps) {
  const { addToCart, recordRecentlyViewed } = useStore();
  const [heroMode, setHeroMode] = useState<'sorteo' | 'productos'>(
    showcaseProducts.length > 0 ? defaultHeroMode : 'sorteo'
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const sorteoTabRef = useRef<HTMLButtonElement>(null);
  const productosTabRef = useRef<HTMLButtonElement>(null);
  const productTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const safeIndex =
    activeIndex >= 0 && activeIndex < showcaseProducts.length ? activeIndex : 0;
  const featuredProduct = showcaseProducts[safeIndex];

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
      className="relative w-full overflow-x-clip bg-background pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-16 lg:pb-20 border-b border-border-subtle scroll-mt-[112px] sm:scroll-mt-[144px]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Copy & Actions */}
          <div className="lg:col-span-5 flex flex-col justify-center min-w-0">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] sm:text-xs uppercase tracking-wider text-primary mb-4">
              <span className="px-2.5 py-1 rounded bg-surface-container border border-border-subtle text-primary-container font-semibold">
                Clubes, selecciones y retro · 1:1
              </span>
              <span className="text-text-secondary">Uruguay</span>
            </p>

            <h1 className="ds-trim-start font-display text-4xl sm:text-6xl xl:text-[62px] font-bold tracking-tight mb-4 sm:mb-6 leading-[1.02] text-balance break-words min-w-0">
              <span className="ds-hero-line-wrap">
                <span className="ds-hero-line text-text-primary" style={{ '--line-delay': '80ms' } as React.CSSProperties}>
                  Estrená tu camiseta
                </span>
              </span>
              <span className="ds-hero-line-wrap">
                <span className="ds-hero-line text-primary-container" style={{ '--line-delay': '180ms' } as React.CSSProperties}>
                  sin comprar a ciegas
                </span>
              </span>
            </h1>

            <p className="text-text-secondary text-base sm:text-lg font-normal max-w-prose mb-6 sm:mb-8 leading-relaxed text-pretty">
              Fútbol, básquet, selecciones, shorts y modelos retro. No nos transfieras todavía: primero ves fotos reales, confirmás tu talle por WhatsApp y recién ahí coordinás el pago.
            </p>

            {/* Primary CTA + Transitional WhatsApp Link */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
              <a
                href="#destacados"
                className="btn-shop-glow group w-full sm:w-auto min-h-12 inline-flex items-center justify-center gap-2 bg-primary-container text-on-primary-container font-semibold text-sm px-6 py-3 rounded-lg whitespace-nowrap"
              >
                <span className="ds-trim-both">Ver catálogo</span>
                <ArrowRight
                  className="w-4 h-4 stroke-[1.5] transform hover-fine:group-hover:translate-x-1 transition-transform duration-150 motion-reduce:transition-none motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </a>
              <a
                href={WHATSAPP_HERO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-10 inline-flex items-center justify-center text-sm font-medium text-primary underline underline-offset-4 hover:text-primary-container transition-colors whitespace-nowrap"
              >
                Pedir foto real por WhatsApp
              </a>
            </div>

            {/* Catalog Summary */}
            <div className="text-[13px] leading-snug font-mono tabular-nums">
              {typeof immediateCount === 'number' && typeof totalCount === 'number' ? (
                <p className="text-text-secondary">
                  <span className="text-text-primary font-medium">{totalCount} productos</span> ·{' '}
                  <span className="text-primary-container font-medium">
                    {immediateCount} entrega inmediata
                  </span>
                </p>
              ) : (
                <p className="text-text-secondary">
                  <span className="text-primary-container font-medium">Stock confirmado por WhatsApp</span>{' '}
                  · envíos a todo Uruguay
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
                className={`min-h-10 px-4 py-2 rounded-lg text-[13px] font-medium inline-flex items-center gap-2 border transition-colors cursor-pointer ${
                  heroMode === 'sorteo'
                    ? 'bg-surface-container-high text-text-primary border-primary-container'
                    : 'bg-surface-container text-text-secondary border-border-subtle hover:text-text-primary'
                }`}
              >
                <Gift className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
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
                  className={`min-h-10 px-4 py-2 rounded-lg text-[13px] font-medium inline-flex items-center gap-2 border transition-colors cursor-pointer ${
                    heroMode === 'productos'
                      ? 'bg-surface-container-high text-text-primary border-primary-container'
                      : 'bg-surface-container text-text-secondary border-border-subtle hover:text-text-primary'
                  }`}
                >
                  <Shirt className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                  <span>Camiseta destacada</span>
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
                className="relative min-w-0"
                aria-label="Producto destacado"
              >
              {/* Clean Product Stage */}
              <div
                className="relative w-full rounded-2xl overflow-hidden min-h-[340px] sm:min-h-[500px] lg:min-h-[540px] flex flex-col justify-between p-4 sm:p-6 bg-pitch-card border border-border-subtle"
              >
                {/* Top Club & Edition Metadata */}
                <div className="relative z-10 flex items-center justify-between gap-2 text-xs font-medium">
                  <span className="text-text-secondary truncate">
                    {featuredProduct.club}
                  </span>
                  {featuredProduct.badge && (
                    <span className="font-mono text-gold-edition shrink-0">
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
                    className="max-h-[280px] sm:max-h-[340px] lg:max-h-[360px] w-auto object-contain [filter:drop-shadow(var(--drop-shadow-hero-cutout))]"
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
                            className={`min-h-10 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                              isSelected
                                ? 'bg-surface-container-high text-text-primary border-primary-container'
                                : 'bg-pitch-deep/75 text-text-secondary border-border-subtle hover:text-text-primary'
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
                    className="p-4 rounded-xl bg-pitch-deep/90 border border-border-subtle flex items-center justify-between gap-4"
                  >
                    <Link
                      href={`/producto/${featuredProduct.slug}`}
                      onClick={() => recordRecentlyViewed(featuredProduct.id)}
                      className="min-w-0 group"
                    >
                      <p className="text-xs font-medium text-text-secondary truncate">
                        {featuredProduct.leagueLabel}
                      </p>
                      <h2 className="font-display text-xl sm:text-2xl text-text-primary font-medium tracking-tight truncate group-hover:text-primary-container transition-colors">
                        {featuredProduct.name}
                      </h2>
                    </Link>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-xl sm:text-2xl font-medium text-text-primary tabular-nums">
                        {formatUYU(featuredProduct.priceUYU)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleHeroAddToCart(featuredProduct)}
                        aria-label={`Agregar ${featuredProduct.shortName} al carrito`}
                        className="min-h-10 px-4 rounded-lg bg-primary-container text-on-primary font-medium text-sm flex items-center gap-2 hover:bg-primary transition-colors whitespace-nowrap ds-press"
                      >
                        <ShoppingCart className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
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
