'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowRight,
  Shield,
  Truck,
  Palette,
  BadgeCheck,
  ShoppingCart,
  ChevronRight,
  Paintbrush,
  Zap,
  MessageCircle,
  RefreshCw,
  Star,
  Gift,
  History,
  Trash2,
  ChevronLeft,
} from 'lucide-react';
import {
  CATEGORY_BENTO,
  HOME_REVIEWS,
  Product,
  formatUYU,
} from '@/lib/catalog';
import { useStore } from '@/context/StoreContext';
import { NuevaProductCard } from './NuevaProductCard';
import { NuevaJerseyImage } from './NuevaJerseyImage';

type HomeFilterTab =
  | 'todos'
  | 'la-celeste'
  | 'futbol-uruguayo'
  | 'internacionales'
  | 'retro';

const FILTER_TABS: { id: HomeFilterTab; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'la-celeste', label: 'La Celeste' },
  { id: 'futbol-uruguayo', label: 'Fútbol Uruguayo' },
  { id: 'internacionales', label: 'Internacionales' },
  { id: 'retro', label: 'Retro Clásicos' },
];

const CUSTOM_PRESETS = [
  { name: 'SUAREZ', number: '9' },
  { name: 'VALVERDE', number: '15' },
  { name: 'FORLAN', number: '10' },
  { name: 'UGARTE', number: '5' },
];

const EASE_CURVE = [0.22, 1, 0.36, 1] as const;

