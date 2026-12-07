'use client';

import React from 'react';
import { LayoutGrid, List, SlidersHorizontal } from 'lucide-react';
import { CollectionId, JerseySize, ProductType, SportId } from '@/lib/catalog';
import { type SortOption } from './catalog-constants';
import { CatalogActiveChips } from './CatalogActiveChips';

interface CatalogToolbarProps {
  totalFiltered: number;
  searchQuery: string;
  onClearSearch: () => void;
  selectedTypes: ProductType[];
  onToggleType: (t: ProductType) => void;
  selectedSports: SportId[];
  onToggleSport: (s: SportId) => void;
  selectedCollections: CollectionId[];
  onToggleCollection: (c: CollectionId) => void;
  selectedSize: JerseySize | null;
  onClearSize: () => void;
  selectedClubs: string[];
  onToggleClub: (club: string) => void;
  activeFilterCount: number;
  onClearAll: () => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  onOpenMobileFilters: () => void;
}

export function CatalogToolbar({
  totalFiltered,
  searchQuery,
  onClearSearch,
  selectedTypes,
  onToggleType,
  selectedSports,
  onToggleSport,
  selectedCollections,
  onToggleCollection,
  selectedSize,
  onClearSize,
  selectedClubs,
  onToggleClub,
  activeFilterCount,
  onClearAll,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  onOpenMobileFilters,
}: CatalogToolbarProps) {
  return (
    <section className="w-full bg-pitch-deep sticky top-[68px] z-30 py-3 px-4 sm:px-5 shadow-md border-y border-border-subtle/40">
      <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <CatalogActiveChips
          totalFiltered={totalFiltered}
          searchQuery={searchQuery}
          onClearSearch={onClearSearch}
          selectedTypes={selectedTypes}
          onToggleType={onToggleType}
          selectedSports={selectedSports}
          onToggleSport={onToggleSport}
          selectedCollections={selectedCollections}
          onToggleCollection={onToggleCollection}
          selectedSize={selectedSize}
          onClearSize={onClearSize}
          selectedClubs={selectedClubs}
          onToggleClub={onToggleClub}
          activeFilterCount={activeFilterCount}
          onClearAll={onClearAll}
        />

        {/* Mobile Filters Trigger + Sorting + View Modes */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-4 ml-auto w-full sm:w-auto justify-between sm:justify-end min-w-0">
          <button
            type="button"
            onClick={onOpenMobileFilters}
            className="lg:hidden min-h-10 px-3.5 py-2 rounded-lg bg-surface-container-high border border-border-subtle/60 text-text-primary text-xs font-semibold inline-flex items-center gap-2 hover:bg-surface-container-highest transition-colors shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4 text-primary-container" aria-hidden="true" />
            <span>Filtros</span>
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-primary-container text-on-primary-container text-[10px] font-bold tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="flex items-center gap-2 flex-1 sm:flex-initial min-w-0">
            <label
              htmlFor="catalog-sort"
              className="text-xs font-semibold text-text-secondary hidden sm:inline shrink-0"
            >
              Ordenar por:
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="w-full sm:w-auto min-w-0 max-w-full min-h-10 bg-pitch-card border border-border-subtle/50 text-text-primary text-base sm:text-[13px] py-1.5 px-3 rounded-lg focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container cursor-pointer"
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
              onClick={() => onViewModeChange('grid')}
              title="Vista Cuadrícula"
              aria-label="Vista cuadrícula"
              aria-pressed={viewMode === 'grid'}
              className={`w-10 h-10 rounded flex items-center justify-center transition-colors ${
                viewMode === 'grid'
                  ? 'bg-primary-container text-on-primary-container shadow'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <LayoutGrid className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('list')}
              title="Vista Lista"
              aria-label="Vista lista"
              aria-pressed={viewMode === 'list'}
              className={`w-10 h-10 rounded flex items-center justify-center transition-colors ${
                viewMode === 'list'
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
  );
}
