'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { Product, formatUYU } from '@/lib/catalog';
import { useStore } from '@/context/StoreContext';
import { JerseyImage } from '@/components/JerseyImage';

interface NuevaTeamsTickerProps {
  products: Product[];
}

function TickerCardContent({ product }: { product: Product }) {
  return (
    <>
      <div className="w-12 h-12 rounded-lg bg-surface-container-low border border-border-subtle/50 overflow-hidden shrink-0 flex items-center justify-center p-1">
        <JerseyImage
          src={product.image}
          alt=""
          fallbackTitle={product.shortName}
          compact
          sizes="48px"
          className="w-full h-full object-contain"
        />
      </div>
      <div className="min-w-0 pr-2">
        <p className="text-[11px] font-semibold text-primary-container truncate">
          {product.club}
        </p>
        <p className="font-display text-sm font-bold text-text-primary truncate leading-tight">
          {product.shortName}
        </p>
        <p className="text-[12px] font-semibold text-text-secondary tabular-nums">
          {formatUYU(product.priceUYU)}
        </p>
      </div>
    </>
  );
}

export function NuevaTeamsTicker({ products }: NuevaTeamsTickerProps) {
  const { recordRecentlyViewed } = useStore();

  const carouselProducts = useMemo(() => {
    const withImages = products.filter(
      (p) => p.image && p.image !== '/images/jersey-placeholder.svg'
    );
    const source = withImages.length >= 6 ? withImages : products;
    return source.slice(0, 12);
  }, [products]);

  if (carouselProducts.length === 0) return null;

  const durationSeconds = Math.max(22, carouselProducts.length * 2.6);

  return (
    <section
      aria-label="Lo más pedido esta semana"
      className="bg-surface-container-lowest border-y border-border-subtle/50 pt-3 pb-3.5 select-none"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-5 lg:px-14 mb-2">
        <p className="font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-primary-container">
          Lo más pedido esta semana
        </p>
      </div>
      <div
        className="goltex-ticker"
        style={{ '--ticker-duration': `${durationSeconds.toFixed(1)}s` } as React.CSSProperties}
      >
      <div className="goltex-ticker-track">
        <ul className="flex shrink-0 items-center gap-3 pr-3">
          {carouselProducts.map((product) => (
            <li key={product.id} className="shrink-0">
              <Link
                href={`/producto/${product.slug}`}
                onClick={() => recordRecentlyViewed(product.id)}
                className="group flex items-center gap-3 w-[270px] sm:w-[295px] p-2.5 rounded-xl bg-pitch-card border border-border-subtle/60 hover:border-primary-container/60 hover:bg-pitch-card-hover transition-colors"
              >
                <TickerCardContent product={product} />
              </Link>
            </li>
          ))}
        </ul>

        <ul className="flex shrink-0 items-center gap-3 pr-3" aria-hidden="true">
          {carouselProducts.map((product) => (
            <li key={`dup-${product.id}`} className="shrink-0">
              <div className="flex items-center gap-3 w-[270px] sm:w-[295px] p-2.5 rounded-xl bg-pitch-card border border-border-subtle/60">
                <TickerCardContent product={product} />
              </div>
            </li>
          ))}
        </ul>
      </div>
      </div>
    </section>
  );
}
