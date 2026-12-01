'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { MOTION_DURATION, MOTION_EASE } from '@/lib/motion';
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
import { CardSwap, Card } from '@/components/CardSwap';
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
  const stageRef = useRef<HTMLDivElement>(null);
  const tiltCardRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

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

      const rotateX = ((y - centerY) / centerY) * -6;
      const rotateY = ((x - centerX) / centerX) * 7;

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        tiltCard.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.012, 1.012, 1.012)`;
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
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: MOTION_DURATION.slow, ease: MOTION_EASE }}
            className="lg:col-span-5 flex flex-col justify-center order-2 lg:order-1 pt-2 lg:pt-0 min-w-0"
          >
            <p className="text-[11px] lg:text-xs tracking-[0.3em] font-semibold text-primary uppercase mb-4">
              MONTEVIDEO E INTERIOR · 19 DEPARTAMENTOS
            </p>

            <h1 className="font-condensed text-[68px] sm:text-[88px] xl:text-[108px] tracking-tight uppercase mb-5 leading-[0.88] text-balance">
              <span className="block text-text-primary">LA PASIÓN</span>
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-container">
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
                <span>EXPLORAR COLECCIÓN</span>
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
                CONSULTAR WHATSAPP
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
          </motion.div>

          {/* Right Column: Interactive 3D Tilt Stage + CardSwap */}
          {showcaseProducts.length > 0 && (
            <motion.div
              ref={stageRef}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: MOTION_DURATION.slow, delay: 0.08, ease: MOTION_EASE }}
              className="lg:col-span-7 relative order-1 lg:order-2 hero-perspective-stage min-w-0"
              aria-label="Camisetas destacadas"
            >
              {/* Floating Flash Offer Badge */}
              <aside
                aria-label="Envíos a todo el país"
                className="animate-badge-pulse hidden sm:flex absolute top-3 right-3 md:top-5 md:right-5 z-20 text-center flex-col items-center bg-pitch-deep/85 backdrop-blur-md p-3 rounded-lg border border-primary-container/40 shadow-[0_4px_20px_rgba(0,0,0,0.5)]"
              >
                <Zap className="w-4 h-4 text-primary-container fill-current mb-0.5" aria-hidden="true" />
                <span className="text-[9px] font-bold tracking-[0.2em] text-on-surface block uppercase">
                  ENVÍOS A TODO EL PAÍS
                </span>
                <span className="font-condensed text-3xl text-primary-container leading-none my-0.5 block drop-shadow-[0_0_10px_rgba(56,182,255,0.6)]">
                  19 DEPARTAMENTOS
                </span>
                <span className="text-[8px] font-bold tracking-wider text-text-secondary block uppercase">
                  ESTAMPADO OFICIAL Y RETROS
                </span>
              </aside>

              {/* Framed 3D Tilt Stage */}
              <div
                ref={tiltCardRef}
                className="relative w-full rounded-2xl overflow-hidden min-h-[440px] sm:min-h-[520px] lg:min-h-[560px] flex items-center justify-center border border-border-subtle transition-transform duration-200 ease-out will-change-transform [transform-style:preserve-3d]"
              >
                {/* Celeste Night Backdrop */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-tr from-[#070e18] via-[#0d2238] to-[#38b6ff]/25 z-0"
                />

                {/* Pulsing Ambient Glow */}
                <div
                  aria-hidden="true"
                  className="animate-pulse-glow absolute w-[360px] h-[260px] bg-primary-container/25 rounded-full blur-[70px] pointer-events-none z-0"
                />

                {/* 3D Jersey CardSwap */}
                <div className="relative z-10 flex items-center justify-center w-[285px] h-[360px] sm:w-[340px] sm:h-[410px] translate-x-[-10px] sm:translate-x-[-16px] translate-y-[14px]">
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
                              className="w-11 h-11 rounded-xl bg-primary-container text-on-primary flex items-center justify-center hover:bg-surface-tint transition-colors shrink-0"
                            >
                              <ShoppingCart className="w-5 h-5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </CardSwap>
                </div>

                {/* Bottom Fade */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background/90 to-transparent z-10 pointer-events-none"
                />
              </div>
            </motion.div>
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
                Estampado oficial
              </p>
              <p className="text-xs text-text-secondary mt-0.5">
                Nombre, dorsal y parche al instante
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
