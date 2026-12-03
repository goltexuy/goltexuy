'use client';

import React from 'react';
import { X } from 'lucide-react';
import { CompetitionId, JerseySize } from '@/lib/catalog';
import { COMPETITION_OPTIONS } from './catalog-constants';

interface CatalogActiveChipsProps {
  totalFiltered: number;
  searchQuery: string;
  onClearSearch: () => void;
  selectedComps: CompetitionId[];
  onToggleComp: (comp: CompetitionId) => void;
  selectedSize: JerseySize | null;
  onClearSize: () => void;
  selectedClubs: string[];
  onToggleClub: (club: string) => void;
  activeFilterCount: number;
  onClearAll: () => void;
}

export function CatalogActiveChips({
  totalFiltered,
  searchQuery,
  onClearSearch,
  selectedComps,
  onToggleComp,
  selectedSize,
  onClearSize,
  selectedClubs,
  onToggleClub,
  activeFilterCount,
  onClearAll,
}: CatalogActiveChipsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="font-display text-[20px] uppercase text-text-primary mr-2 flex items-center gap-1.5 tabular-nums">
        <span className="text-primary-container font-bold">{totalFiltered}</span>{' '}
        camisetas encontradas
      </div>

      {searchQuery.trim() && (
        <span className="inline-flex items-center gap-1 bg-surface-container-high border border-border-subtle/50 text-primary-container pl-2.5 pr-1 py-1 rounded-md text-[11px] font-bold">
          <span>&ldquo;{searchQuery.trim()}&rdquo;</span>
          <button
            type="button"
            onClick={onClearSearch}
            aria-label="Quitar búsqueda"
            className="min-w-6 min-h-6 rounded flex items-center justify-center hover:text-text-primary hover:bg-surface-container-highest transition-colors"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </span>
      )}

      {selectedComps.map((comp) => {
        const label = COMPETITION_OPTIONS.find((c) => c.id === comp)?.label ?? comp;
        return (
          <span
            key={comp}
            className="inline-flex items-center gap-1 bg-surface-container-high border border-border-subtle/50 text-primary-container pl-2.5 pr-1 py-1 rounded-md text-[11px] font-bold"
          >
            <span>{label}</span>
            <button
              type="button"
              onClick={() => onToggleComp(comp)}
              aria-label={`Quitar filtro ${label}`}
              className="min-w-6 min-h-6 rounded flex items-center justify-center hover:text-text-primary hover:bg-surface-container-highest transition-colors"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </span>
        );
      })}

      {selectedSize && (
        <span className="inline-flex items-center gap-1 bg-surface-container-high border border-border-subtle/50 text-primary-container pl-2.5 pr-1 py-1 rounded-md text-[11px] font-bold">
          <span>Talle {selectedSize}</span>
          <button
            type="button"
            onClick={onClearSize}
            aria-label={`Quitar filtro talle ${selectedSize}`}
            className="min-w-6 min-h-6 rounded flex items-center justify-center hover:text-text-primary hover:bg-surface-container-highest transition-colors"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </span>
      )}

      {selectedClubs.map((club) => (
        <span
          key={club}
          className="inline-flex items-center gap-1 bg-surface-container-high border border-border-subtle/50 text-primary-container pl-2.5 pr-1 py-1 rounded-md text-[11px] font-bold"
        >
          <span>{club}</span>
          <button
            type="button"
            onClick={() => onToggleClub(club)}
            aria-label={`Quitar filtro ${club}`}
            className="min-w-6 min-h-6 rounded flex items-center justify-center hover:text-text-primary hover:bg-surface-container-highest transition-colors"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </span>
      ))}

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={onClearAll}
          className="min-h-10 px-2 text-xs font-semibold text-sale-badge hover:underline inline-flex items-center"
        >
          Limpiar todos
        </button>
      )}
    </div>
  );
}
