'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Home,
  Search,
  X,
  Flame,
  Paintbrush,
  Truck,
  Mailbox,
  Store,
  Wallet,
  Lock,
  CreditCard,
  BadgeCheck,
  ArrowLeftRight,
} from 'lucide-react';
import {
  CollectionId,
  EditionType,
  JerseySize,
  Product,
  ProductType,
  SportId,
} from '@/lib/catalog';
import { useStore } from '@/context/StoreContext';
import { ProductCard } from './ProductCard';
import {
  TRENDING_TAGS,
  type SortOption,
} from './catalog/catalog-constants';
import { CatalogToolbar } from './catalog/CatalogToolbar';
import { CatalogFilters } from './catalog/CatalogFilters';
import { CatalogPagination } from './catalog/CatalogPagination';

function mapLegacyCompRedirect(comp: string | null): string | null {
  if (!comp) return null;
  if (comp === 'seleccion-uruguaya') return '/catalogo?coleccion=selecciones&equipo=uruguay';
  if (comp === 'auf-clausura' || comp === 'libertadores') return '/catalogo?coleccion=clubes-uy';
  if (comp === 'champions-league' || comp === 'mls-america') return '/catalogo?coleccion=clubes-int';
  if (comp === 'retro-clasicas') return '/catalogo?coleccion=retro';
  if (comp === 'conjuntos') return '/catalogo?tipo=conjunto';
  return null;
}

export function CatalogView({ products: productsProp }: { products?: Product[] } = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { products: storeProducts, showToast } = useStore();
  const products = productsProp ?? storeProducts;

  const legacyComp = searchParams.get('comp');
  const legacyRedirectUrl = mapLegacyCompRedirect(legacyComp);

  useEffect(() => {
    if (legacyRedirectUrl) {
      router.replace(legacyRedirectUrl);
    }
  }, [legacyRedirectUrl, router]);

  const searchKey = searchParams.toString();
  const initialQuery = searchParams.get('q') ?? '';
  const initialTipos = (searchParams.get('tipo') ?? '')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean) as ProductType[];
  const initialDeportes = (searchParams.get('deporte') ?? '')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean) as SportId[];
  const initialColecciones = (searchParams.get('coleccion') ?? '')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean) as CollectionId[];
  const initialEquipo = searchParams.get('equipo') ?? '';

  return (
    <CatalogViewInner
      key={searchKey}
      products={products}
      initialQuery={initialQuery || initialEquipo}
      initialTipos={initialTipos}
      initialDeportes={initialDeportes}
      initialColecciones={initialColecciones}
      showToast={showToast}
    />
  );
}

