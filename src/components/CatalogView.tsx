'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Home,
  Search,
  X,
  Flame,
  LayoutGrid,
  List,
  SlidersHorizontal,
  Trophy,
  Shield,
  Banknote,
  Zap,
  Headphones,
  Paintbrush,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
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
  Product,
  CompetitionId,
  EditionType,
  JerseySize,
  formatUYUShort,
} from '@/lib/catalog';
import { useStore } from '@/context/StoreContext';
import { ProductCard } from './ProductCard';

type SortOption =
  | 'popular'
  | 'price-asc'
  | 'price-desc'
  | 'newest'
  | 'retro';

const COMPETITION_OPTIONS: { id: CompetitionId; label: string }[] = [
  { id: 'seleccion-uruguaya', label: 'Selección Uruguaya' },
  { id: 'auf-clausura', label: 'Torneo AUF Clausura' },
  { id: 'champions-league', label: 'UEFA Champions League' },
  { id: 'libertadores', label: 'Conmebol Libertadores' },
  { id: 'retro-clasicas', label: 'Ediciones Retro Clásicas' },
  { id: 'mls-america', label: 'MLS & América' },
  { id: 'conjuntos', label: 'Conjuntos, Shorts & Medias' },
];

const TRENDING_TAGS = [
  { label: 'Selección Uruguaya', query: 'Uruguay' },
  { label: 'Peñarol 1891', query: 'Peñarol' },
  { label: 'Nacional 2024', query: 'Nacional' },
  { label: 'Real Madrid', query: 'Real Madrid' },
  { label: 'Retro 2010 Forlán', query: 'Forlán' },
  { label: 'Messi 10 Rosa', query: 'Messi' },
  { label: 'Darwin Núñez', query: 'Darwin' },
];

const EDITION_OPTIONS: { id: EditionType; label: string }[] = [
  { id: 'Match Pro', label: 'Jugador Match Pro (Ajuste Atlético)' },
  { id: 'Fan Edition', label: 'Hincha Fan Edition (Corte Cómodo)' },
  { id: 'Retro Histórica', label: 'Retro Histórica de Época' },
  { id: 'Conjunto', label: 'Conjunto / Short / Campera' },
];

const SIZE_OPTIONS: JerseySize[] = ['S', 'M', 'L', 'XL', 'XXL', '3XL', 'Kids'];

export function CatalogView({ products: productsProp }: { products?: Product[] } = {}) {
  const searchParams = useSearchParams();
  const { products: storeProducts, showToast } = useStore();
  const products = productsProp ?? storeProducts;

  const searchKey = searchParams.toString();
  const initialQuery = searchParams.get('q') ?? '';
  const initialComp = searchParams.get('comp') as CompetitionId | null;

  return (
    <CatalogViewInner
      key={searchKey}
      products={products}
      initialQuery={initialQuery}
      initialComp={initialComp}
      showToast={showToast}
    />
  );
}

