'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, History, Trash2 } from 'lucide-react';
import { Product } from '@/lib/catalog';
import { useStore } from '@/context/StoreContext';
import { ProductCard } from '@/components/ProductCard';

interface NuevaRecentlyViewedSectionProps {
  recentlyViewedProducts: Product[];
}

export function NuevaRecentlyViewedSection({
  recentlyViewedProducts,
}: NuevaRecentlyViewedSectionProps) {
  const { clearRecentlyViewed } = useStore();

  return (
    <section
      className="w-full bg-pitch-deep py-12 border-t border-border-subtle/40 scroll-mt-[116px] sm:scroll-mt-[152px]"
      id="vistos-recientemente"
    >
      <div className="max-w-[1360px] mx-auto px-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-text-primary leading-none text-balance">
              Vistos recientemente
            </h2>
            <p className="text-[14px] text-text-secondary mt-1.5 text-pretty">
              Retomá donde dejaste: los últimos productos que exploraste.
            </p>
          </div>

          {recentlyViewedProducts.length > 0 && (
            <button
              type="button"
              onClick={clearRecentlyViewed}
              className="min-h-10 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-text-secondary hover:text-favorite-accent text-[12px] font-semibold transition-colors self-start sm:self-auto"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Limpiar historial</span>
            </button>
          )}
        </div>

        {recentlyViewedProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentlyViewedProducts.map((product) => (
              <ProductCard key={product.id} product={product} variant="home" />
            ))}
          </div>
        ) : (
          <div className="bg-pitch-card border border-border-subtle/60 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-surface-container flex items-center justify-center text-primary-container shrink-0">
                <History className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-display text-base text-text-primary font-bold leading-tight">
                  Todavía no exploraste ningún producto
                </p>
                <p className="text-[13px] text-text-secondary mt-0.5 text-pretty">
                  Hacé clic en cualquier modelo para guardarlo automáticamente en tu historial.
                </p>
              </div>
            </div>
            <Link
              href="/catalogo"
              className="min-h-11 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary-container hover:bg-surface-tint text-pitch-deep font-display text-sm font-bold transition-colors shrink-0"
            >
              <span>Explorar catálogo</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
