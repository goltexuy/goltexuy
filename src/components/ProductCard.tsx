'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { Heart, ShoppingBag, Eye, Star, CreditCard, Check } from 'lucide-react';
import { MOTION_DURATION, MOTION_EASE } from '@/lib/motion';
import {
  Product,
  JerseySize,
  formatUYU,
  formatUYUShort,
} from '@/lib/catalog';
import { useStore } from '@/context/StoreContext';
import { JerseyImage } from './JerseyImage';
import {
  DEFAULT_JERSEY_SIZES,
  buildQuickAddCustomization,
  getProductBadgeClass,
} from '@/lib/product-card-utils';

interface ProductCardProps {
  product: Product;
  variant?: 'home' | 'catalog';
  viewMode?: 'grid' | 'list';
}

export function ProductCard({
  product,
  variant = 'home',
  viewMode = 'grid',
}: ProductCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const { favorites, toggleFavorite, addToCart, recordRecentlyViewed } = useStore();
  const [sizeSelection, setSizeSelection] = useState<{
    productId: string;
    size: JerseySize;
  }>({ productId: product.id, size: product.defaultSize });
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef<number | null>(null);
  const isFav = favorites.includes(product.id);

  const selectedSize =
    sizeSelection.productId === product.id
      ? sizeSelection.size
      : product.defaultSize;
  const availableSizes = product.sizes.length > 0 ? product.sizes : DEFAULT_JERSEY_SIZES;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const badgeClass = getProductBadgeClass(product.badge?.variant);

  const handleQuickAdd = () => {
    recordRecentlyViewed(product.id);
    addToCart({
      productId: product.id,
      product,
      size: selectedSize,
      unitBasePrice: product.priceUYU,
      customization: buildQuickAddCustomization(product),
      openDrawer: true,
    });
    setJustAdded(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setJustAdded(false), 1200);
  };

  if (variant === 'catalog' && viewMode === 'list') {
    return (
      <article className="bg-pitch-card border border-border-subtle/50 rounded-2xl overflow-hidden flex flex-col sm:flex-row group transition-colors duration-200 hover:bg-pitch-card-hover hover:border-primary-container/40 shadow-lg">
        <Link
          href={`/producto/${product.slug}`}
          onClick={() => recordRecentlyViewed(product.id)}
          className="relative w-full sm:w-52 aspect-[4/5] sm:aspect-auto sm:h-60 bg-gradient-to-b from-surface-container-high/40 to-pitch-card flex items-center justify-center p-4 shrink-0 overflow-hidden"
        >
          {product.badge && (
            <span
              className={`absolute top-3 left-3 z-10 px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wide shadow ${badgeClass}`}
            >
              {product.badge.text}
            </span>
          )}
          <JerseyImage
            src={product.image}
            alt={product.name}
            fallbackTitle={product.shortName}
            className="w-full h-full object-contain rounded-lg group-hover:scale-105 transition-transform duration-500 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </Link>

        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary-container block">
                {product.leagueLabel}
              </span>
              <Link
                href={`/producto/${product.slug}`}
                onClick={() => recordRecentlyViewed(product.id)}
                className="font-display text-[24px] text-text-primary leading-tight hover:text-primary-container transition-colors mt-0.5 block text-balance font-semibold"
              >
                {product.name}
              </Link>
              <p className="text-[13px] text-text-secondary mt-1.5 line-clamp-2 text-pretty">
                {product.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleFavorite(product.id)}
              title={isFav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
              aria-label={
                isFav
                  ? `Quitar ${product.shortName} de favoritos`
                  : `Guardar ${product.shortName} en favoritos`
              }
              aria-pressed={isFav}
              className={`w-10 h-10 rounded-full bg-pitch-deep/80 border border-border-subtle/60 flex items-center justify-center transition-colors shrink-0 ${
                isFav ? 'text-favorite-accent' : 'text-text-secondary hover:text-favorite-accent'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-favorite-accent' : ''}`} aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-border-subtle/40">
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-[26px] text-primary-container font-bold tabular-nums">
                  {formatUYUShort(product.priceUYU)} UYU
                </span>
                {product.originalPriceUYU && (
                  <span className="text-[13px] text-text-secondary/80 line-through tabular-nums">
                    {formatUYUShort(product.originalPriceUYU)} UYU
                  </span>
                )}
              </div>
              <p className="text-[12px] text-text-secondary flex items-center gap-1">
                <CreditCard className="w-3.5 h-3.5 text-primary-container" aria-hidden="true" />
                Transferencia, Mercado Pago o Efectivo · Stock por WhatsApp
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Talle">
                {availableSizes.map((sz) => {
                  const active = selectedSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSizeSelection({ productId: product.id, size: sz })}
                      className={`min-w-[38px] min-h-10 px-2.5 py-2 rounded-lg text-[12px] font-bold transition-colors ${
                        active
                          ? 'bg-primary-container text-pitch-deep'
                          : 'bg-surface-container text-text-secondary hover:text-text-primary hover:bg-surface-container-high'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={handleQuickAdd}
                className="min-h-10 px-4 py-2 rounded-xl bg-primary-container hover:bg-surface-tint text-pitch-deep font-display text-[17px] font-bold tracking-wide flex items-center gap-1.5 transition-colors shadow whitespace-nowrap shrink-0"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Agregada</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    <span>Comprar</span>
                  </>
                )}
              </button>
              <Link
                href={`/producto/${product.slug}`}
                onClick={() => recordRecentlyViewed(product.id)}
                aria-label={`Ver detalles de ${product.shortName}`}
                title="Ver Detalles Oficiales"
                className="w-10 h-10 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors shrink-0"
              >
                <Eye className="w-5 h-5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  if (variant === 'catalog') {
    return (
      <article className="bg-pitch-card border border-border-subtle/50 rounded-2xl overflow-hidden flex flex-col group transition-colors duration-200 hover:border-primary-container/40 hover:bg-pitch-card-hover shadow-lg">
        {/* Image Vessel */}
        <div className="relative w-full aspect-[4/5] bg-gradient-to-b from-surface-container-high/40 to-pitch-card flex items-center justify-center p-4 overflow-hidden">
          <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
            {product.badge && (
              <span
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wide shadow ${badgeClass}`}
              >
                {product.badge.text}
              </span>
            )}
            {product.secondaryBadge && (
              <span className="bg-sale-badge-strong text-white text-[10px] px-2.5 py-0.5 rounded-md font-bold tracking-wide shadow">
                {product.secondaryBadge}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => toggleFavorite(product.id)}
            title={isFav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
            aria-label={
              isFav
                ? `Quitar ${product.shortName} de favoritos`
                : `Guardar ${product.shortName} en favoritos`
            }
            aria-pressed={isFav}
            className={`absolute top-3 right-3 w-10 h-10 rounded-full bg-pitch-deep/85 border border-border-subtle/60 hover:bg-pitch-deep flex items-center justify-center backdrop-blur-md transition-colors z-10 ${
              isFav ? 'text-favorite-accent' : 'text-text-secondary hover:text-favorite-accent'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-favorite-accent' : ''}`} aria-hidden="true" />
          </button>

          <Link
            href={`/producto/${product.slug}`}
            onClick={() => recordRecentlyViewed(product.id)}
            className="w-full h-full flex items-center justify-center"
          >
            <JerseyImage
              src={product.image}
              alt={product.name}
              fallbackTitle={product.shortName}
              className="w-full h-full object-contain rounded-lg group-hover:scale-105 transition-transform duration-500 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          </Link>
        </div>

        {/* Card Body */}
        <div className="p-4 flex flex-col flex-1 justify-between gap-3 bg-pitch-card">
          <div>
            <span
              className={`text-[11px] uppercase font-bold tracking-wider block ${
                product.badge?.variant === 'gold' ? 'text-gold-edition' : 'text-primary-container'
              }`}
            >
              {product.leagueLabel}
            </span>
            <h2 className="font-display text-[20px] text-text-primary leading-tight hover:text-primary-container transition-colors mt-0.5 line-clamp-2 font-semibold text-balance">
              <Link href={`/producto/${product.slug}`} onClick={() => recordRecentlyViewed(product.id)}>
                {product.name}
              </Link>
            </h2>
            <div
              role="img"
              aria-label={`Calificación ${product.rating} de 5 estrellas, ${product.reviewCount} reseñas`}
              className="flex items-center gap-1 mt-1.5 text-gold-edition"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  aria-hidden="true"
                  className={`w-3.5 h-3.5 ${
                    n <= Math.round(product.rating) ? 'fill-gold-edition' : 'opacity-40'
                  }`}
                />
              ))}
              <span className="text-[11px] text-text-secondary ml-1 tabular-nums">
                ({product.reviewCount})
              </span>
            </div>
          </div>

          <div className="pt-2 border-t border-border-subtle/40 space-y-2.5">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-[24px] text-primary-container font-bold tabular-nums">
                  {formatUYUShort(product.priceUYU)} UYU
                </span>
                {product.originalPriceUYU && (
                  <span className="text-[13px] text-text-secondary/80 line-through tabular-nums">
                    {formatUYUShort(product.originalPriceUYU)} UYU
                  </span>
                )}
              </div>
              <p className="text-[12px] text-text-secondary flex items-center gap-1 mt-0.5">
                <CreditCard className="w-3.5 h-3.5 text-primary-container" aria-hidden="true" />
                Transferencia, Mercado Pago o Efectivo
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Talle">
              {availableSizes.map((sz) => {
                const active = selectedSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSizeSelection({ productId: product.id, size: sz })}
                    className={`flex-1 min-w-[36px] min-h-10 px-1.5 py-2 rounded-lg text-[12px] font-semibold transition-colors ${
                      active
                        ? 'bg-primary-container text-pitch-deep'
                        : 'bg-surface-container text-text-secondary hover:bg-surface-container-high hover:text-text-primary'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={handleQuickAdd}
                className={`flex-1 min-h-11 py-2 rounded-xl font-display text-[18px] font-bold tracking-wide flex items-center justify-center gap-1.5 transition-colors shadow ${
                  justAdded
                    ? 'bg-surface-tint text-pitch-deep'
                    : 'bg-primary-container hover:bg-surface-tint text-pitch-deep'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Agregada</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    <span>Comprar</span>
                  </>
                )}
              </button>
              <Link
                href={`/producto/${product.slug}`}
                onClick={() => recordRecentlyViewed(product.id)}
                aria-label={`Ver detalles de ${product.shortName}`}
                title="Ver Detalles Oficiales"
                className="w-11 h-11 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors shrink-0"
              >
                <Eye className="w-5 h-5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  // Default Home Showcase Card
  return (
    <motion.article
      whileHover={shouldReduceMotion ? undefined : { y: -4 }}
      transition={{ duration: MOTION_DURATION.base, ease: MOTION_EASE }}
      className="group flex flex-col bg-pitch-card border border-border-subtle/50 rounded-2xl overflow-hidden shadow-lg transition-colors duration-200 hover:border-primary-container/40 hover:bg-pitch-card-hover"
    >
      <div className="relative w-full aspect-[4/5] bg-surface-container-low overflow-hidden flex items-center justify-center p-4">
        {product.badge && (
          <span
            className={`absolute top-3 left-3 z-10 px-2.5 py-1 rounded-md text-[11px] font-bold shadow ${badgeClass}`}
          >
            {product.badge.text}
          </span>
        )}
        <button
          type="button"
          onClick={() => toggleFavorite(product.id)}
          title={isFav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
          aria-label={
            isFav
              ? `Quitar ${product.shortName} de favoritos`
              : `Guardar ${product.shortName} en favoritos`
          }
          aria-pressed={isFav}
          className={`absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-pitch-deep/85 border border-border-subtle/60 flex items-center justify-center backdrop-blur-md transition-colors ${
            isFav ? 'text-favorite-accent' : 'text-text-secondary hover:text-favorite-accent'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFav ? 'fill-favorite-accent' : ''}`} aria-hidden="true" />
        </button>

        <Link
          href={`/producto/${product.slug}`}
          onClick={() => recordRecentlyViewed(product.id)}
          className="w-full h-full flex items-center justify-center"
        >
          <JerseyImage
            src={product.image}
            alt={product.shortName}
            fallbackTitle={product.shortName}
            className="w-full h-full object-contain rounded-lg group-hover:scale-105 transition-transform duration-500 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </Link>
      </div>

      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <p
              className={`text-[12px] font-medium truncate ${
                product.badge?.variant === 'gold' ? 'text-gold-edition' : 'text-text-secondary'
              }`}
            >
              {product.club}
            </p>
            {product.edition && (
              <span className="text-[11px] font-medium text-text-secondary shrink-0">
                {product.edition}
              </span>
            )}
          </div>
          <Link href={`/producto/${product.slug}`} onClick={() => recordRecentlyViewed(product.id)}>
            <h3 className="font-display text-[21px] leading-snug text-text-primary group-hover:text-primary-container transition-colors line-clamp-2 font-semibold text-balance">
              {product.shortName}
            </h3>
          </Link>
        </div>

        <div className="pt-2.5 border-t border-border-subtle/40 space-y-2.5">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-[24px] font-bold text-primary-container tabular-nums">
                {formatUYU(product.priceUYU)}
              </span>
              {product.originalPriceUYU && (
                <span className="text-[12px] text-text-secondary/80 line-through tabular-nums">
                  {formatUYU(product.originalPriceUYU)}
                </span>
              )}
            </div>
            <p className="text-[12px] text-text-secondary">
              Transferencia, Mercado Pago o Efectivo · Stock por WhatsApp
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Talle">
            {availableSizes.map((sz) => {
              const active = selectedSize === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSizeSelection({ productId: product.id, size: sz })}
                  className={`flex-1 min-w-[36px] min-h-10 px-1.5 py-2 rounded-lg text-[12px] font-semibold transition-colors ${
                    active
                      ? 'bg-primary-container text-pitch-deep'
                      : 'bg-surface-container text-text-secondary hover:bg-surface-container-high hover:text-text-primary'
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            className={`w-full min-h-11 flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-display text-[17px] font-bold tracking-wide transition-colors shadow-sm ${
              justAdded
                ? 'bg-primary-container text-pitch-deep'
                : 'bg-surface-container-high text-primary-container hover:bg-primary-container hover:text-pitch-deep'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Agregada</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>Agregar al carrito</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