function CatalogViewInner({
  products,
  initialQuery,
  initialComp,
  showToast,
}: {
  products: Product[];
  initialQuery: string;
  initialComp: CompetitionId | null;
  showToast: (msg: string) => void;
}) {
  const maxCatalogPrice = useMemo(
    () => Math.max(4500, ...products.map((p) => p.priceUYU)),
    [products]
  );

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedComps, setSelectedComps] = useState<CompetitionId[]>(
    initialComp ? [initialComp] : []
  );
  const [clubSearch, setClubSearch] = useState('');
  const [selectedClubs, setSelectedClubs] = useState<string[]>([]);
  const [maxPriceDraft, setMaxPriceDraft] = useState(maxCatalogPrice);
  const [appliedMaxPrice, setAppliedMaxPrice] = useState(maxCatalogPrice);
  const [selectedSize, setSelectedSize] = useState<JerseySize | null>(null);
  const [selectedEditions, setSelectedEditions] = useState<EditionType[]>([]);
  const [onlyImmediate, setOnlyImmediate] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [visibleLimit, setVisibleLimit] = useState(9);

  const toggleComp = (id: CompetitionId) => {
    setSelectedComps((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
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
    setSelectedComps([]);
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
          `${p.name} ${p.shortName} ${p.club} ${p.leagueLabel} ${p.description} ${p.edition} ${p.playerPreset?.name ?? ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (selectedComps.length > 0 && !selectedComps.includes(p.competition)) return false;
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
    selectedComps,
    selectedClubs,
    appliedMaxPrice,
    selectedSize,
    selectedEditions,
    onlyImmediate,
    sortBy,
  ]);

  const activeFilterCount =
    (searchQuery.trim() ? 1 : 0) +
    selectedComps.length +
    selectedClubs.length +
    (appliedMaxPrice < 4500 ? 1 : 0) +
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
            className="flex items-center gap-2 text-[12px] font-semibold text-text-muted"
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
              <span className="inline-block px-2.5 py-0.5 rounded bg-surface-container-high text-primary-container text-[11px] font-bold uppercase mb-1.5">
                Manto Sagrado • Stock Oficial 2024 / 2025
              </span>
              <h1 className="font-display text-[40px] sm:text-[48px] font-bold uppercase text-text-primary tracking-tight leading-none text-balance">
                CATÁLOGO DE CAMISETAS OFICIALES &amp; RETRO
              </h1>
              <p className="text-[15px] text-text-secondary mt-1.5 text-pretty tabular-nums">
                {products.length} modelos disponibles con envío inmediato a todo el país (Montevideo &amp;
                19 departamentos).
              </p>
            </div>

            {/* Mini Stat Bar */}
            <div className="flex items-center gap-2 bg-surface-container-low p-2 rounded-lg self-start lg:self-auto shrink-0">
              <div className="px-4 py-1.5 bg-pitch-card rounded text-center">
                <div className="font-display text-[22px] font-bold text-primary-container tabular-nums">
                  100%
                </div>
                <div className="text-[10px] font-bold text-text-muted uppercase">Garantizadas</div>
              </div>
              <div className="px-4 py-1.5 bg-pitch-card rounded text-center">
                <div className="font-display text-[22px] font-bold text-gold-edition tabular-nums">
                  19 DEPTOS
                </div>
                <div className="text-[10px] font-bold text-text-secondary uppercase">Todo el país</div>
              </div>
              <div className="px-4 py-1.5 bg-pitch-card rounded text-center">
                <div className="font-display text-[22px] font-bold text-primary tabular-nums">
                  24 HS
                </div>
                <div className="text-[10px] font-bold text-text-muted uppercase">Despacho DAC</div>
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
                className="w-full min-h-12 bg-surface-container-lowest text-text-primary placeholder:text-text-secondary/80 text-[14px] pl-12 pr-28 py-3.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-container"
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
            <div className="flex flex-wrap items-center gap-2 mt-3 pt-1">
              <span className="text-[11px] font-bold uppercase text-text-secondary flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-primary-container" aria-hidden="true" /> Búsquedas top:
              </span>
              {TRENDING_TAGS.map((tag) => (
                <button
                  key={tag.label}
                  type="button"
                  onClick={() => setSearchQuery(tag.query)}
                  className={`min-h-10 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${searchQuery.toLowerCase() === tag.query.toLowerCase()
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

      {/* Filter Controls Toolbar */}
      <section className="w-full bg-pitch-deep sticky top-[104px] sm:top-[132px] z-30 py-3 px-5 shadow-md border-y border-border-subtle/40">
        <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-4">
          {/* Active Filter Chips & Counter */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="font-display text-[20px] uppercase text-text-primary mr-2 flex items-center gap-1.5 tabular-nums">
              <span className="text-primary-container font-bold">{filteredProducts.length}</span>{' '}
              camisetas encontradas
            </div>

            {searchQuery.trim() && (
              <span className="inline-flex items-center gap-1.5 bg-surface-container-high text-primary-container px-2.5 py-1 rounded text-[11px] font-bold">
                &ldquo;{searchQuery.trim()}&rdquo;
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="hover:text-text-primary"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}

            {selectedComps.map((comp) => (
              <span
                key={comp}
                className="inline-flex items-center gap-1.5 bg-surface-container-high text-primary-container px-2.5 py-1 rounded text-[11px] font-bold"
              >
                {COMPETITION_OPTIONS.find((c) => c.id === comp)?.label ?? comp}
                <button
                  type="button"
                  onClick={() => toggleComp(comp)}
                  className="hover:text-text-primary"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}

            {selectedSize && (
              <span className="inline-flex items-center gap-1.5 bg-surface-container-high text-primary-container px-2.5 py-1 rounded text-[11px] font-bold">
                Talle {selectedSize}
                <button
                  type="button"
                  onClick={() => setSelectedSize(null)}
                  className="hover:text-text-primary"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}

            {selectedClubs.map((club) => (
              <span
                key={club}
                className="inline-flex items-center gap-1.5 bg-surface-container-high text-primary-container px-2.5 py-1 rounded text-[11px] font-bold"
              >
                {club}
                <button
                  type="button"
                  onClick={() => toggleClub(club)}
                  className="hover:text-text-primary"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-[11px] font-bold text-sale-badge hover:underline uppercase ml-1"
              >
                Limpiar todos
              </button>
            )}
          </div>

          {/* Sorting & View Modes */}
          <div className="flex items-center gap-4 ml-auto">
            <div className="flex items-center gap-2">
              <label
                htmlFor="catalog-sort"
                className="text-[11px] font-bold uppercase text-text-muted hidden sm:inline"
              >
                Ordenar por:
              </label>
              <select
                id="catalog-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-pitch-card text-text-primary text-[13px] py-1.5 px-3 rounded focus:outline-none focus:ring-1 focus:ring-primary-container cursor-pointer"
              >
                <option value="popular">Más populares</option>
                <option value="price-asc">Precio: menor a mayor</option>
                <option value="price-desc">Precio: mayor a menor</option>
                <option value="newest">Novedades 2024/25</option>
                <option value="retro">Históricas Retro</option>
              </select>
            </div>

            <div className="flex items-center bg-surface-container-lowest p-1 rounded-lg gap-1">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                title="Vista Cuadrícula"
                aria-label="Vista cuadrícula"
                aria-pressed={viewMode === 'grid'}
                className={`w-10 h-10 rounded flex items-center justify-center transition-colors ${viewMode === 'grid'
                    ? 'bg-primary-container text-on-primary-container shadow'
                    : 'text-text-secondary hover:text-text-primary'
                  }`}
              >
                <LayoutGrid className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                title="Vista Lista"
                aria-label="Vista lista"
                aria-pressed={viewMode === 'list'}
                className={`w-10 h-10 rounded flex items-center justify-center transition-colors ${viewMode === 'list'
                    ? 'bg-primary-container text-on-primary-container shadow'
                    : 'text-text-secondary hover:text-text-primary'
                  }`}
              >
                <List className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Two-Column Catalog Area */}
      <section className="w-full max-w-[1360px] mx-auto px-5 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT SIDEBAR: Filter Stack */}
          <aside className="lg:col-span-3 flex flex-col gap-4">
            <div className="bg-pitch-card rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-primary-container" />
                <span className="font-display text-[20px] uppercase text-text-primary font-semibold">
                  Filtros de Juego
                </span>
              </div>
              <span className="text-[11px] font-bold text-text-muted tabular-nums">
                {activeFilterCount} activos
              </span>
            </div>

            {/* 1. Competiciones */}
            <div className="bg-pitch-card rounded-lg p-4 flex flex-col gap-2.5">
              <h3 className="font-display text-[20px] uppercase text-text-primary font-semibold flex items-center justify-between">
                <span>Competiciones</span>
                <Trophy className="w-4 h-4 text-text-muted" />
              </h3>
              <div className="space-y-1 text-[13px]">
                {COMPETITION_OPTIONS.map((comp) => {
                  const checked = selectedComps.includes(comp.id);
                  const count = products.filter((p) => p.competition === comp.id).length;
                  return (
                    <label
                      key={comp.id}
                      className={`flex items-center justify-between p-1.5 rounded cursor-pointer transition-colors ${checked
                          ? 'bg-surface-container-high/70 text-text-primary'
                          : 'text-text-secondary hover:bg-surface-container hover:text-text-primary'
                        }`}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleComp(comp.id)}
                          className="accent-primary-container w-4 h-4 rounded"
                        />
                        <span className={checked ? 'font-semibold text-primary' : ''}>
                          {comp.label}
                        </span>
                      </span>
                      <span className="text-[11px] font-bold text-text-muted bg-surface-container-lowest px-1.5 py-0.5 rounded tabular-nums">
                        {count}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 2. Clubes & Países */}
            <div className="bg-pitch-card rounded-lg p-4 flex flex-col gap-2.5">
              <h3 className="font-display text-[20px] uppercase text-text-primary font-semibold flex items-center justify-between">
                <span>Clubes &amp; Países</span>
                <Shield className="w-4 h-4 text-text-muted" />
              </h3>
              <input
                type="text"
                value={clubSearch}
                onChange={(e) => setClubSearch(e.target.value)}
                placeholder="Filtrar club (ej. Peñarol)..."
                className="w-full bg-surface-container-lowest text-text-primary placeholder:text-text-muted text-[13px] px-3 py-1.5 rounded focus:outline-none focus:ring-1 focus:ring-primary-container"
              />
              <div className="max-h-44 overflow-y-auto space-y-1 text-[13px] no-scrollbar">
                {filteredClubOptions.map((club) => {
                  const checked = selectedClubs.includes(club);
                  const count = products.filter((p) => p.club === club).length;
                  return (
                    <label
                      key={club}
                      className="flex items-center justify-between p-1 rounded hover:bg-surface-container cursor-pointer text-text-secondary hover:text-text-primary"
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleClub(club)}
                          className="accent-primary-container"
                        />
                        <span className={checked ? 'text-primary font-semibold' : ''}>{club}</span>
                      </span>
                      <span className="text-[11px] text-text-muted tabular-nums">{count}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 3. Rango de Precio ($ UYU) */}
            <div className="bg-pitch-card rounded-lg p-4 flex flex-col gap-3">
              <h3 className="font-display text-[20px] uppercase text-text-primary font-semibold flex items-center justify-between">
                <span>Rango de Precio</span>
                <Banknote className="w-4 h-4 text-text-muted" />
              </h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-primary-container tabular-nums">
                  <span>$690 UYU</span>
                  <span>Hasta {formatUYUShort(maxPriceDraft)} UYU</span>
                </div>
                <input
                  type="range"
                  min={690}
                  max={maxCatalogPrice}
                  step={100}
                  value={maxPriceDraft}
                  onChange={(e) => setMaxPriceDraft(Number(e.target.value))}
                  aria-label="Precio máximo en UYU"
                  className="w-full accent-primary-container cursor-pointer"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-surface-container-lowest px-2.5 py-1.5 rounded flex flex-col">
                  <span className="text-[10px] font-bold text-text-muted uppercase">Mínimo</span>
                  <span className="font-display text-[17px] text-text-primary font-bold tabular-nums">
                    $690
                  </span>
                </div>
                <div className="bg-surface-container-lowest px-2.5 py-1.5 rounded flex flex-col">
                  <span className="text-[10px] font-bold text-text-muted uppercase">Máximo</span>
                  <span className="font-display text-[17px] text-text-primary font-bold tabular-nums">
                    {formatUYUShort(maxPriceDraft)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAppliedMaxPrice(maxPriceDraft)}
                className="w-full py-1.5 rounded bg-surface-container-high hover:bg-surface-container-highest text-primary-container text-[11px] uppercase font-bold transition-all"
              >
                Aplicar Precio
              </button>
            </div>

            {/* 4. Talles Disponibles */}
            <div className="bg-pitch-card rounded-lg p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-[20px] uppercase text-text-primary font-semibold">
                  Talle de Hincha
                </h3>
                <Link
                  href="/producto/uruguay-titular-2024#guia-talles"
                  className="text-[11px] font-bold text-primary-container hover:underline"
                >
                  Guía de Medidas
                </Link>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {SIZE_OPTIONS.map((sz) => {
                  const active = selectedSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(active ? null : sz)}
                      className={`py-2 rounded font-display text-[16px] font-bold transition-all ${sz === 'Kids' ? 'col-span-2 text-[13px] uppercase' : ''
                        } ${active
                          ? 'bg-primary-container text-on-primary-container shadow-md'
                          : 'bg-surface-container-lowest text-text-secondary hover:text-text-primary'
                        }`}
                    >
                      {sz === 'Kids' ? 'Niños / Kids' : sz}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Tipo de Edición */}
            <div className="bg-pitch-card rounded-lg p-4 flex flex-col gap-2.5">
              <h3 className="font-display text-[20px] uppercase text-text-primary font-semibold">
                Tipo de Edición
              </h3>
              <div className="space-y-1.5 text-[13px]">
                {EDITION_OPTIONS.map((ed) => {
                  const checked = selectedEditions.includes(ed.id);
                  return (
                    <label
                      key={ed.id}
                      className="flex items-center gap-2 cursor-pointer text-text-secondary hover:text-text-primary"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleEdition(ed.id)}
                        className="accent-primary-container"
                      />
                      <span className={checked ? 'text-primary font-semibold' : ''}>
                        {ed.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 6. Disponibilidad */}
            <div className="bg-surface-container-lowest rounded-lg p-4 flex flex-col gap-2">
              <div className="text-[11px] uppercase text-primary-container font-bold flex items-center gap-1">
                <Zap className="w-4 h-4" /> Despacho Rápido
              </div>
              <label className="flex items-center gap-2 text-[13px] text-text-primary cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyImmediate}
                  onChange={(e) => setOnlyImmediate(e.target.checked)}
                  className="accent-primary-container"
                />
                <span>En stock para envío en 24hs (DAC)</span>
              </label>
            </div>

            {/* Quick Help Card */}
            <button
              type="button"
              onClick={() =>
                showToast('Escribinos por WhatsApp al +598 99 450 202 y te conseguimos tu modelo')
              }
              className="bg-surface-container-low hover:bg-surface-container p-4 rounded-lg flex items-center gap-3 text-left transition-colors"
            >
              <Headphones className="w-8 h-8 text-primary-container shrink-0" />
              <div>
                <div className="font-display text-[19px] uppercase text-text-primary font-semibold leading-tight">
                  ¿Buscás una específica?
                </div>
                <p className="text-[12px] text-text-muted mt-0.5">
                  Escribinos por WhatsApp y conseguimos el modelo que te falta.
                </p>
              </div>
            </button>
          </aside>

          {/* RIGHT PRODUCT AREA */}
          <div className="lg:col-span-9 flex flex-col gap-8">
            {filteredProducts.length === 0 ? (
              <div className="bg-pitch-card rounded-xl p-12 text-center space-y-4">
                <h2 className="font-display text-[30px] uppercase text-text-primary font-bold">
                  No encontramos camisetas con esos filtros
                </h2>
                <p className="text-[14px] text-text-secondary max-w-md mx-auto">
                  Probá limpiar la búsqueda o ampliar el rango de precios para ver todo nuestro
                  stock disponible en Uruguay.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-6 py-2.5 rounded-lg bg-primary-container text-pitch-deep font-display text-[18px] uppercase font-bold hover:bg-surface-tint transition-colors"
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

                {/* In-Catalog Promo Banner */}
                <div className="w-full rounded-xl p-6 bg-gradient-to-r from-surface-container-low via-pitch-card to-surface-container-low shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="relative z-10 max-w-xl">
                    <div className="inline-flex items-center gap-1.5 text-gold-edition text-[11px] uppercase font-bold tracking-wider mb-1">
                      <Paintbrush className="w-4 h-4" /> Taller de Estampados Goltex
                    </div>
                    <h3 className="font-display text-[30px] uppercase text-text-primary leading-tight font-bold">
                      ¡Personalizá cualquier camiseta con tu nombre y número oficial por solo $450
                      UYU!
                    </h3>
                    <p className="text-[13px] text-text-secondary mt-1">
                      Tipografía original de cada selección y club. Vinilos termosellados de alta
                      resistencia deportiva, parches de campeón y estrellas históricas.
                    </p>
                  </div>
                  <Link
                    href="/producto/uruguay-titular-2024"
                    className="relative z-10 shrink-0 px-6 py-3 rounded bg-primary-container hover:bg-tertiary-container text-on-primary-container font-display text-[18px] uppercase tracking-wider font-bold transition-all shadow-lg flex items-center gap-2"
                  >
                    <Paintbrush className="w-4 h-4" />
                    <span>Personalizar Manto</span>
                  </Link>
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

                {/* Pagination / Load More */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-pitch-card p-4 rounded-lg">
                  <div className="text-[12px] font-semibold text-text-muted tabular-nums">
                    Mostrando{' '}
                    <span className="text-text-primary font-bold">
                      1 - {visibleProducts.length}
                    </span>{' '}
                    de{' '}
                    <span className="text-text-primary font-bold">{filteredProducts.length}</span>{' '}
                    camisetas
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled
                      aria-label="Página anterior"
                      className="w-9 h-9 rounded bg-surface-container text-text-muted flex items-center justify-center opacity-40"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      className="w-9 h-9 rounded bg-primary-container text-on-primary-container font-display text-[18px] font-bold shadow"
                    >
                      1
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisibleLimit(products.length)}
                      aria-label="Página siguiente"
                      className="w-9 h-9 rounded bg-surface-container text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {visibleLimit < filteredProducts.length ? (
                    <button
                      type="button"
                      onClick={() => setVisibleLimit((n) => n + 6)}
                      className="w-full sm:w-auto px-5 py-2 rounded bg-surface-container-high hover:bg-surface-container-highest text-primary-container text-[12px] uppercase font-bold transition-all flex items-center justify-center gap-2"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Cargar más camisetas</span>
                    </button>
                  ) : (
                    <span className="text-[12px] text-primary-container font-semibold">
                      Catálogo completo cargado
                    </span>
                  )}
                </div>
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
              <span className="text-[11px] uppercase text-primary-container font-bold tracking-wider">
                COMPROMISO GOLTEX URUGUAY
              </span>
              <h4 className="font-display text-[32px] uppercase text-text-primary font-bold leading-none mt-1">
                Llegamos a cada rincón del fútbol uruguayo
              </h4>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-text-muted text-[13px]">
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
