'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, Search, X } from 'lucide-react';
import { Product } from '@/lib/catalog';
import { ProductCard } from '@/components/ProductCard';

export type HomeFilterTab =
  | 'todos'
  | 'ofertas'
  | 'la-celeste'
  | 'clubes-uy'
  | 'internacionales'
  | 'retro'
  | 'shorts-conjuntos';

const BASE_FILTER_TABS: { id: HomeFilterTab; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'ofertas', label: 'En oferta' },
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
  const hasOffers = useMemo(
    () =>
      products.some(
        (p) =>
          typeof p.originalPriceUYU === 'number' &&
          p.originalPriceUYU > p.priceUYU
      ),
    [products]
  );

  const availableTabs = useMemo(
    () =>
      hasOffers
        ? BASE_FILTER_TABS
        : BASE_FILTER_TABS.filter((t) => t.id !== 'ofertas'),
    [hasOffers]
  );

  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<HomeFilterTab>(() => {
    const param = searchParams.get('tab');
    return BASE_FILTER_TABS.some((t) => t.id === param) ? (param as HomeFilterTab) : 'todos';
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
        : activeTab === 'ofertas'
          ? base.filter(
              (p) =>
                typeof p.originalPriceUYU === 'number' &&
                p.originalPriceUYU > p.priceUYU
            )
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
      className="w-full bg-background py-20 lg:py-28 border-b border-border-subtle scroll-mt-[112px] sm:scroll-mt-[144px]"
      id="destacados"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="min-w-0">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[48px] font-bold tracking-tight text-text-primary leading-[1.04] text-balance break-words min-w-0">
              Catálogo destacado
            </h2>
            <p className="text-base text-text-secondary mt-3 text-pretty tabular-nums">
              {products.length} modelos disponibles en stock inmediato o por encargo.
            </p>
          </div>

          <div className="relative w-full lg:w-80 shrink-0">
            <label htmlFor="nueva-catalog-search" className="sr-only">
              Buscar producto por equipo, jugador o prenda
            </label>
            <Search
              className="w-4 h-4 stroke-[1.5] text-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="nueva-catalog-search"
              name="q"
              type="search"
              autoComplete="off"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Buscar equipo, jugador o prenda"
              className="w-full min-h-11 bg-surface-container text-text-primary placeholder:text-text-secondary/80 text-base sm:text-sm pl-10 pr-10 py-2.5 rounded-lg border border-border-subtle"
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
          {availableTabs.map((tab) => {
            const active = activeTab === tab.id;
            const isOfferTab = tab.id === 'ofertas';
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleTabChange(tab.id)}
                  className={`relative min-h-10 px-4 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap shrink-0 border transition-colors duration-150 ease-out ${
                    active
                      ? isOfferTab
                        ? 'bg-sale-badge-strong text-text-primary border-sale-badge'
                        : 'bg-surface-container-high text-text-primary border-primary-container'
                      : isOfferTab
                        ? 'bg-surface-container text-sale-badge border-sale-badge/35 hover:text-text-primary hover:bg-surface-container-high'
                        : 'bg-surface-container text-text-secondary border-border-subtle hover:text-text-primary hover:bg-surface-container-high'
                  }`}
              >
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {visibleProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {visibleProducts.map((product, idx) => (
              <div
                key={product.id}
                className={`ds-stagger-item ${
                  idx === 0 && visibleProducts.length >= 4 ? 'sm:col-span-2' : ''
                }`}
                style={{ '--stagger-idx': idx } as React.CSSProperties}
              >
                <ProductCard product={product} variant="home" />
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl bg-surface-container border border-border-subtle p-8 text-center flex flex-col items-center gap-3">
            <p className="font-display text-xl font-medium text-text-primary text-balance">
              No encontramos camisetas con ese filtro
            </p>
            <p className="text-sm text-text-secondary max-w-md text-pretty">
              Probá limpiando la búsqueda o explorando todas las categorías del catálogo
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTab('todos');
                setQuery('');
                syncUrlParams('todos', '');
              }}
              className="min-h-10 px-5 py-2 rounded-lg bg-primary-container text-pitch-deep text-sm font-medium hover:bg-primary transition-colors"
            >
              Limpiar filtros
            </button>
          </div>
        )}

        <div className="mt-8 text-center">
          <Link
            href="/catalogo"
            className="min-h-11 inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-surface-container border border-border-subtle hover:border-primary-container/50 hover:bg-surface-container-high text-text-primary text-sm font-medium transition-colors tabular-nums"
          >
            <span>Ver las {products.length} camisetas</span>
            <ArrowRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function NuevaFeaturedCatalog(props: NuevaFeaturedCatalogProps) {
  return (
    <Suspense fallback={<section className="w-full bg-pitch-deep py-14 min-h-[520px] scroll-mt-[116px] sm:scroll-mt-[152px]" id="destacados" />}>
      <NuevaFeaturedCatalogInner {...props} />
    </Suspense>
  );
}
