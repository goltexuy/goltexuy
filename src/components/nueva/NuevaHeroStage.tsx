'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Truck,
  Palette,
  BadgeCheck,
  RefreshCw,
  ShoppingCart,
  Zap,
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

  const safeIndex =
    activeIndex >= 0 && activeIndex < showcaseProducts.length ? activeIndex : 0;
  const featuredProduct = showcaseProducts[safeIndex];

  useEffect(() => {
    const stage = stageRef.current;
    const tiltCard = tiltCardRef.current;
    if (!stage || !tiltCard || shouldReduceMotion) return;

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
      className="relative w-full overflow-x-clip bg-background pt-5 pb-10 sm:pt-8 sm:pb-14 lg:pt-12 lg:pb-16 border-b border-border-subtle"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-5 lg:px-14 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Left Column: Copy & Actions */}
          <div className="lg:col-span-5 flex flex-col justify-center order-2 lg:order-1 pt-1 lg:pt-0 min-w-0">
            <h1 className="ds-trim-start font-display text-4xl sm:text-6xl xl:text-7xl font-bold tracking-tight uppercase mb-3.5 sm:mb-5 leading-[1.04] text-balance break-words min-w-0">
              <span className="block text-text-primary">La pasión</span>
              <span className="block text-primary-container">se lleva puesta</span>
            </h1>

            <p className="text-on-surface text-sm sm:text-base font-normal max-w-sm mb-6 sm:mb-8 leading-relaxed text-pretty">
              Camisetas, shorts y conjuntos para hinchas de todos los deportes. Selecciones, clubes y retro, con fotos reales y atención directa por WhatsApp.
            </p>

            {/* Call to Action Buttons */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5 mb-7 sm:mb-9">
              <a
                href="#destacados"
                className="btn-shop-glow group w-full sm:w-auto min-h-12 inline-flex items-center justify-center gap-2 bg-primary-container text-on-primary font-bold text-sm px-7 py-3.5 rounded-md whitespace-nowrap"
              >
                <span className="ds-trim-both">Ver catálogo</span>
                <ArrowRight
                  className="w-4 h-4 stroke-[2.5] transform group-hover:translate-x-1.5 transition-transform duration-200 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </a>
              <a
                href={WHATSAPP_HERO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-explore-glow w-full sm:w-auto min-h-12 inline-flex items-center justify-center border border-border-subtle bg-surface-container-low/70 text-primary font-bold text-sm px-7 py-3.5 rounded-md whitespace-nowrap"
              >
                <span className="ds-trim-both">Consultar por WhatsApp</span>
              </a>
            </div>

            {/* Trust Strip & Catalog Counter */}
            <div className="space-y-2.5 pt-1">
              <p className="text-xs font-medium text-text-secondary leading-relaxed">
                📦 Envío a los 19 departamentos · 💳 Transferencia, Mercado Pago o efectivo · 🔄 Cambio sin costo si hay falla
              </p>
              <div className="text-xs leading-tight tabular-nums">
                {typeof immediateCount === 'number' && typeof totalCount === 'number' ? (
                  <span className="block text-text-primary font-bold text-sm tracking-tight">
                    {totalCount} productos ·{' '}
                    <strong className="text-primary-container">
                      {immediateCount} con entrega inmediata
                    </strong>
                  </span>
                ) : (
                  <span className="block text-text-primary font-bold text-sm tracking-tight">
                    <strong className="text-primary-container">Stock confirmado por WhatsApp</strong> con envíos a todo el país
                  </span>
                )}
                <span className="block text-text-secondary font-medium text-xs mt-0.5">
                  Atención directa por WhatsApp en el acto
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Switchable Giveaway Registration OR Featured Product Showcase */}
          <div className="lg:col-span-7 relative order-1 lg:order-2 min-w-0">
            <div
              className="flex items-center justify-center sm:justify-start gap-2 mb-3"
              role="tablist"
              aria-label="Modo del hero"
            >
              <button
                type="button"
                role="tab"
                aria-selected={heroMode === 'sorteo'}
                onClick={() => setHeroMode('sorteo')}
                className={`min-h-10 px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 border transition-colors cursor-pointer ${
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
                  type="button"
                  role="tab"
                  aria-selected={heroMode === 'productos'}
                  onClick={() => setHeroMode('productos')}
                  className={`min-h-10 px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 border transition-colors cursor-pointer ${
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
            ) : (
              <div
                ref={stageRef}
                className="relative hero-perspective-stage min-w-0"
                aria-label="Producto destacado"
              >
              {/* Floating Shipping Badge */}
              <aside
                aria-label="Envíos a todo el país"
                className="ds-liquid-glass hidden sm:flex absolute top-3 right-3 md:top-5 md:right-5 z-20 text-center flex-col items-center bg-pitch-deep/85 backdrop-blur-md p-3 rounded-lg"
              >
                <Zap className="w-4 h-4 text-primary-container fill-current mb-0.5" aria-hidden="true" />
                <span className="text-[11px] font-semibold text-on-surface block">
                  Envíos a todo el país
                </span>
                <span className="font-display text-2xl font-bold tracking-tight text-primary-container leading-none my-1 block">
                  19 departamentos
                </span>
              </aside>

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

                {/* Top Club & Edition Pill */}
                <div className="relative z-10 flex items-center gap-2 pr-0 sm:pr-44">
                  <span className="px-3 py-1 rounded-md bg-pitch-deep/85 border border-border-subtle text-primary-container text-xs font-semibold backdrop-blur-md truncate">
                    {featuredProduct.club}
                  </span>
                  {featuredProduct.badge && (
                    <span className="px-2.5 py-1 rounded-md bg-gold-edition/15 border border-gold-edition/30 text-gold-edition text-[11px] font-bold shrink-0">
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
                    className="max-h-[290px] sm:max-h-[340px] lg:max-h-[370px] w-auto object-contain [filter:drop-shadow(var(--drop-shadow-hero-cutout))] group-hover:scale-[1.03] transition-transform duration-500 ease-out motion-reduce:transition-none"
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
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            onClick={() => setActiveIndex(idx)}
                            className={`min-h-9 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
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

                  <div className="p-3.5 sm:p-4 rounded-xl bg-pitch-deep/90 border border-border-subtle backdrop-blur-md flex items-center justify-between gap-4">
                    <Link
                      href={`/producto/${featuredProduct.slug}`}
                      onClick={() => recordRecentlyViewed(featuredProduct.id)}
                      className="min-w-0 group"
                    >
                      <p className="text-xs font-medium text-primary truncate">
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
                        className="min-h-11 px-4 rounded-lg bg-primary-container text-on-primary font-bold text-xs flex items-center gap-2 hover:bg-surface-tint transition-colors whitespace-nowrap"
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

        {/* Bottom 4-Column Trust Bar */}
        <div className="mt-10 pt-6 border-t border-border-subtle grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          <div className="group flex items-center gap-3.5 p-3 rounded-lg transition-colors duration-200 hover:bg-surface-container">
            <Truck
              className="w-7 h-7 text-primary-container shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-bold text-text-primary leading-tight">
                Envíos a todo el país
              </p>
              <p className="text-xs text-text-secondary mt-0.5">
                Montevideo e Interior (19 deptos)
              </p>
            </div>
          </div>

          <div className="group flex items-center gap-3.5 p-3 rounded-lg transition-colors duration-200 hover:bg-surface-container">
            <Palette
              className="w-7 h-7 text-primary-container shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-bold text-text-primary leading-tight">
                Atención directa
              </p>
              <p className="text-xs text-text-secondary mt-0.5">
                Confirmamos stock y talles por WhatsApp
              </p>
            </div>
          </div>

          <div className="group flex items-center gap-3.5 p-3 rounded-lg transition-colors duration-200 hover:bg-surface-container">
            <BadgeCheck
              className="w-7 h-7 text-primary-container shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-bold text-text-primary leading-tight">
                Pagos flexibles
              </p>
              <p className="text-xs text-text-secondary mt-0.5">
                Transferencia, Mercado Pago o Efectivo
              </p>
            </div>
          </div>

          <div className="group flex items-center gap-3.5 p-3 rounded-lg transition-colors duration-200 hover:bg-surface-container">
            <RefreshCw
              className="w-7 h-7 text-primary-container shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-bold text-text-primary leading-tight">
                Stock confirmado por WhatsApp
              </p>
              <p className="text-xs text-text-secondary mt-0.5">
                Validamos talle por WhatsApp primero
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
