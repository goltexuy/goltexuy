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
      className="w-full bg-pitch-deep py-16 border-t border-border-subtle scroll-mt-[112px] sm:scroll-mt-[144px]"
      id="vistos-recientemente"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-text-primary leading-tight text-balance">
              Vistos recientemente
            </h2>
            <p className="text-sm text-text-secondary mt-1.5 text-pretty">
              Los últimos productos que exploraste
            </p>
          </div>

          {recentlyViewedProducts.length > 0 && (
            <button
              type="button"
              onClick={clearRecentlyViewed}
              className="min-h-10 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface-container border border-border-subtle hover:bg-surface-container-high text-text-secondary hover:text-favorite-accent text-xs font-medium transition-colors self-start sm:self-auto"
            >
              <Trash2 className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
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
          <div className="bg-pitch-card border border-border-subtle rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-surface-container border border-border-subtle flex items-center justify-center text-text-secondary shrink-0">
                <History className="w-[18px] h-[18px] stroke-[1.5]" aria-hidden="true" />
              </div>
              <div>
                <p className="font-display text-base text-text-primary font-medium leading-tight">
                  Todavía no exploraste ningún producto
                </p>
                <p className="text-[13px] text-text-secondary mt-0.5 text-pretty">
                  Hacé clic en cualquier modelo para guardarlo en tu historial
                </p>
              </div>
            </div>
            <Link
              href="/catalogo"
              className="min-h-10 inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-primary-container hover:bg-primary text-pitch-deep text-sm font-medium transition-colors shrink-0"
            >
              <span>Explorar catálogo</span>
              <ArrowRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
