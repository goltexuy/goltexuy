'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Heart, ShoppingBag, Check } from 'lucide-react';
import {
  Product,
  JerseySize,
  formatUYU,
  getInstallmentUYU,
} from '@/lib/catalog';
import { useStore } from '@/context/StoreContext';
import { NuevaJerseyImage } from './NuevaJerseyImage';

interface NuevaProductCardProps {
  product: Product;
  variant?: 'home' | 'catalog';
  viewMode?: 'grid' | 'list';
}

export function NuevaProductCard({ product }: NuevaProductCardProps) {
  const { favorites, toggleFavorite, addToCart, recordRecentlyViewed } = useStore();
  const [selectedSize, setSelectedSize] = useState<JerseySize>(product.defaultSize);
  const [justAdded, setJustAdded] = useState(false);
  const isFav = favorites.includes(product.id);

  const badgeClass =
    product.badge?.variant === 'gold'
      ? 'bg-gold-edition text-pitch-deep'
      : product.badge?.variant === 'sale'
        ? 'bg-sale-badge text-text-primary'
        : product.badge?.variant === 'celeste'
          ? 'bg-primary-container text-pitch-deep'
          : 'bg-surface-container-high text-text-primary';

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
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col bg-pitch-card border border-border-subtle/50 rounded-xl overflow-hidden shadow-lg hover:border-primary-container/40 hover:bg-pitch-card-hover transition-colors duration-200"
    >
      <div className="relative w-full aspect-[4/5] bg-surface-container-low overflow-hidden flex items-center justify-center p-4">
        {product.badge && (
          <span
            className={`absolute top-3 left-3 z-10 px-2.5 py-1 rounded-md text-[11px] font-semibold shadow-sm ${badgeClass}`}
          >
            {product.badge.text}
          </span>
        )}
        <button
          type="button"
          onClick={() => toggleFavorite(product.id)}
          title="Guardar en favoritos"
          aria-label={`Favorito ${product.shortName}`}
          className={`absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-pitch-deep/80 flex items-center justify-center backdrop-blur-md transition-colors duration-150 ${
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
          <NuevaJerseyImage
            src={product.image}
            alt={product.shortName}
            fallbackTitle={product.shortName}
            className="w-full h-full object-contain group-hover:scale-[1.04] transition-transform duration-500 ease-out"
          />
        </Link>
      </div>

      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <p
            className={`text-[12px] font-medium mb-1 ${
              product.badge?.variant === 'gold'
                ? 'text-gold-edition'
                : 'text-text-secondary'
            }`}
          >
            {product.club}
          </p>
          <Link
            href={`/producto/${product.slug}`}
            onClick={() => recordRecentlyViewed(product.id)}
          >
            <h3 className="font-display text-[21px] leading-snug text-text-primary group-hover:text-primary-container transition-colors duration-150 line-clamp-2 font-semibold">
              {product.shortName}
            </h3>
          </Link>
        </div>

        <div className="pt-2 border-t border-border-subtle/40 space-y-2.5">
          <div>
            <div className="flex items-baseline justify-between">
              <span className="font-display text-[24px] font-bold text-primary-container tabular-nums">
                {formatUYU(product.priceUYU)}
              </span>
              {product.originalPriceUYU && (
                <span className="text-[12px] text-text-muted line-through tabular-nums">
                  {formatUYU(product.originalPriceUYU)}
                </span>
              )}
            </div>
            <p className="text-[12px] text-text-secondary tabular-nums">
              3 cuotas sin interés de{' '}
              <strong className="text-text-primary font-semibold">
                {formatUYU(getInstallmentUYU(product.priceUYU))}
              </strong>
            </p>
          </div>

          <div className="flex items-center gap-1" role="group" aria-label="Talle">
            {(['S', 'M', 'L', 'XL', 'XXL'] as JerseySize[]).map((sz) => {
              const available = product.sizes.includes(sz);
              const active = selectedSize === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  disabled={!available}
                  onClick={() => setSelectedSize(sz)}
                  className={`flex-1 py-1 rounded text-[11px] font-semibold transition-colors duration-150 ${
                    active
                      ? 'bg-primary-container text-pitch-deep'
                      : available
                        ? 'bg-surface-container text-text-secondary hover:bg-surface-container-high hover:text-text-primary'
                        : 'bg-surface-container/40 text-text-muted/40 cursor-not-allowed'
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={handleQuickAdd}
            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg font-display text-[17px] font-bold tracking-wide transition-colors duration-150 ${
              justAdded
                ? 'bg-primary-container text-pitch-deep'
                : 'bg-surface-container-high text-primary-container hover:bg-primary-container hover:text-pitch-deep'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4" />
                <span>Agregada</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span>Agregar al carrito</span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
