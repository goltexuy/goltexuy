'use client';

import React, { useEffect, useRef, useState } from 'react';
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
}

const DEFAULT_SIZES: JerseySize[] = ['S', 'M', 'L', 'XL', 'XXL'];

export function NuevaProductCard({ product }: NuevaProductCardProps) {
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
  const availableSizes = product.sizes.length > 0 ? product.sizes : DEFAULT_SIZES;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const badgeClass =
    product.badge?.variant === 'gold'
      ? 'bg-gold-edition text-pitch-deep'
      : product.badge?.variant === 'sale'
        ? 'bg-[#be123c] text-white'
        : product.badge?.variant === 'celeste'
          ? 'bg-primary-container text-pitch-deep'
          : 'bg-surface-container-high text-text-primary border border-border-subtle/60';

  const handleQuickAdd = () => {
    recordRecentlyViewed(product.id);
    addToCart({
      productId: product.id,
      size: selectedSize,
      unitBasePrice: product.priceUYU,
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
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col bg-pitch-card border border-border-subtle/50 rounded-2xl overflow-hidden shadow-lg hover:border-primary-container/40 hover:bg-pitch-card-hover transition-colors duration-200"
    >
      <div className="relative w-full aspect-[4/5] bg-surface-container-low overflow-hidden flex items-center justify-center p-4">
        {product.badge && (
          <span
            className={`absolute top-3 left-3 z-10 px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wide shadow-sm ${badgeClass}`}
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
          className={`absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-pitch-deep/85 border border-border-subtle/60 flex items-center justify-center backdrop-blur-md transition-colors duration-150 ${
            isFav ? 'text-[#ff4d6d]' : 'text-text-secondary hover:text-[#ff4d6d]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFav ? 'fill-[#ff4d6d]' : ''}`} aria-hidden="true" />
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
            className="w-full h-full object-contain rounded-lg group-hover:scale-[1.04] transition-transform duration-500 ease-out motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </Link>
      </div>

      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <p
              className={`text-[12px] font-medium truncate ${
                product.badge?.variant === 'gold'
                  ? 'text-gold-edition'
                  : 'text-text-secondary'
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
          <Link
            href={`/producto/${product.slug}`}
            onClick={() => recordRecentlyViewed(product.id)}
          >
            <h3 className="font-display text-[21px] leading-snug text-text-primary group-hover:text-primary-container transition-colors duration-150 line-clamp-2 font-semibold text-balance">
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
            <p className="text-[12px] text-text-secondary tabular-nums">
              3 cuotas sin interés de{' '}
              <strong className="text-text-primary font-semibold">
                {formatUYU(getInstallmentUYU(product.priceUYU))}
              </strong>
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
                  onClick={() =>
                    setSizeSelection({ productId: product.id, size: sz })
                  }
                  className={`flex-1 min-w-[36px] min-h-10 px-1.5 py-2 rounded-lg text-[12px] font-semibold transition-colors duration-150 ${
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

          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={handleQuickAdd}
            className={`w-full min-h-11 flex items-center justify-center gap-2 py-2.5 rounded-xl font-display text-[17px] font-bold tracking-wide transition-colors duration-150 ${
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
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
