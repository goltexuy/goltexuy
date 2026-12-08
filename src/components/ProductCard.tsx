'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Heart, ShoppingBag, Eye, Star, CreditCard, Check } from 'lucide-react';
import {
  Product,
  JerseySize,
  formatUYU,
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
      <article className="bg-pitch-card border border-border-subtle rounded-xl overflow-hidden flex flex-col sm:flex-row group transition-colors duration-150 hover:bg-pitch-card-hover hover:border-primary-container/40">
        <Link
          href={`/producto/${product.slug}`}
          onClick={() => recordRecentlyViewed(product.id)}
          className="relative w-full sm:w-52 aspect-square sm:aspect-auto sm:h-60 bg-surface-container-low flex items-center justify-center p-4 shrink-0 overflow-hidden"
        >
          {product.badge && (
            <span
              className={`absolute top-3 left-3 z-10 px-2 py-0.5 rounded text-[11px] font-medium ${badgeClass}`}
            >
              {product.badge.text}
            </span>
          )}
          <JerseyImage
            src={product.image}
            alt={product.name}
            fallbackTitle={product.shortName}
            className="w-full h-full object-contain rounded-lg"
          />
        </Link>

        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <span className="text-[13px] font-medium text-primary-container block">
                {product.leagueLabel}
              </span>
              <Link
                href={`/producto/${product.slug}`}
                onClick={() => recordRecentlyViewed(product.id)}
                className="font-display text-2xl text-text-primary leading-tight hover:text-primary-container transition-colors mt-0.5 block text-balance font-medium"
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
                <span className="font-mono text-xl text-text-primary font-medium tabular-nums">
                  {formatUYU(product.priceUYU)}
                </span>
                {product.originalPriceUYU && (
                  <span className="font-mono text-xs text-text-muted line-through tabular-nums">
                    {formatUYU(product.originalPriceUYU)}
                  </span>
                )}
              </div>
              <p className="text-xs text-text-secondary flex items-center gap-1.5 mt-1">
                <CreditCard className="w-4 h-4 stroke-[1.5] text-text-muted" aria-hidden="true" />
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
                      className={`min-w-10 min-h-10 px-2.5 py-2 rounded-lg text-xs font-mono font-medium transition-colors ${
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
                className="min-h-10 px-4 py-2 rounded-lg bg-primary-container hover:bg-primary text-pitch-deep text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ds-press"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                    <span>Agregada</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                    <span>Comprar</span>
                  </>
                )}
              </button>
              <Link
                href={`/producto/${product.slug}`}
                onClick={() => recordRecentlyViewed(product.id)}
                aria-label={`Ver detalles de ${product.shortName}`}
                title="Ver detalles"
                className="w-10 h-10 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors shrink-0"
              >
                <Eye className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  if (variant === 'catalog') {
    return (
      <article className="bg-pitch-card border border-border-subtle rounded-xl overflow-hidden flex flex-col group transition-colors duration-150 hover:border-primary-container/40 hover:bg-pitch-card-hover">
        {/* Image Vessel */}
        <div className="relative w-full aspect-[4/5] bg-surface-container-low/70 flex items-center justify-center p-4 overflow-hidden">
          <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
            {product.badge && (
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-medium ${badgeClass}`}
              >
                {product.badge.text}
              </span>
            )}
            {product.secondaryBadge && (
              <span className="bg-sale-badge-strong text-white text-[11px] px-2 py-0.5 rounded font-medium">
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
            className={`absolute top-3 right-3 w-10 h-10 rounded-lg bg-pitch-deep/85 border border-border-subtle hover:bg-pitch-deep flex items-center justify-center transition-colors z-10 ${
              isFav ? 'text-favorite-accent' : 'text-text-secondary hover:text-favorite-accent'
            }`}
          >
            <Heart className={`w-4 h-4 stroke-[1.5] ${isFav ? 'fill-favorite-accent' : ''}`} aria-hidden="true" />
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
              className="w-full h-full object-contain rounded-lg"
            />
          </Link>
        </div>

        {/* Card Body */}
        <div className="p-4 flex flex-col flex-1 justify-between gap-3">
          <div>
            <span
              className={`text-xs font-medium block ${
                product.badge?.variant === 'gold' ? 'text-gold-edition' : 'text-text-secondary'
              }`}
            >
              {product.leagueLabel}
            </span>
            <h2 className="font-display text-xl text-text-primary leading-tight hover:text-primary-container transition-colors mt-0.5 line-clamp-2 font-medium text-balance">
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
              <span className="font-mono text-xs text-text-secondary ml-1 tabular-nums">
                ({product.reviewCount})
              </span>
            </div>
          </div>

          <div className="pt-2.5 border-t border-border-subtle space-y-2.5">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-lg text-text-primary font-medium tabular-nums">
                  {formatUYU(product.priceUYU)}
                </span>
                {product.originalPriceUYU && (
                  <span className="font-mono text-xs text-text-muted line-through tabular-nums">
                    {formatUYU(product.originalPriceUYU)}
                  </span>
                )}
              </div>
              <p className="text-xs text-text-secondary flex items-center gap-1.5 mt-0.5">
                <CreditCard className="w-4 h-4 stroke-[1.5] text-text-muted" aria-hidden="true" />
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
                    className={`flex-1 min-w-10 min-h-10 px-1.5 py-2 rounded-lg text-xs font-mono font-medium transition-colors ${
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
                className={`flex-1 min-h-10 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors ds-press ${
                  justAdded
                    ? 'bg-primary text-pitch-deep'
                    : 'bg-primary-container hover:bg-primary text-pitch-deep'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                    <span>Agregada</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                    <span>Comprar</span>
                  </>
                )}
              </button>
              <Link
                href={`/producto/${product.slug}`}
                onClick={() => recordRecentlyViewed(product.id)}
                aria-label={`Ver detalles de ${product.shortName}`}
                title="Ver detalles"
                className="w-10 h-10 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors shrink-0"
              >
                <Eye className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  // Default Home Showcase Card
  return (
    <article className="group flex flex-col bg-pitch-card border border-border-subtle rounded-xl overflow-hidden transition-colors duration-150 hover:border-primary-container/40 hover:bg-pitch-card-hover">
      <div className="relative w-full aspect-[4/5] bg-surface-container-low overflow-hidden flex items-center justify-center p-4">
        {product.badge && (
          <span
            className={`absolute top-3 left-3 z-10 px-2 py-0.5 rounded text-[11px] font-medium ${badgeClass}`}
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
          className={`absolute top-3 right-3 z-10 w-10 h-10 rounded-lg bg-pitch-deep/85 border border-border-subtle flex items-center justify-center transition-colors ${
            isFav ? 'text-favorite-accent' : 'text-text-secondary hover:text-favorite-accent'
          }`}
        >
          <Heart className={`w-4 h-4 stroke-[1.5] ${isFav ? 'fill-favorite-accent' : ''}`} aria-hidden="true" />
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
            className="w-full h-full object-contain rounded-lg"
          />
        </Link>
      </div>

      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <p
              className={`text-xs font-medium truncate ${
                product.badge?.variant === 'gold' ? 'text-gold-edition' : 'text-text-secondary'
              }`}
            >
              {product.club}
            </p>
            {product.edition && (
              <span className="text-[11px] font-mono text-text-muted shrink-0">
                {product.edition}
              </span>
            )}
          </div>
          <Link href={`/producto/${product.slug}`} onClick={() => recordRecentlyViewed(product.id)}>
            <h3 className="font-display text-xl leading-snug text-text-primary group-hover:text-primary-container transition-colors line-clamp-2 font-medium text-balance">
              {product.shortName}
            </h3>
          </Link>
        </div>

        <div className="pt-2.5 border-t border-border-subtle space-y-2.5">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-lg font-medium text-text-primary tabular-nums">
                {formatUYU(product.priceUYU)}
              </span>
              {product.originalPriceUYU && (
                <span className="font-mono text-xs text-text-muted line-through tabular-nums">
                  {formatUYU(product.originalPriceUYU)}
                </span>
              )}
            </div>
            <p className="text-xs text-text-secondary mt-0.5">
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
                  className={`flex-1 min-w-10 min-h-10 px-1.5 py-2 rounded-lg text-xs font-mono font-medium transition-colors ${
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
            className={`w-full min-h-10 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ds-press ${
              justAdded
                ? 'bg-primary-container text-pitch-deep'
                : 'bg-surface-container-high text-text-primary hover:bg-primary-container hover:text-pitch-deep'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4 stroke-[1.5] shrink-0" aria-hidden="true" />
                <span>Agregada</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4 stroke-[1.5] shrink-0" aria-hidden="true" />
                <span>Agregar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
