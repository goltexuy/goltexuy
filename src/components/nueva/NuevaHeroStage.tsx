'use client';

import React, { useEffect, useRef, useState } from 'react';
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
} from 'lucide-react';
import { Product, formatUYU } from '@/lib/catalog';
import { WHATSAPP_PHONE } from '@/lib/commerce';
import { useStore } from '@/context/StoreContext';
import { JerseyImage } from '@/components/JerseyImage';
import { buildQuickAddCustomization } from '@/lib/product-card-utils';

interface NuevaHeroStageProps {
  showcaseProducts: Product[];
  totalCount?: number;
  immediateCount?: number;
}

const WHATSAPP_HERO_URL = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
  'Hola Goltex.uy! Quiero consultar stock y talles disponibles.'
)}`;

export function NuevaHeroStage({
  showcaseProducts,
  totalCount,
  immediateCount,
}: NuevaHeroStageProps) {
  const shouldReduceMotion = useReducedMotion();
  const { addToCart, recordRecentlyViewed } = useStore();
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
      className="relative w-full overflow-x-clip bg-background pt-8 pb-14 lg:pt-12 lg:pb-16 border-b border-border-subtle"
    >
      {/* Ambient Background Graphic Texture */}
      <div className="absolute inset-0 pointer-events-none opacity-45" aria-hidden="true">
        <div className="absolute -top-32 right-0 w-[550px] h-[550px] bg-primary-container/15 rounded-full blur-[140px]" />
        <div className="absolute top-1/2 left-1/4 w-[350px] h-[350px] bg-pitch-deep rounded-full blur-[90px]" />
      </div>

      <div className="max-w-[1440px] mx-auto px-5 lg:px-14 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Copy & Actions */}
          <div className="lg:col-span-5 flex flex-col justify-center order-2 lg:order-1 pt-2 lg:pt-0 min-w-0">
            <p className="text-[11px] lg:text-xs tracking-[0.3em] font-semibold text-primary uppercase mb-4">
              MONTEVIDEO E INTERIOR · 19 DEPARTAMENTOS
            </p>

            <h1 className="ds-trim-start font-space text-5xl sm:text-6xl xl:text-7xl font-bold tracking-tight uppercase mb-5 leading-[0.94] text-balance">
              <span className="block text-text-primary">LA PASIÓN</span>
              <span className="font-brush block text-primary-container text-4xl sm:text-5xl xl:text-6xl tracking-normal -rotate-1 mt-1">
                SE LLEVA PUESTA
              </span>
            </h1>

            <p className="text-on-surface text-sm sm:text-base font-normal max-w-sm mb-8 leading-relaxed text-pretty">
              Camisetas de La Celeste, clubes uruguayos, ligas europeas y retros históricas. Confirmamos talle y stock por WhatsApp antes de coordinar el pago.
            </p>

            {/* Call to Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 mb-9">
              <a
                href="#destacados"
                className="btn-shop-glow group min-h-12 inline-flex items-center justify-center gap-2 bg-primary-container text-on-primary font-extrabold text-xs tracking-wider px-7 py-3.5 rounded-md shadow-[0_0_20px_rgba(56,182,255,0.35)] uppercase"
              >
                <span className="ds-trim-both">EXPLORAR COLECCIÓN</span>
                <ArrowRight
                  className="w-4 h-4 stroke-[2.5] transform group-hover:translate-x-1.5 transition-transform duration-200"
                  aria-hidden="true"
                />
              </a>
              <a
                href={WHATSAPP_HERO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-explore-glow min-h-12 inline-flex items-center justify-center border border-border-subtle bg-surface-container-low/70 text-primary font-extrabold text-xs tracking-wider px-7 py-3.5 rounded-md uppercase"
              >
                <span className="ds-trim-both">CONSULTAR WHATSAPP</span>
              </a>
            </div>

            {/* Social Proof: Avatar Stack & Trust Metrics */}
            <div className="flex items-center gap-4 pt-1">
              <div className="flex -space-x-2.5 overflow-hidden shrink-0" aria-hidden="true">
                {['UY', 'PE', 'NA', 'EU'].map((code) => (
                  <span
                    key={code}
                    className="inline-flex h-9 w-9 rounded-full ring-2 ring-background bg-surface-container-high text-[10px] font-bold text-text-primary items-center justify-center"
                  >
                    {code}
                  </span>
                ))}
                <span className="inline-flex items-center justify-center h-9 w-9 rounded-full ring-2 ring-background bg-primary-container text-on-primary font-extrabold text-sm">
                  +
                </span>
              </div>
              <div className="text-xs leading-tight tabular-nums">
                {typeof immediateCount === 'number' && typeof totalCount === 'number' ? (
                  <span className="block text-text-primary font-bold text-sm tracking-tight">
                    <strong className="text-primary-container">
                      {immediateCount} ENTREGA INMEDIATA
                    </strong>{' '}
                    · {totalCount} modelos
                  </span>
                ) : (
                  <span className="block text-text-primary font-bold text-sm tracking-tight">
                    <strong className="text-primary-container">STOCK VERIFICADO</strong> · Envíos a todo el país
                  </span>
                )}
                <span className="block text-text-secondary font-medium text-[11px] mt-0.5">
                  Atención directa WhatsApp · Stock y talle al instante
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Static Framed Hero Showcase (No Auto-Animating Card Stack) */}
          {featuredProduct && (
            <div
              ref={stageRef}
              className="lg:col-span-7 relative order-1 lg:order-2 hero-perspective-stage min-w-0"
              aria-label="Camiseta destacada"
            >
              {/* Floating Shipping Badge */}
              <aside
                aria-label="Envíos a todo el país"
                className="ds-liquid-glass hidden sm:flex absolute top-3 right-3 md:top-5 md:right-5 z-20 text-center flex-col items-center bg-pitch-deep/85 backdrop-blur-md p-3 rounded-lg"
              >
                <Zap className="w-4 h-4 text-primary-container fill-current mb-0.5" aria-hidden="true" />
                <span className="text-[9px] font-bold tracking-[0.2em] text-on-surface block uppercase">
                  ENVÍOS A TODO EL PAÍS
                </span>
                <span className="font-space text-2xl font-bold tracking-tight text-primary-container leading-none my-1 block">
                  19 DEPARTAMENTOS
                </span>
                <span className="text-[8px] font-bold tracking-wider text-text-secondary block uppercase">
                  RETROS Y COLECCIÓN ACTUAL
                </span>
              </aside>

              {/* Framed 3D Tilt Stage */}
              <div
                ref={tiltCardRef}
                className="relative w-full rounded-2xl overflow-hidden min-h-[440px] sm:min-h-[520px] lg:min-h-[560px] flex flex-col justify-between p-5 sm:p-7 border border-border-subtle transition-transform duration-200 ease-out will-change-transform [transform-style:preserve-3d]"
              >
                {/* Celeste Night Backdrop */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-tr from-[#070e18] via-[#0d2238] to-[#38b6ff]/25 z-0"
                />

                {/* Static Ambient Celeste Glow behind jersey */}
                <div
                  aria-hidden="true"
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[260px] bg-primary-container/20 rounded-full blur-[80px] pointer-events-none z-0"
                />

                {/* Top Club & Edition Pill */}
                <div className="relative z-10 flex items-center gap-2 pr-36 sm:pr-44">
                  <span className="px-3 py-1 rounded-md bg-pitch-deep/85 border border-border-subtle text-primary-container text-xs font-bold uppercase tracking-wider backdrop-blur-md truncate">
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
                    className="max-h-[290px] sm:max-h-[340px] lg:max-h-[370px] w-auto object-contain drop-shadow-[0_28px_36px_rgba(0,0,0,0.85)] group-hover:scale-[1.03] transition-transform duration-500 ease-out motion-reduce:transition-none"
                  />
                </Link>

                {/* Bottom Product Bar + Manual Selector */}
                <div className="relative z-10 flex flex-col gap-3">
                  {showcaseProducts.length > 1 && (
                    <div
                      className="flex items-center gap-2 overflow-x-auto no-scrollbar"
                      role="tablist"
                      aria-label="Seleccionar camiseta destacada"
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
                            className={`min-h-9 px-3 py-1.5 rounded-md text-[11px] font-bold tracking-wide uppercase transition-colors whitespace-nowrap shrink-0 border ${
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
                      <p className="text-[11px] font-bold uppercase tracking-wider text-primary truncate">
                        {featuredProduct.leagueLabel}
                      </p>
                      <h2 className="font-space text-lg sm:text-xl text-text-primary font-bold tracking-tight truncate group-hover:text-primary-container transition-colors">
                        {featuredProduct.name}
                      </h2>
                    </Link>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-space text-xl sm:text-2xl font-bold text-primary-container tabular-nums">
                        {formatUYU(featuredProduct.priceUYU)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleHeroAddToCart(featuredProduct)}
                        aria-label={`Agregar ${featuredProduct.shortName} al carrito`}
                        className="min-h-11 px-4 rounded-lg bg-primary-container text-on-primary font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-surface-tint transition-colors"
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

        {/* Bottom 4-Column Trust Bar */}
        <div className="mt-10 pt-6 border-t border-border-subtle grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          <div className="group flex items-center gap-3.5 p-3 rounded-lg transition-colors duration-200 hover:bg-surface-container">
            <Truck
              className="w-7 h-7 text-primary-container shrink-0 transform group-hover:scale-110 transition-transform duration-200"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-text-primary leading-tight">
                Envíos a todo el país
              </p>
              <p className="text-xs text-text-secondary mt-0.5">
                Montevideo e Interior (19 deptos)
              </p>
            </div>
          </div>

          <div className="group flex items-center gap-3.5 p-3 rounded-lg transition-colors duration-200 hover:bg-surface-container">
            <Palette
              className="w-7 h-7 text-primary-container shrink-0 transform group-hover:scale-110 transition-transform duration-200"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-text-primary leading-tight">
                Atención directa
              </p>
              <p className="text-xs text-text-secondary mt-0.5">
                Confirmamos stock y talles por WhatsApp
              </p>
            </div>
          </div>

          <div className="group flex items-center gap-3.5 p-3 rounded-lg transition-colors duration-200 hover:bg-surface-container">
            <BadgeCheck
              className="w-7 h-7 text-primary-container shrink-0 transform group-hover:scale-110 transition-transform duration-200"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-text-primary leading-tight">
                Pagos flexibles
              </p>
              <p className="text-xs text-text-secondary mt-0.5">
                Transferencia, Mercado Pago o Efectivo
              </p>
            </div>
          </div>

          <div className="group flex items-center gap-3.5 p-3 rounded-lg transition-colors duration-200 hover:bg-surface-container">
            <RefreshCw
              className="w-7 h-7 text-primary-container shrink-0 transform group-hover:scale-110 group-hover:rotate-45 transition-transform duration-300"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-text-primary leading-tight">
                Stock confirmado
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
