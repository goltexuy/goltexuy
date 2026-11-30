'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Heart, ShoppingBag, Eye, Star, CreditCard } from 'lucide-react';
import {
  Product,
  JerseySize,
  formatUYU,
  formatUYUShort,
  getInstallmentUYU,
} from '@/lib/catalog';
import { useStore } from '@/context/StoreContext';
import { JerseyImage } from './JerseyImage';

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
  const [selectedSize, setSelectedSize] = useState<JerseySize>(product.defaultSize);
  const isFav = favorites.includes(product.id);

  const badgeClass =
    product.badge?.variant === 'gold'
      ? 'bg-gold-edition text-pitch-deep'
      : product.badge?.variant === 'sale'
        ? 'bg-sale-badge text-text-primary'
        : product.badge?.variant === 'celeste'
          ? 'bg-primary-container text-pitch-deep'
          : 'bg-surface-container text-text-primary';

  const handleQuickAdd = () => {
    recordRecentlyViewed(product.id);
    addToCart({
      productId: product.id,
      size: selectedSize,
      customization: product.playerPreset
        ? {
            dorsalEnabled: true,
            playerName: product.playerPreset.name,
            playerNumber: product.playerPreset.number,
            copaPatch: false,
          }
        : undefined,
      openDrawer: true,
    });
  };

  if (variant === 'catalog' && viewMode === 'list') {
    return (
      <article className="bg-pitch-card rounded-lg overflow-hidden flex flex-col sm:flex-row group transition-all duration-300 hover:bg-pitch-card-hover shadow-lg">
        <Link
          href={`/producto/${product.slug}`}
          onClick={() => recordRecentlyViewed(product.id)}
          className="relative w-full sm:w-52 aspect-[4/5] sm:aspect-auto sm:h-56 bg-gradient-to-b from-surface-container-high/40 to-pitch-card flex items-center justify-center p-4 shrink-0 overflow-hidden"
        >
          {product.badge && (
            <span
              className={`absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider shadow ${badgeClass}`}
            >
              {product.badge.text}
            </span>
          )}
          <JerseyImage
            src={product.image}
            alt={product.name}
            fallbackTitle={product.shortName}
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary-container block">
                {product.leagueLabel}
              </span>
              <Link
                href={`/producto/${product.slug}`}
                onClick={() => recordRecentlyViewed(product.id)}
                className="font-display text-[24px] uppercase text-text-primary leading-tight hover:text-primary-container transition-colors mt-0.5 block"
              >
                {product.name}
              </Link>
              <p className="text-[13px] text-text-secondary mt-1.5 line-clamp-2">
                {product.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleFavorite(product.id)}
              title="Guardar en favoritos"
              className={`w-9 h-9 rounded-full bg-pitch-deep/70 flex items-center justify-center transition-colors shrink-0 ${
                isFav ? 'text-sale-badge' : 'text-text-muted hover:text-sale-badge'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-sale-badge' : ''}`} />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border-subtle/40">
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-[26px] text-primary-container font-bold tabular-nums">
                  {formatUYUShort(product.priceUYU)} UYU
                </span>
                {product.originalPriceUYU && (
                  <span className="text-[13px] text-text-muted line-through tabular-nums">
                    {formatUYUShort(product.originalPriceUYU)} UYU
                  </span>
                )}
              </div>
              <p className="text-[11px] text-secondary flex items-center gap-1 tabular-nums">
                <CreditCard className="w-3.5 h-3.5" />
                3 cuotas de {formatUYUShort(getInstallmentUYU(product.priceUYU))} sin interés
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors ${
                      selectedSize === sz
                        ? 'bg-primary-container text-pitch-deep'
                        : 'bg-surface-container text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleQuickAdd}
                className="px-4 py-2 rounded bg-primary-container hover:bg-surface-tint text-pitch-deep font-display text-[17px] uppercase font-bold tracking-wide flex items-center gap-1.5 transition-colors shadow whitespace-nowrap shrink-0"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Comprar</span>
              </button>
              <Link
                href={`/producto/${product.slug}`}
                onClick={() => recordRecentlyViewed(product.id)}
                className="p-2 rounded bg-surface-container-high hover:bg-surface-container-highest text-text-secondary hover:text-text-primary transition-colors"
                title="Ver Detalles Oficiales"
              >
                <Eye className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  if (variant === 'catalog') {
    return (
      <article className="bg-pitch-card rounded-lg overflow-hidden flex flex-col group transition-all duration-300 hover:shadow-xl hover:shadow-celeste-glow/20">
        {/* Image Vessel */}
        <div className="relative w-full aspect-[4/5] bg-gradient-to-b from-surface-container-high/40 to-pitch-card flex items-center justify-center p-4 overflow-hidden">
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
            {product.badge && (
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider shadow ${badgeClass}`}
              >
                {product.badge.text}
              </span>
            )}
            {product.secondaryBadge && (
              <span className="bg-sale-badge text-text-primary text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                {product.secondaryBadge}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => toggleFavorite(product.id)}
            title="Guardar en favoritos"
            aria-label={`Favorito ${product.shortName}`}
            className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-pitch-deep/75 hover:bg-pitch-deep flex items-center justify-center transition-colors z-10 ${
              isFav ? 'text-sale-badge' : 'text-text-muted hover:text-sale-badge'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-sale-badge' : ''}`} />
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
              className="w-full h-full object-contain transform group-hover:scale-105 transition-transform duration-500"
            />
          </Link>

          {/* Quick Size Overlay On Hover */}
          <div className="absolute bottom-2 inset-x-2 bg-pitch-deep/90 backdrop-blur-sm px-2 py-1.5 rounded flex items-center justify-around opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
            <span className="text-[10px] font-bold text-text-muted uppercase">Talles:</span>
            {product.sizes.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setSelectedSize(sz)}
                className={`text-[11px] font-bold cursor-pointer px-1 transition-colors ${
                  selectedSize === sz
                    ? 'text-primary-container underline'
                    : 'text-text-primary hover:text-primary-container'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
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
            <h2 className="font-display text-[20px] uppercase text-text-primary leading-tight hover:text-primary-container transition-colors mt-0.5 line-clamp-2">
              <Link href={`/producto/${product.slug}`} onClick={() => recordRecentlyViewed(product.id)}>
                {product.name}
              </Link>
            </h2>
            <div className="flex items-center gap-1 mt-1.5 text-gold-edition">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`w-3.5 h-3.5 ${
                    n <= Math.round(product.rating) ? 'fill-gold-edition' : 'opacity-40'
                  }`}
                />
              ))}
              <span className="text-[11px] text-text-muted ml-1 tabular-nums">
                ({product.reviewCount} reseñas)
              </span>
            </div>
          </div>

          <div className="pt-1">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[24px] text-primary-container font-bold tabular-nums">
                {formatUYUShort(product.priceUYU)} UYU
              </span>
              {product.originalPriceUYU && (
                <span className="text-[13px] text-text-muted line-through tabular-nums">
                  {formatUYUShort(product.originalPriceUYU)} UYU
                </span>
              )}
            </div>
            <p className="text-[11px] text-secondary flex items-center gap-1 mt-0.5 tabular-nums">
              <CreditCard className="w-3.5 h-3.5" />
              3 cuotas de {formatUYUShort(getInstallmentUYU(product.priceUYU))} sin interés
            </p>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleQuickAdd}
              className="flex-1 py-2 rounded bg-primary-container hover:bg-tertiary-container text-on-primary-container font-display text-[18px] uppercase font-bold tracking-wide flex items-center justify-center gap-1.5 transition-colors shadow"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Comprar</span>
            </button>
            <Link
              href={`/producto/${product.slug}`}
              onClick={() => recordRecentlyViewed(product.id)}
              title="Ver Detalles Oficiales"
              className="p-2 rounded bg-surface-container-high hover:bg-surface-container-highest text-text-secondary hover:text-text-primary transition-colors"
            >
              <Eye className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  // Default Home Showcase Card (Matches Goltex.uy_-_Tienda_Principal.html)
  return (
    <div className="group flex flex-col bg-pitch-card rounded-lg overflow-hidden shadow-lg transition-all duration-300 hover:bg-pitch-card-hover hover:shadow-2xl">
      <div className="relative w-full aspect-[4/5] bg-surface-container-low overflow-hidden flex items-center justify-center p-4">
        {product.badge && (
          <span
            className={`absolute top-2.5 left-2.5 z-10 px-2.5 py-1 rounded text-[10px] font-bold uppercase shadow ${badgeClass}`}
          >
            {product.badge.text}
          </span>
        )}
        <button
          type="button"
          onClick={() => toggleFavorite(product.id)}
          title="Favoritos"
          aria-label={`Favorito ${product.shortName}`}
          className={`absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-pitch-deep/75 flex items-center justify-center backdrop-blur-md transition-colors ${
            isFav ? 'text-sale-badge' : 'text-text-secondary hover:text-sale-badge'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFav ? 'fill-sale-badge' : ''}`} />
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
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
          />
        </Link>
      </div>

      <div className="p-4 flex flex-col flex-1 justify-between">
        <div>
          <p
            className={`text-[11px] font-bold uppercase tracking-[0.06em] mb-1 ${
              product.badge?.variant === 'gold' ? 'text-gold-edition' : 'text-text-secondary'
            }`}
          >
            {product.leagueLabel}
          </p>
          <Link href={`/producto/${product.slug}`} onClick={() => recordRecentlyViewed(product.id)}>
            <h3 className="font-display text-[20px] leading-snug uppercase text-text-primary group-hover:text-primary-container transition-colors line-clamp-2 font-semibold">
              {product.shortName}
            </h3>
          </Link>
        </div>

        <div className="mt-4 pt-1">
          <div className="flex items-baseline justify-between mb-1">
            <span className="font-display text-[24px] font-bold text-primary-container tabular-nums">
              {formatUYU(product.priceUYU)}
            </span>
            {product.originalPriceUYU && (
              <span className="text-[13px] text-text-muted line-through tabular-nums">
                {formatUYU(product.originalPriceUYU)}
              </span>
            )}
          </div>
          <p className="text-[11px] text-text-secondary mb-2.5 tabular-nums">
            3 cuotas sin recargo de{' '}
            <strong className="text-text-primary">
              {formatUYU(getInstallmentUYU(product.priceUYU))}
            </strong>
          </p>

          {/* Quick Size Selector Row */}
          <div className="flex items-center gap-1 mb-2.5">
            {(['S', 'M', 'L', 'XL', 'XXL'] as JerseySize[]).map((sz) => {
              const available = product.sizes.includes(sz);
              const active = selectedSize === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  disabled={!available}
                  onClick={() => setSelectedSize(sz)}
                  className={`flex-1 py-1 rounded text-[11px] transition-colors ${
                    active
                      ? 'bg-primary-container text-pitch-deep font-bold'
                      : available
                        ? 'bg-surface-container text-text-secondary hover:bg-primary-container hover:text-pitch-deep font-semibold'
                        : 'bg-surface-container/40 text-text-muted/40 cursor-not-allowed'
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
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded bg-surface-container-high text-primary-container hover:bg-primary-container hover:text-pitch-deep font-display text-[18px] uppercase tracking-wide font-bold transition-all shadow-sm"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Agregar al Carrito</span>
          </button>
        </div>
      </div>
    </div>
  );
}
