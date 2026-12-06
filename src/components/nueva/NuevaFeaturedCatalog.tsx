'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Search, X } from 'lucide-react';
import { Product } from '@/lib/catalog';
import { ProductCard } from '@/components/ProductCard';

export type HomeFilterTab =
  | 'todos'
  | 'la-celeste'
  | 'clubes-uy'
  | 'internacionales'
  | 'retro'
  | 'shorts-conjuntos';

const FILTER_TABS: { id: HomeFilterTab; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'la-celeste', label: 'La Celeste' },
  { id: 'clubes-uy', label: 'Clubes uruguayos' },
  { id: 'internacionales', label: 'Internacionales' },
  { id: 'retro', label: 'Retro' },
  { id: 'shorts-conjuntos', label: 'Shorts y conjuntos' },
];

interface NuevaFeaturedCatalogProps {
  products: Product[];
  featuredProducts: Product[];
}

function NuevaFeaturedCatalogInner({
  products,
  featuredProducts,
}: NuevaFeaturedCatalogProps) {
  const searchParams = useSearchParams();
  const shouldReduceMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<HomeFilterTab>(() => {
    const param = searchParams.get('tab');
    return FILTER_TABS.some((t) => t.id === param) ? (param as HomeFilterTab) : 'todos';
  });
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');

  const syncUrlParams = (nextTab: HomeFilterTab, nextQuery: string) => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (nextTab === 'todos') {
      params.delete('tab');
    } else {
      params.set('tab', nextTab);
    }
    const trimmed = nextQuery.trim();
    if (trimmed) {
      params.set('q', trimmed);
    } else {
      params.delete('q');
    }
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  };

  const handleTabChange = (nextTab: HomeFilterTab) => {
    setActiveTab(nextTab);
    syncUrlParams(nextTab, query);
  };

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
    syncUrlParams(activeTab, nextQuery);
  };

  const trimmedQuery = query.trim().toLowerCase();

  const visibleProducts = useMemo(() => {
    const base =
      trimmedQuery.length > 0
        ? products
        : activeTab === 'todos'
          ? featuredProducts
          : products;

    const byTab =
      activeTab === 'todos'
        ? base
        : activeTab === 'shorts-conjuntos'
          ? base.filter((p) => p.productType === 'short' || p.productType === 'conjunto')
          : base.filter((p) => p.categoryTab === activeTab);

    if (!trimmedQuery) {
      return byTab.slice(0, 8);
    }

    return byTab
      .filter(
        (p) =>
          p.shortName.toLowerCase().includes(trimmedQuery) ||
          p.club.toLowerCase().includes(trimmedQuery) ||
          p.leagueLabel.toLowerCase().includes(trimmedQuery) ||
          (p.playerPreset?.name.toLowerCase().includes(trimmedQuery) ?? false)
      )
      .slice(0, 8);
  }, [activeTab, featuredProducts, products, trimmedQuery]);

  return (
    <section
      className="w-full bg-pitch-deep py-14 scroll-mt-[116px] sm:scroll-mt-[152px]"
      id="destacados"
    >
      <div className="max-w-[1360px] mx-auto px-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-7">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-text-primary leading-none text-balance">
              Elegí la tuya
            </h2>
            <p className="text-[14px] text-text-secondary mt-2 text-pretty tabular-nums">
              {products.length} productos entre camisetas, shorts y conjuntos.
            </p>
          </div>

          <div className="relative w-full lg:w-80 shrink-0">
            <label htmlFor="nueva-catalog-search" className="sr-only">
              Buscar producto por equipo, jugador o prenda
            </label>
            <Search
              className="w-4 h-4 text-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="nueva-catalog-search"
              name="q"
              type="search"
              autoComplete="off"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Buscá Peñarol, Valverde, short, básquet…"
              className="w-full min-h-11 bg-surface-container text-text-primary placeholder:text-text-secondary/80 text-base sm:text-[14px] pl-10 pr-10 py-2.5 rounded-xl border border-border-subtle/60"
            />
            {query && (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => handleQueryChange('')}
                className="w-10 h-10 absolute right-0.5 top-1/2 -translate-y-1/2 flex items-center justify-center text-text-secondary hover:text-text-primary"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div
          role="group"
          aria-label="Filtrar camisetas por categoría"
          className="flex items-center gap-2 overflow-x-auto py-1 mb-8 no-scrollbar"
        >
          {FILTER_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleTabChange(tab.id)}
                className={`relative min-h-10 px-4 py-2 rounded-xl text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-pitch-deep'
                    : 'bg-surface-container text-text-secondary hover:text-text-primary hover:bg-surface-container-high'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nueva-active-tab-pill"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 420, damping: 32 }
                    }
                    className="absolute inset-0 rounded-xl bg-primary-container"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {visibleProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} variant="home" />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-surface-container border border-border-subtle/60 p-8 text-center flex flex-col items-center gap-3">
            <p className="font-display text-xl font-bold text-text-primary text-balance">
              No encontramos camisetas con ese filtro
            </p>
            <p className="text-[14px] text-text-secondary max-w-md text-pretty">
              Probá limpiando la búsqueda o explorando todas las categorías del catálogo.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTab('todos');
                setQuery('');
                syncUrlParams('todos', '');
              }}
              className="min-h-11 px-6 py-2.5 rounded-xl bg-primary-container text-pitch-deep font-display text-sm font-bold hover:bg-surface-tint transition-colors"
            >
              Limpiar filtros
            </button>
          </div>
        )}

        <div className="mt-8 text-center">
          <Link
            href="/catalogo"
            className="min-h-12 inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-surface-container hover:bg-surface-container-high text-primary-container font-display text-base font-bold transition-colors tabular-nums"
          >
            <span>Ver las {products.length} camisetas</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function NuevaFeaturedCatalog(props: NuevaFeaturedCatalogProps) {
  return (
    <Suspense fallback={<section className="w-full bg-pitch-deep py-14 min-h-[520px]" id="destacados" />}>
      <NuevaFeaturedCatalogInner {...props} />
    </Suspense>
  );
}