export function NuevaHomeView({
  products: productsProp,
}: {
  products?: Product[];
} = {}) {
  const {
    products: storeProducts,
    addToCart,
    applyCoupon,
    recentlyViewed,
    recordRecentlyViewed,
    clearRecentlyViewed,
  } = useStore();

  const products = productsProp ?? storeProducts;
  const [activeTab, setActiveTab] = useState<HomeFilterTab>('todos');
  const [heroIndex, setHeroIndex] = useState(0);
  const [customName, setCustomName] = useState('VALVERDE');
  const [customNumber, setCustomNumber] = useState('15');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSent, setNewsletterSent] = useState(false);

  const featuredProducts = useMemo(
    () =>
      [...products]
        .sort((a, b) => {
          const aHasImg = a.image !== '/images/jersey-placeholder.svg' ? 1 : 0;
          const bHasImg = b.image !== '/images/jersey-placeholder.svg' ? 1 : 0;
          return bHasImg - aHasImg;
        })
        .slice(0, 8),
    [products]
  );

  const heroShowcase = useMemo(
    () => featuredProducts.slice(0, 3),
    [featuredProducts]
  );

  const activeHeroProduct = heroShowcase[heroIndex] ?? heroShowcase[0];

  const visibleProducts = useMemo(
    () =>
      activeTab === 'todos'
        ? featuredProducts
        : products.filter((p) => p.categoryTab === activeTab).slice(0, 8),
    [activeTab, featuredProducts, products]
  );

  const retroShowcase = useMemo(
    () =>
      featuredProducts
        .filter((p) => p.edition === 'Retro Histórica')
        .slice(0, 3),
    [featuredProducts]
  );

  const customizerProduct = useMemo(
    () =>
      products.find((p) => p.categoryTab === 'la-celeste') ??
      featuredProducts[0],
    [products, featuredProducts]
  );

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 4),
    [recentlyViewed, products]
  );

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSent(true);
    applyCoupon('GOLTEX10');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col w-full">
        {/* SECTION 1: HERO MATCHDAY STAGE (fits 1280x800) */}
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
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-surface-container text-primary-container text-[13px] font-medium mb-4">
                  Stock disponible en Montevideo
                </span>

                <h1 className="font-display text-[46px] sm:text-[62px] lg:text-[70px] font-extrabold text-text-primary tracking-tight leading-[0.96] mb-4">
                  Sentí la pasión en cada camiseta
                </h1>

                <p className="text-[16px] sm:text-[17px] leading-relaxed text-text-secondary max-w-xl mb-7">
                  Mantos oficiales de La Celeste, clubes uruguayos, reliquias retro y potencias de Europa con estampado al instante.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 w-full sm:w-auto mb-7">
                  <motion.a
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    href="#destacados"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-primary-container text-pitch-deep font-display text-[20px] font-bold rounded-lg hover:bg-surface-tint transition-colors shadow-lg"
                  >
                    <span>Explorar colección</span>
                    <ArrowRight className="w-5 h-5" />
                  </motion.a>
                  <Link
                    href="/catalogo"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-pitch-card border border-border-subtle text-text-primary font-display text-[20px] font-bold rounded-lg hover:bg-pitch-card-hover hover:border-primary-container/50 transition-colors"
                  >
                    <span>Catálogo completo</span>
                    <Shield className="w-5 h-5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full">
                  <div className="flex items-center gap-2.5 p-3 rounded-lg bg-surface-container-low border border-border-subtle/50">
                    <Truck className="w-4 h-4 text-primary-container shrink-0" />
                    <span className="text-[13px] font-medium text-text-secondary">
                      Envíos a todo Uruguay
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 p-3 rounded-lg bg-surface-container-low border border-border-subtle/50">
                    <Palette className="w-4 h-4 text-primary-container shrink-0" />
                    <span className="text-[13px] font-medium text-text-secondary">
                      Estampado oficial
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 p-3 rounded-lg bg-surface-container-low border border-border-subtle/50">
                    <BadgeCheck className="w-4 h-4 text-primary-container shrink-0" />
                    <span className="text-[13px] font-medium text-text-secondary">
                      Cuotas sin interés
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
                  <div className="relative w-full max-w-[430px] aspect-[4/4.6] rounded-2xl overflow-hidden bg-surface-container-low border border-border-subtle/70 shadow-2xl">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeHeroProduct.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.28, ease: EASE_CURVE }}
                        className="w-full h-full relative p-6 pb-24 flex items-center justify-center"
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
                            className="w-full h-full object-contain"
                          />
                        </Link>
                      </motion.div>
                    </AnimatePresence>

                    {/* Top controls for cycling hero jerseys */}
                    {heroShowcase.length > 1 && (
                      <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded-md bg-pitch-deep/85 text-primary-container text-[12px] font-semibold backdrop-blur-md">
                          {activeHeroProduct.club}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            aria-label="Camiseta anterior"
                            onClick={() =>
                              setHeroIndex((i) =>
                                (i - 1 + heroShowcase.length) % heroShowcase.length
                              )
                            }
                            className="w-8 h-8 rounded-full bg-pitch-deep/85 text-text-primary hover:text-primary-container flex items-center justify-center backdrop-blur-md transition-colors"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="Siguiente camiseta"
                            onClick={() =>
                              setHeroIndex((i) => (i + 1) % heroShowcase.length)
                            }
                            className="w-8 h-8 rounded-full bg-pitch-deep/85 text-text-primary hover:text-primary-container flex items-center justify-center backdrop-blur-md transition-colors"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Bottom Action Bar */}
                    <div className="absolute bottom-3.5 left-3.5 right-3.5 z-20 p-3.5 rounded-xl bg-surface-container/95 border border-border-subtle/60 backdrop-blur-md flex items-center justify-between gap-3">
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
                        onClick={() => {
                          recordRecentlyViewed(activeHeroProduct.id);
                          addToCart({
                            productId: activeHeroProduct.id,
                            size: activeHeroProduct.defaultSize,
                            unitBasePrice: activeHeroProduct.priceUYU,
                            openDrawer: true,
                          });
                        }}
                        aria-label={`Agregar ${activeHeroProduct.shortName} al carrito`}
                        className="w-11 h-11 rounded-lg bg-primary-container text-pitch-deep flex items-center justify-center hover:bg-surface-tint transition-colors shrink-0"
                      >
                        <ShoppingCart className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </section>

        {/* SECTION 2: COLECCIONES */}
        <section className="w-full bg-background py-12" id="categorias">
          <div className="max-w-[1360px] mx-auto px-5">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-7">
              <h2 className="font-display text-[38px] sm:text-[46px] font-bold text-text-primary leading-none">
                Elegí tu categoría de juego
              </h2>
              <p className="text-[14px] text-text-secondary max-w-md">
                Desde las glorias de Maracaná y Sudáfrica hasta las camisetas de Peñarol, Nacional y las ligas europeas.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {CATEGORY_BENTO.map((cat) => (
                <motion.div
                  key={cat.id}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2, ease: EASE_CURVE }}
                  className="min-w-0"
                >
                  <Link
                    href={`/catalogo?comp=${cat.filterCompetition}`}
                    className="group relative h-68 rounded-xl overflow-hidden bg-surface-container border border-border-subtle/50 flex flex-col justify-end p-4 shadow-md hover:border-primary-container/50 transition-colors"
                  >
                    <div className="absolute inset-0 overflow-hidden">
                      <NuevaJerseyImage
                        src={cat.image}
                        alt={cat.title}
                        fallbackTitle={cat.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-pitch-deep via-pitch-deep/70 to-transparent" />
                    <div className="relative z-10 flex flex-col">
                      <h3 className="font-display text-[24px] font-semibold text-text-primary leading-tight">
                        {cat.title}
                      </h3>
                      <span className="text-[13px] text-text-secondary mt-1 flex items-center gap-1 group-hover:text-primary-container transition-colors">
                        {cat.subtitle} <ChevronRight className="w-4 h-4" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 3: DESTACADOS CON TABS ANIMADAS */}
        <section className="w-full bg-pitch-deep py-14" id="destacados">
          <div className="max-w-[1360px] mx-auto px-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-9">
              <h2 className="font-display text-[38px] sm:text-[46px] font-bold text-text-primary leading-none">
                Destacados del catálogo
              </h2>

              <div className="flex items-center gap-1.5 overflow-x-auto py-1 no-scrollbar">
                {FILTER_TABS.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative px-4 py-2 rounded-lg text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'text-pitch-deep'
                          : 'bg-surface-container text-text-secondary hover:text-text-primary hover:bg-surface-container-high'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="nueva-active-tab-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-primary-container"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: EASE_CURVE }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
              >
                {visibleProducts.map((product) => (
                  <NuevaProductCard key={product.id} product={product} />
                ))}
              </motion.div>
            </AnimatePresence>

            <div className="mt-8 text-center">
              <Link
                href="/catalogo"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary-container font-display text-[20px] font-bold transition-colors"
              >
                <span>Ver catálogo completo ({products.length} modelos)</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </section>

        {/* SECTION 4: TALLER DE PERSONALIZACIÓN EN VIVO */}
        <section
          className="w-full bg-surface-container-lowest py-16 relative overflow-x-clip"
          id="personalizacion"
        >
          <div className="max-w-[1360px] mx-auto px-5">
            <div className="p-6 sm:p-10 lg:p-12 rounded-2xl bg-pitch-card border border-border-subtle/70 shadow-2xl">
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-10 items-center">
                <div className="flex flex-col items-start min-w-0">
                  <span className="px-3 py-1 rounded-full bg-surface-container text-primary-container text-[12px] font-semibold mb-3">
                    Taller de estampado en Montevideo
                  </span>
                  <h2 className="font-display text-[44px] sm:text-[56px] font-extrabold text-text-primary leading-[0.96] tracking-tight mb-4">
                    Personalizá tu camiseta
                  </h2>
                  <p className="text-[16px] text-text-secondary mb-6 leading-relaxed">
                    Estampado en vinilo termo-transferible de alta densidad con la tipografía oficial del club o selección.
                  </p>

                  {/* Quick presets */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    {CUSTOM_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => {
                          setCustomName(preset.name);
                          setCustomNumber(preset.number);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold border transition-colors ${
                          customName === preset.name && customNumber === preset.number
                            ? 'bg-primary-container text-pitch-deep border-primary-container'
                            : 'bg-surface-container-low text-text-secondary border-border-subtle hover:text-text-primary'
                        }`}
                      >
                        {preset.name} #{preset.number}
                      </button>
                    ))}
                  </div>

                  <p className="font-display text-[22px] text-primary-container font-bold mb-6">
                    Adicional estampado: $ 450 UYU
                  </p>

                  <Link
                    href={`/producto/${customizerProduct?.slug ?? 'uruguay-2026'}?name=${encodeURIComponent(
                      customName.trim().toUpperCase() || 'VALVERDE'
                    )}&number=${encodeURIComponent(customNumber.trim() || '15')}`}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-primary-container text-pitch-deep font-display text-[20px] font-bold hover:bg-surface-tint transition-colors shadow-lg"
                  >
                    <Paintbrush className="w-5 h-5" />
                    <span>Personalizar ahora</span>
                  </Link>
                </div>

                {/* Live Animated Jersey Back Simulator */}
                <div className="flex justify-center min-w-0">
                  <div className="w-full max-w-md p-5 rounded-xl bg-pitch-deep border border-border-subtle/60 shadow-2xl flex flex-col">
                    <div className="relative w-full aspect-[4/4.6] rounded-lg bg-surface-container overflow-hidden flex flex-col items-center justify-center text-center p-4">
                      <NuevaJerseyImage
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuB9IjDiHE8yqJ5VzvkNjlEqtOdyiKsZYM_W2rKJHv1dd8YxdVzOSUiYN33eq6Rbe0tqYuI4olQJA49EcsOUKPew3OX1LvnKK6iMLp0CwCEaDEm4UFOwQtr6sysgOjoiqaw3l0C2tK05BSVZReIs_9_Clcnfe5ViaDf7at8-KHNrzU22wsBuhQvrXFITb3w4uqV-M6brwhuT6dIzaYy0wX-YbgXTtkib4k0713ep1g"
                        alt="Espalda camiseta Uruguay para personalizar"
                        fallbackTitle="Uruguay Espalda"
                        className="absolute inset-0 w-full h-full object-cover opacity-80"
                      />
                      <div className="absolute inset-0 bg-pitch-deep/30 pointer-events-none" />
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`${customName}-${customNumber}`}
                          initial={{ opacity: 0, scale: 0.94 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.94 }}
                          transition={{ duration: 0.18, ease: EASE_CURVE }}
                          className="relative z-10 flex flex-col items-center justify-center select-none"
                        >
                          <span className="font-display text-[36px] sm:text-[44px] uppercase text-text-primary tracking-[0.16em] font-extrabold drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                            {customName.trim().toUpperCase() || 'VALVERDE'}
                          </span>
                          <span className="font-display text-[92px] sm:text-[108px] leading-none text-text-primary font-extrabold drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] -mt-2 tabular-nums">
                            {customNumber.trim() || '15'}
                          </span>
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    <div className="grid grid-cols-3 gap-3 mt-4">
                      <div className="col-span-2">
                        <label
                          htmlFor="nueva-custom-name"
                          className="text-[12px] font-medium text-text-secondary block mb-1"
                        >
                          Nombre o apellido
                        </label>
                        <input
                          id="nueva-custom-name"
                          type="text"
                          maxLength={12}
                          value={customName}
                          onChange={(e) => setCustomName(e.target.value.toUpperCase())}
                          className="w-full bg-surface-container-low text-text-primary uppercase font-display text-[20px] px-3 py-1.5 rounded-lg border border-border-subtle/60"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="nueva-custom-number"
                          className="text-[12px] font-medium text-text-secondary block mb-1"
                        >
                          Dorsal
                        </label>
                        <input
                          id="nueva-custom-number"
                          type="number"
                          min={0}
                          max={99}
                          value={customNumber}
                          onChange={(e) => setCustomNumber(e.target.value.slice(0, 2))}
                          className="w-full bg-surface-container-low text-text-primary font-display text-[20px] text-center px-3 py-1.5 rounded-lg border border-border-subtle/60 tabular-nums"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: COLECCIÓN HISTÓRICA RETRO */}
        {retroShowcase.length > 0 && (
          <section className="w-full bg-background py-14">
            <div className="max-w-[1360px] mx-auto px-5">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
                <h2 className="font-display text-[38px] sm:text-[46px] font-bold text-text-primary leading-none">
                  Colección histórica retro
                </h2>
                <Link
                  href="/catalogo?comp=retro-clasicas"
                  className="font-display text-[20px] text-primary-container hover:text-surface-tint transition-colors flex items-center gap-1.5 font-semibold"
                >
                  <span>Ver todas las retro</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {retroShowcase.map((relic) => (
                  <NuevaProductCard key={relic.id} product={relic} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* SECTION 6: VISTOS RECIENTEMENTE */}
        <section
          className="w-full bg-pitch-deep py-12 border-t border-border-subtle/40"
          id="vistos-recientemente"
        >
          <div className="max-w-[1360px] mx-auto px-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
              <div>
                <h2 className="font-display text-[34px] sm:text-[42px] font-bold text-text-primary leading-none">
                  Vistos recientemente
                </h2>
                <p className="text-[14px] text-text-secondary mt-1.5">
                  Retomá donde dejaste: las últimas camisetas que exploraste.
                </p>
              </div>

              {recentlyViewedProducts.length > 0 && (
                <button
                  type="button"
                  onClick={clearRecentlyViewed}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-secondary hover:text-sale-badge text-[12px] font-semibold transition-colors self-start sm:self-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Limpiar historial</span>
                </button>
              )}
            </div>

            {recentlyViewedProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {recentlyViewedProducts.map((product) => (
                  <NuevaProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="bg-pitch-card border border-border-subtle/60 rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-lg bg-surface-container flex items-center justify-center text-primary-container shrink-0">
                    <History className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-display text-[20px] text-text-primary font-semibold leading-tight">
                      Todavía no exploraste ninguna camiseta
                    </p>
                    <p className="text-[13px] text-text-secondary mt-0.5">
                      Hacé clic en cualquier modelo para guardarlo automáticamente en tu historial.
                    </p>
                  </div>
                </div>
                <Link
                  href="/catalogo"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-primary-container hover:bg-surface-tint text-pitch-deep font-display text-[17px] font-bold transition-colors shrink-0"
                >
                  <span>Explorar catálogo</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* SECTION 7: BENEFICIOS */}
        <section className="w-full bg-background py-12 border-t border-border-subtle/30">
          <div className="max-w-[1360px] mx-auto px-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="p-6 rounded-xl bg-surface-container-low border border-border-subtle/50 flex flex-col items-start">
                <div className="w-11 h-11 rounded-lg bg-surface-container flex items-center justify-center text-primary-container mb-4">
                  <Zap className="w-5 h-5" />
                </div>
                <h3 className="font-display text-[21px] text-text-primary font-semibold mb-1.5">
                  Envíos rápidos 24-48hs
                </h3>
                <p className="text-[14px] text-text-secondary leading-relaxed">
                  Despachos diarios a Montevideo e interior por DAC y Correo Uruguayo con rastreo.
                </p>
              </div>

              <div className="p-6 rounded-xl bg-surface-container-low border border-border-subtle/50 flex flex-col items-start">
                <div className="w-11 h-11 rounded-lg bg-surface-container flex items-center justify-center text-primary-container mb-4">
                  <BadgeCheck className="w-5 h-5" />
                </div>
                <h3 className="font-display text-[21px] text-text-primary font-semibold mb-1.5">
                  Calidad Dry-Fit
                </h3>
                <p className="text-[14px] text-text-secondary leading-relaxed">
                  Tejidos respirables con micro-ventilación deportiva y escudos de alta definición.
                </p>
              </div>

              <div className="p-6 rounded-xl bg-surface-container-low border border-border-subtle/50 flex flex-col items-start">
                <div className="w-11 h-11 rounded-lg bg-surface-container flex items-center justify-center text-primary-container mb-4">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <h3 className="font-display text-[21px] text-text-primary font-semibold mb-1.5">
                  WhatsApp directo
                </h3>
                <p className="text-[14px] text-text-secondary leading-relaxed">
                  Asesoramiento con fotos reales, medidas exactas en centímetros y stock al momento.
                </p>
              </div>

              <div className="p-6 rounded-xl bg-surface-container-low border border-border-subtle/50 flex flex-col items-start">
                <div className="w-11 h-11 rounded-lg bg-surface-container flex items-center justify-center text-primary-container mb-4">
                  <RefreshCw className="w-5 h-5" />
                </div>
                <h3 className="font-display text-[21px] text-text-primary font-semibold mb-1.5">
                  Cambios sin costo
                </h3>
                <p className="text-[14px] text-text-secondary leading-relaxed">
                  Hasta 30 días para cambiar de talle de forma simple en todo Uruguay.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 8: TESTIMONIOS + CLUB GOLTEX */}
        <section className="w-full bg-pitch-deep py-14">
          <div className="max-w-[1360px] mx-auto px-5 space-y-14">
            <div>
              <h2 className="font-display text-[38px] sm:text-[46px] font-bold text-text-primary leading-none mb-8">
                Opiniones de hinchas
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {HOME_REVIEWS.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-6 rounded-xl bg-surface-container border border-border-subtle/50 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-1 text-gold-edition mb-3">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <Star key={i} className="w-4 h-4 fill-gold-edition" />
                        ))}
                      </div>
                      <p className="text-[15px] text-text-primary mb-5 leading-relaxed">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    </div>
                    <div className="flex items-center gap-3 pt-4 border-t border-border-subtle/40">
                      <div className="w-10 h-10 rounded-full bg-surface-container-high overflow-hidden shrink-0">
                        <NuevaJerseyImage
                          src={rev.avatar || ''}
                          alt={rev.author}
                          fallbackTitle={rev.author}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-display text-[19px] text-text-primary font-semibold leading-none">
                          {rev.author}
                        </p>
                        <p className="text-[12px] text-text-muted mt-1">
                          {rev.location}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-8 sm:p-12 rounded-2xl bg-surface-container border border-border-subtle/70 text-center flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-surface-container-high text-primary-container flex items-center justify-center mb-4">
                <Gift className="w-6 h-6" />
              </div>
              <h2 className="font-display text-[40px] sm:text-[52px] font-extrabold text-text-primary leading-none mb-3">
                Sumate al Club Goltex
              </h2>
              <p className="text-[16px] text-text-secondary max-w-xl mb-7 leading-relaxed">
                Suscribite y recibí un 10% OFF en tu primera compra, lanzamientos retro y sorteos mensuales.
              </p>

              <form
                onSubmit={handleNewsletter}
                className="flex flex-col sm:flex-row gap-3 w-full max-w-lg"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Ingresá tu correo electrónico"
                  className="flex-1 bg-surface-container-lowest text-text-primary placeholder:text-text-muted text-[14px] px-4 py-3.5 rounded-lg border border-border-subtle/60"
                />
                <button
                  type="submit"
                  className="px-7 py-3.5 bg-primary-container text-pitch-deep font-display text-[19px] font-bold rounded-lg hover:bg-surface-tint transition-colors shrink-0"
                >
                  Quiero mi 10% OFF
                </button>
              </form>

              {newsletterSent && (
                <div className="text-primary text-[13px] font-semibold mt-4 bg-primary-container/10 px-4 py-2 rounded-lg">
                  Cupón <strong>GOLTEX10</strong> activado en tu bolsa (-$500 UYU).
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}