function CatalogViewInner({
  products,
  initialQuery,
  initialTipos,
  initialDeportes,
  initialColecciones,
  showToast,
}: {
  products: Product[];
  initialQuery: string;
  initialTipos: ProductType[];
  initialDeportes: SportId[];
  initialColecciones: CollectionId[];
  showToast: (msg: string) => void;
}) {
  const maxCatalogPrice = useMemo(
    () => Math.max(4500, ...products.map((p) => p.priceUYU)),
    [products]
  );

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedTypes, setSelectedTypes] = useState<ProductType[]>(initialTipos);
  const [selectedSports, setSelectedSports] = useState<SportId[]>(initialDeportes);
  const [selectedCollections, setSelectedCollections] =
    useState<CollectionId[]>(initialColecciones);
  const [clubSearch, setClubSearch] = useState('');
  const [selectedClubs, setSelectedClubs] = useState<string[]>([]);
  const [maxPriceDraft, setMaxPriceDraft] = useState(maxCatalogPrice);
  const [appliedMaxPrice, setAppliedMaxPrice] = useState(maxCatalogPrice);
  const [selectedSize, setSelectedSize] = useState<JerseySize | null>(null);
  const [selectedEditions, setSelectedEditions] = useState<EditionType[]>([]);
  const [onlyImmediate, setOnlyImmediate] = useState(false);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [visibleLimit, setVisibleLimit] = useState(9);

  const toggleType = (id: ProductType) => {
    setSelectedTypes((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSport = (id: SportId) => {
    setSelectedSports((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleCollection = (id: CollectionId) => {
    setSelectedCollections((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleClub = (club: string) => {
    setSelectedClubs((prev) =>
      prev.includes(club) ? prev.filter((c) => c !== club) : [...prev, club]
    );
  };

  const toggleEdition = (ed: EditionType) => {
    setSelectedEditions((prev) =>
      prev.includes(ed) ? prev.filter((e) => e !== ed) : [...prev, ed]
    );
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedTypes([]);
    setSelectedSports([]);
    setSelectedCollections([]);
    setSelectedClubs([]);
    setMaxPriceDraft(maxCatalogPrice);
    setAppliedMaxPrice(maxCatalogPrice);
    setSelectedSize(null);
    setSelectedEditions([]);
    setOnlyImmediate(false);
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (q) {
        const haystack =
          `${p.name} ${p.shortName} ${p.club} ${p.leagueLabel} ${p.description} ${p.edition} ${p.productType} ${p.sport} ${p.playerPreset?.name ?? ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (selectedTypes.length > 0 && !selectedTypes.includes(p.productType)) return false;
      if (selectedSports.length > 0 && !selectedSports.includes(p.sport)) return false;
      if (selectedCollections.length > 0 && !selectedCollections.includes(p.collection))
        return false;
      if (selectedClubs.length > 0 && !selectedClubs.includes(p.club)) return false;
      if (p.priceUYU > appliedMaxPrice) return false;
      if (selectedSize && !p.sizes.includes(selectedSize)) return false;
      if (selectedEditions.length > 0 && !selectedEditions.includes(p.edition)) return false;
      if (onlyImmediate && !p.inStockImmediate) return false;
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.priceUYU - b.priceUYU);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.priceUYU - a.priceUYU);
    else if (sortBy === 'retro') {
      sorted.sort((a, b) =>
        a.edition === 'Retro Histórica' && b.edition !== 'Retro Histórica' ? -1 : 1
      );
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => b.sku.localeCompare(a.sku));
    } else {
      sorted.sort((a, b) => b.reviewCount - a.reviewCount);
    }
    return sorted;
  }, [
    products,
    searchQuery,
    selectedTypes,
    selectedSports,
    selectedCollections,
    selectedClubs,
    appliedMaxPrice,
    selectedSize,
    selectedEditions,
    onlyImmediate,
    sortBy,
  ]);

  const activeFilterCount =
    (searchQuery.trim() ? 1 : 0) +
    selectedTypes.length +
    selectedSports.length +
    selectedCollections.length +
    selectedClubs.length +
    (appliedMaxPrice < maxCatalogPrice ? 1 : 0) +
    (selectedSize ? 1 : 0) +
    selectedEditions.length +
    (onlyImmediate ? 1 : 0);

  const visibleProducts = filteredProducts.slice(0, visibleLimit);
  const firstRow = visibleProducts.slice(0, 6);
  const secondRow = visibleProducts.slice(6);

  const dynamicClubOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      if (p.club) counts.set(p.club, (counts.get(p.club) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([club]) => club);
  }, [products]);

  const filteredClubOptions = dynamicClubOptions.filter((c) =>
    c.toLowerCase().includes(clubSearch.trim().toLowerCase())
  );

  return (
    <div className="flex flex-col w-full">
      {/* Top Dynamic Filter Banner & Breadcrumb Header */}
      <section className="w-full bg-surface-container-lowest px-5 py-6">
        <div className="max-w-[1360px] mx-auto flex flex-col gap-3">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[12px] font-semibold text-text-secondary"
          >
            <Link href="/" className="hover:text-primary-container transition-colors flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              <span>Inicio</span>
            </Link>
            <span>/</span>
            <span className="text-primary-container">Catálogo de Camisetas</span>
          </nav>

          {/* Headline Block + Stat Bar */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pt-1">
            <div>
              <h1 className="font-display text-[32px] sm:text-[48px] font-bold uppercase text-text-primary tracking-tight leading-none text-balance break-words min-w-0">
                Catálogo
              </h1>
              <p className="text-[14px] sm:text-[15px] text-text-secondary mt-1.5 text-pretty tabular-nums">
                {products.length} productos disponibles con envío a todo el país (Montevideo y
                19 departamentos).
              </p>
            </div>

            {/* Mini Stat Bar */}
            <div className="hidden sm:flex items-center gap-2 bg-surface-container-low p-2 rounded-lg self-start lg:self-auto shrink-0">
              <div className="px-4 py-1.5 bg-pitch-card rounded text-center">
                <div className="font-display text-[22px] font-bold text-primary-container tabular-nums">
                  100%
                </div>
                <div className="text-[11px] font-semibold text-text-secondary">Garantizadas</div>
              </div>
              <div className="px-4 py-1.5 bg-pitch-card rounded text-center">
                <div className="font-display text-[22px] font-bold text-gold-edition tabular-nums">
                  19 DEPTOS
                </div>
                <div className="text-[11px] font-semibold text-text-secondary">Todo el país</div>
              </div>
              <div className="px-4 py-1.5 bg-pitch-card rounded text-center">
                <div className="font-display text-[22px] font-bold text-primary tabular-nums">
                  24 HS
                </div>
                <div className="text-[11px] font-semibold text-text-secondary">Despacho DAC</div>
              </div>
            </div>
          </div>

          {/* Advanced Search Bar Section */}
          <div className="mt-2 bg-pitch-card p-4 rounded-xl shadow-lg shadow-pitch-deep/40">
            <form
              onSubmit={(e) => e.preventDefault()}
              className="relative flex items-center w-full"
            >
              <label htmlFor="catalog-search-input" className="sr-only">
                Buscar en el catálogo por equipo, jugador, dorsal, año o selección
              </label>
              <Search className="w-5 h-5 absolute left-4 text-text-secondary pointer-events-none" aria-hidden="true" />
              <input
                id="catalog-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por equipo, jugador, dorsal, año o selección (ej. Forlán 2010, Peñarol 1891, Valverde)..."
                className="w-full min-h-12 bg-surface-container-lowest text-text-primary placeholder:text-text-secondary/80 text-base sm:text-[14px] pl-12 pr-14 sm:pr-28 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2 min-h-10 px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-text-secondary hover:text-text-primary text-[11px] font-bold transition-colors flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Limpiar</span>
                </button>
              )}
            </form>

            {/* Quick Trending Searches */}
            <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 mt-3 pt-1 overflow-x-auto no-scrollbar">
              <span className="text-xs font-semibold text-text-secondary flex items-center gap-1 shrink-0 whitespace-nowrap">
                <Flame className="w-3.5 h-3.5 text-primary-container" aria-hidden="true" /> Búsquedas top:
              </span>
              {TRENDING_TAGS.map((tag) => (
                <button
                  key={tag.label}
                  type="button"
                  onClick={() => setSearchQuery(tag.query)}
                  className={`min-h-10 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors shrink-0 whitespace-nowrap ${searchQuery.toLowerCase() === tag.query.toLowerCase()
                      ? 'bg-primary-container text-pitch-deep'
                      : 'bg-surface-container hover:bg-pitch-card-hover text-text-secondary hover:text-text-primary'
                    }`}
                >
                  {tag.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CatalogToolbar
        totalFiltered={filteredProducts.length}
        searchQuery={searchQuery}
        onClearSearch={() => setSearchQuery('')}
        selectedTypes={selectedTypes}
        onToggleType={toggleType}
        selectedSports={selectedSports}
        onToggleSport={toggleSport}
        selectedCollections={selectedCollections}
        onToggleCollection={toggleCollection}
        selectedSize={selectedSize}
        onClearSize={() => setSelectedSize(null)}
        selectedClubs={selectedClubs}
        onToggleClub={toggleClub}
        activeFilterCount={activeFilterCount}
        onClearAll={clearAllFilters}
        sortBy={sortBy}
        onSortChange={setSortBy}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onOpenMobileFilters={() => setIsMobileFiltersOpen(true)}
      />

      {/* Main Two-Column Catalog Area */}
      <section className="w-full max-w-[1360px] mx-auto px-5 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <CatalogFilters
            products={products}
            activeFilterCount={activeFilterCount}
            selectedTypes={selectedTypes}
            onToggleType={toggleType}
            selectedSports={selectedSports}
            onToggleSport={toggleSport}
            selectedCollections={selectedCollections}
            onToggleCollection={toggleCollection}
            clubSearch={clubSearch}
            onClubSearchChange={setClubSearch}
            filteredClubOptions={filteredClubOptions}
            selectedClubs={selectedClubs}
            onToggleClub={toggleClub}
            maxCatalogPrice={maxCatalogPrice}
            maxPriceDraft={maxPriceDraft}
            onMaxPriceDraftChange={setMaxPriceDraft}
            onApplyMaxPrice={() => setAppliedMaxPrice(maxPriceDraft)}
            selectedSize={selectedSize}
            onSelectSize={setSelectedSize}
            selectedEditions={selectedEditions}
            onToggleEdition={toggleEdition}
            onlyImmediate={onlyImmediate}
            onToggleOnlyImmediate={setOnlyImmediate}
            onQuickHelp={() =>
              showToast('Escribinos por WhatsApp al +598 92 864 559 y te conseguimos tu modelo')
            }
            onClearAll={clearAllFilters}
            isMobileOpen={isMobileFiltersOpen}
            onCloseMobile={() => setIsMobileFiltersOpen(false)}
          />

          {/* RIGHT PRODUCT AREA */}
          <div className="lg:col-span-9 flex flex-col gap-8">
            {filteredProducts.length === 0 ? (
              <div className="bg-pitch-card border border-border-subtle/50 rounded-2xl p-8 sm:p-12 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-surface-container mx-auto flex items-center justify-center text-primary-container">
                  <Search className="w-6 h-6" aria-hidden="true" />
                </div>
                <h2 className="font-display text-[28px] sm:text-[30px] uppercase text-text-primary font-bold">
                  No encontramos camisetas con esos filtros
                </h2>
                <p className="text-[14px] text-text-secondary max-w-md mx-auto">
                  Probá limpiar la búsqueda o ampliar el rango de precios para ver todo nuestro
                  stock disponible en Uruguay.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="min-h-11 px-6 py-2.5 rounded-xl bg-primary-container text-pitch-deep font-display text-[18px] uppercase font-bold hover:bg-surface-tint transition-colors"
                >
                  Restablecer Filtros
                </button>
              </div>
            ) : (
              <>
                <div
                  className={
                    viewMode === 'grid'
                      ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
                      : 'flex flex-col gap-4'
                  }
                >
                  {firstRow.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      variant="catalog"
                      viewMode={viewMode}
                    />
                  ))}
                </div>

                {secondRow.length > 0 && (
                  <div
                    className={
                      viewMode === 'grid'
                        ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
                        : 'flex flex-col gap-4'
                    }
                  >
                    {secondRow.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        variant="catalog"
                        viewMode={viewMode}
                      />
                    ))}
                  </div>
                )}

                <CatalogPagination
                  visibleCount={visibleProducts.length}
                  totalFiltered={filteredProducts.length}
                  visibleLimit={visibleLimit}
                  onShowAll={() => setVisibleLimit(products.length)}
                  onLoadMore={() => setVisibleLimit((n) => n + 6)}
                />
              </>
            )}
          </div>
        </div>
      </section>

      {/* Local Guarantees & Payment Trust Bar */}
      <section className="w-full bg-surface-container-low py-10 px-5 mt-8">
        <div className="max-w-[1360px] mx-auto flex flex-col gap-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-xs text-primary-container font-semibold">
                COMPROMISO GOLTEX URUGUAY
              </span>
              <h4 className="font-display text-[32px] uppercase text-text-primary font-bold leading-none mt-1">
                Llegamos a cada rincón del fútbol uruguayo
              </h4>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-text-secondary text-[13px]">
              <span className="flex items-center gap-1.5">
                <BadgeCheck className="w-4 h-4 text-primary-container" /> Prendas 100% Controladas
              </span>
              <span className="flex items-center gap-1.5">
                <ArrowLeftRight className="w-4 h-4 text-primary-container" /> Cambio Gratis en
                Montevideo
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-pitch-card p-4 rounded-lg flex flex-col items-center justify-center text-center gap-1 hover:bg-surface-container-high transition-colors">
              <Truck className="w-7 h-7 text-primary-container" />
              <span className="font-display text-[19px] uppercase text-text-primary font-semibold">
                DAC &amp; Mirtrans
              </span>
              <span className="text-[11px] text-text-secondary">Interior 19 departamentos</span>
            </div>

            <div className="bg-pitch-card p-4 rounded-lg flex flex-col items-center justify-center text-center gap-1 hover:bg-surface-container-high transition-colors">
              <Mailbox className="w-7 h-7 text-primary-container" />
              <span className="font-display text-[19px] uppercase text-text-primary font-semibold">
                Correo Uruguayo
              </span>
              <span className="text-[11px] text-text-secondary">Seguimiento al despachar</span>
            </div>

            <div className="bg-pitch-card p-4 rounded-lg flex flex-col items-center justify-center text-center gap-1 hover:bg-surface-container-high transition-colors">
              <Store className="w-7 h-7 text-gold-edition" />
              <span className="font-display text-[19px] uppercase text-text-primary font-semibold">
                Montevideo
              </span>
              <span className="text-[11px] text-text-secondary">Retiro o cadetería a coordinar</span>
            </div>

            <div className="bg-pitch-card p-4 rounded-lg flex flex-col items-center justify-center text-center gap-1 hover:bg-surface-container-high transition-colors">
              <CreditCard className="w-7 h-7 text-primary" />
              <span className="font-display text-[19px] uppercase text-text-primary font-semibold">
                Transferencia
              </span>
              <span className="text-[11px] text-text-secondary">Bancaria tras confirmar stock</span>
            </div>

            <div className="bg-pitch-card p-4 rounded-lg flex flex-col items-center justify-center text-center gap-1 hover:bg-surface-container-high transition-colors">
              <Lock className="w-7 h-7 text-primary-container" />
              <span className="font-display text-[19px] uppercase text-text-primary font-semibold">
                Mercado Pago
              </span>
              <span className="text-[11px] text-text-secondary">Link coordinado por WhatsApp</span>
            </div>

            <div className="bg-pitch-card p-4 rounded-lg flex flex-col items-center justify-center text-center gap-1 hover:bg-surface-container-high transition-colors">
              <Wallet className="w-7 h-7 text-gold-edition" />
              <span className="font-display text-[19px] uppercase text-text-primary font-semibold">
                Efectivo
              </span>
              <span className="text-[11px] text-text-secondary">A coordinar según entrega</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
