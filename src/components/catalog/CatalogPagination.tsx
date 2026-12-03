'use client';

import React from 'react';
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';

interface CatalogPaginationProps {
  visibleCount: number;
  totalFiltered: number;
  visibleLimit: number;
  onShowAll: () => void;
  onLoadMore: () => void;
}

export function CatalogPagination({
  visibleCount,
  totalFiltered,
  visibleLimit,
  onShowAll,
  onLoadMore,
}: CatalogPaginationProps) {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-pitch-card border border-border-subtle/40 p-4 rounded-xl">
      <div className="text-[12px] font-semibold text-text-secondary tabular-nums">
        Mostrando{' '}
        <span className="text-text-primary font-bold">1 - {visibleCount}</span> de{' '}
        <span className="text-text-primary font-bold">{totalFiltered}</span> camisetas
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled
          aria-label="Página anterior"
          className="w-10 h-10 rounded-lg bg-surface-container text-text-secondary flex items-center justify-center opacity-40"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-current="page"
          className="w-10 h-10 rounded-lg bg-primary-container text-on-primary-container font-display text-[18px] font-bold shadow"
        >
          1
        </button>
        <button
          type="button"
          onClick={onShowAll}
          aria-label="Mostrar todas las camisetas"
          className="w-10 h-10 rounded-lg bg-surface-container text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors"
        >
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {visibleLimit < totalFiltered ? (
        <button
          type="button"
          onClick={onLoadMore}
          className="w-full sm:w-auto min-h-10 px-5 py-2 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-primary-container text-xs font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>Cargar más camisetas</span>
        </button>
      ) : (
        <span className="text-[12px] text-primary-container font-semibold">
          Catálogo completo cargado
        </span>
      )}
    </div>
  );
}
