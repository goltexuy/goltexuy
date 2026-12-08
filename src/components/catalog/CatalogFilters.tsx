'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import {
  Banknote,
  Headphones,
  Shield,
  SlidersHorizontal,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import {
  CollectionId,
  EditionType,
  JerseySize,
  Product,
  ProductType,
  SportId,
  formatUYUShort,
} from '@/lib/catalog';
import { WHATSAPP_PHONE } from '@/lib/commerce';
import {
  COLLECTION_OPTIONS,
  EDITION_OPTIONS,
  PRODUCT_TYPE_OPTIONS,
  SIZE_OPTIONS,
  SPORT_OPTIONS,
} from './catalog-constants';

interface CatalogFiltersProps {
  products: Product[];
  activeFilterCount: number;
  selectedTypes: ProductType[];
  onToggleType: (t: ProductType) => void;
  selectedSports: SportId[];
  onToggleSport: (s: SportId) => void;
  selectedCollections: CollectionId[];
  onToggleCollection: (c: CollectionId) => void;
  clubSearch: string;
  onClubSearchChange: (value: string) => void;
  filteredClubOptions: string[];
  selectedClubs: string[];
  onToggleClub: (club: string) => void;
  maxCatalogPrice: number;
  maxPriceDraft: number;
  onMaxPriceDraftChange: (price: number) => void;
  onApplyMaxPrice: () => void;
  selectedSize: JerseySize | null;
  onSelectSize: (size: JerseySize | null) => void;
  selectedEditions: EditionType[];
  onToggleEdition: (edition: EditionType) => void;
  onlyImmediate: boolean;
  onToggleOnlyImmediate: (checked: boolean) => void;
  onClearAll: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

function FilterStackContent({
  products,
  activeFilterCount,
  selectedTypes,
  onToggleType,
  selectedSports,
  onToggleSport,
  selectedCollections,
  onToggleCollection,
  clubSearch,
  onClubSearchChange,
  filteredClubOptions,
  selectedClubs,
  onToggleClub,
  maxCatalogPrice,
  maxPriceDraft,
  onMaxPriceDraftChange,
  onApplyMaxPrice,
  selectedSize,
  onSelectSize,
  selectedEditions,
  onToggleEdition,
  onlyImmediate,
  onToggleOnlyImmediate,
}: Omit<CatalogFiltersProps, 'isMobileOpen' | 'onCloseMobile' | 'onClearAll'>) {
  return (
    <div className="flex flex-col gap-4">
      <div className="bg-pitch-card border border-border-subtle/40 rounded-xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-primary-container" aria-hidden="true" />
          <span className="font-display text-[20px] uppercase text-text-primary font-semibold">
            Filtros
          </span>
        </div>
        <span className="text-[11px] font-bold text-text-secondary tabular-nums">
          {activeFilterCount} activos
        </span>
      </div>

      {/* 1. Tipo de prenda */}
      <div className="bg-pitch-card border border-border-subtle/40 rounded-xl p-4 flex flex-col gap-2.5">
        <h3 className="font-display text-[20px] uppercase text-text-primary font-semibold flex items-center justify-between">
          <span>Tipo de prenda</span>
        </h3>
        <div className="space-y-1 text-[13px]">
          {PRODUCT_TYPE_OPTIONS.map((opt) => {
            const checked = selectedTypes.includes(opt.id);
            const count = products.filter((p) => p.productType === opt.id).length;
            return (
              <label
                key={opt.id}
                className={`min-h-10 flex items-center justify-between px-2 py-1.5 rounded-lg cursor-pointer transition-colors ${
                  checked
                    ? 'bg-surface-container-high/70 text-text-primary'
                    : 'text-text-secondary hover:bg-surface-container hover:text-text-primary'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleType(opt.id)}
                    className="accent-primary-container w-4 h-4 rounded"
                  />
                  <span className={checked ? 'font-semibold text-primary' : ''}>
                    {opt.label}
                  </span>
                </span>
                <span className="text-[11px] font-bold text-text-secondary bg-surface-container-lowest px-1.5 py-0.5 rounded tabular-nums">
                  {count}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 2. Deporte */}
      <div className="bg-pitch-card border border-border-subtle/40 rounded-xl p-4 flex flex-col gap-2.5">
        <h3 className="font-display text-[20px] uppercase text-text-primary font-semibold flex items-center justify-between">
          <span>Deporte</span>
        </h3>
        <div className="space-y-1 text-[13px]">
          {SPORT_OPTIONS.map((opt) => {
            const checked = selectedSports.includes(opt.id);
            const count = products.filter((p) => p.sport === opt.id).length;
            return (
              <label
                key={opt.id}
                className={`min-h-10 flex items-center justify-between px-2 py-1.5 rounded-lg cursor-pointer transition-colors ${
                  checked
                    ? 'bg-surface-container-high/70 text-text-primary'
                    : 'text-text-secondary hover:bg-surface-container hover:text-text-primary'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleSport(opt.id)}
                    className="accent-primary-container w-4 h-4 rounded"
                  />
                  <span className={checked ? 'font-semibold text-primary' : ''}>
                    {opt.label}
                  </span>
                </span>
                <span className="text-[11px] font-bold text-text-secondary bg-surface-container-lowest px-1.5 py-0.5 rounded tabular-nums">
                  {count}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 3. Colección */}
      <div className="bg-pitch-card border border-border-subtle/40 rounded-xl p-4 flex flex-col gap-2.5">
        <h3 className="font-display text-[20px] uppercase text-text-primary font-semibold flex items-center justify-between">
          <span>Colección</span>
          <Trophy className="w-4 h-4 text-text-secondary" aria-hidden="true" />
        </h3>
        <div className="space-y-1 text-[13px]">
          {COLLECTION_OPTIONS.map((col) => {
            const checked = selectedCollections.includes(col.id);
            const count = products.filter((p) => p.collection === col.id).length;
            return (
              <label
                key={col.id}
                className={`min-h-10 flex items-center justify-between px-2 py-1.5 rounded-lg cursor-pointer transition-colors ${
                  checked
                    ? 'bg-surface-container-high/70 text-text-primary'
                    : 'text-text-secondary hover:bg-surface-container hover:text-text-primary'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleCollection(col.id)}
                    className="accent-primary-container w-4 h-4 rounded"
                  />
                  <span className={checked ? 'font-semibold text-primary' : ''}>
                    {col.label}
                  </span>
                </span>
                <span className="text-[11px] font-bold text-text-secondary bg-surface-container-lowest px-1.5 py-0.5 rounded tabular-nums">
                  {count}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 4. Equipo */}
      <div className="bg-pitch-card border border-border-subtle/40 rounded-xl p-4 flex flex-col gap-2.5">
        <h3 className="font-display text-[20px] uppercase text-text-primary font-semibold flex items-center justify-between">
          <span>Equipo</span>
          <Shield className="w-4 h-4 text-text-secondary" aria-hidden="true" />
        </h3>
        <input
          name="club"
          type="text"
          autoComplete="off"
          value={clubSearch}
          onChange={(e) => onClubSearchChange(e.target.value)}
          placeholder="Filtrar club (ej. Peñarol)…"
          aria-label="Filtrar club o país"
          className="w-full min-h-10 bg-surface-container-lowest border border-border-subtle/50 text-text-primary placeholder:text-text-secondary/80 text-base sm:text-[13px] px-3 py-1.5 rounded-lg focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container"
        />
        <div className="max-h-44 overflow-y-auto space-y-1 text-[13px] no-scrollbar">
          {filteredClubOptions.map((club) => {
            const checked = selectedClubs.includes(club);
            const count = products.filter((p) => p.club === club).length;
            return (
              <label
                key={club}
                className="min-h-10 flex items-center justify-between px-2 py-1 rounded-lg hover:bg-surface-container cursor-pointer text-text-secondary hover:text-text-primary"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleClub(club)}
                    className="accent-primary-container w-4 h-4"
                  />
                  <span className={checked ? 'text-primary font-semibold' : ''}>{club}</span>
                </span>
                <span className="text-[11px] text-text-secondary tabular-nums">{count}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 3. Rango de Precio ($ UYU) */}
      <div className="bg-pitch-card border border-border-subtle/40 rounded-xl p-4 flex flex-col gap-3">
        <h3 className="font-display text-[20px] uppercase text-text-primary font-semibold flex items-center justify-between">
          <span>Rango de Precio</span>
          <Banknote className="w-4 h-4 text-text-secondary" aria-hidden="true" />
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
            onChange={(e) => onMaxPriceDraftChange(Number(e.target.value))}
            aria-label="Precio máximo en UYU"
            className="w-full min-h-10 accent-primary-container cursor-pointer"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-surface-container-lowest px-2.5 py-1.5 rounded-lg flex flex-col">
            <span className="text-[11px] font-semibold text-text-secondary">Mínimo</span>
            <span className="font-display text-[17px] text-text-primary font-bold tabular-nums">
              $690
            </span>
          </div>
          <div className="bg-surface-container-lowest px-2.5 py-1.5 rounded-lg flex flex-col">
            <span className="text-[11px] font-semibold text-text-secondary">Máximo</span>
            <span className="font-display text-[17px] text-text-primary font-bold tabular-nums">
              {formatUYUShort(maxPriceDraft)}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onApplyMaxPrice}
          className="w-full min-h-10 py-2 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-primary-container text-xs font-semibold transition-colors"
        >
          Aplicar Precio
        </button>
      </div>

      {/* 4. Talles Disponibles */}
      <div className="bg-pitch-card border border-border-subtle/40 rounded-xl p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-[20px] uppercase text-text-primary font-semibold">
            Talle de Hincha
          </h3>
          <Link
            href="/producto/uruguay-titular-2024#guia-talles"
            className="min-h-10 inline-flex items-center px-1 text-[11px] font-bold text-primary-container hover:underline"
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
                onClick={() => onSelectSize(active ? null : sz)}
                aria-pressed={active}
                className={`min-h-10 py-2 rounded-lg font-display text-[16px] font-bold transition-colors ${
                  sz === 'Kids' ? 'col-span-2 text-xs' : ''
                } ${
                  active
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
      <div className="bg-pitch-card border border-border-subtle/40 rounded-xl p-4 flex flex-col gap-2.5">
        <h3 className="font-display text-[20px] uppercase text-text-primary font-semibold">
          Tipo de Edición
        </h3>
        <div className="space-y-1 text-[13px]">
          {EDITION_OPTIONS.map((ed) => {
            const checked = selectedEditions.includes(ed.id);
            return (
              <label
                key={ed.id}
                className="min-h-10 flex items-center gap-2.5 px-1.5 py-1 rounded-lg hover:bg-surface-container cursor-pointer text-text-secondary hover:text-text-primary"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleEdition(ed.id)}
                  className="accent-primary-container w-4 h-4"
                />
                <span className={checked ? 'text-primary font-semibold' : ''}>{ed.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 6. Disponibilidad */}
      <div className="bg-surface-container-lowest border border-border-subtle/40 rounded-xl p-4 flex flex-col gap-2">
        <div className="text-xs text-primary-container font-semibold flex items-center gap-1">
          <Zap className="w-4 h-4" aria-hidden="true" /> Despacho Rápido
        </div>
        <label className="min-h-10 flex items-center gap-2.5 text-[13px] text-text-primary cursor-pointer">
          <input
            type="checkbox"
            checked={onlyImmediate}
            onChange={(e) => onToggleOnlyImmediate(e.target.checked)}
            className="accent-primary-container w-4 h-4"
          />
          <span>En stock para envío en 24hs (DAC)</span>
        </label>
      </div>

      {/* Quick Help Card */}
      <a
        href={`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
          'Hola Goltex.uy! Estoy buscando una camiseta específica del catálogo.'
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        className="bg-surface-container-low border border-border-subtle/40 hover:bg-surface-container p-4 rounded-xl flex items-center gap-3 text-left transition-colors"
      >
        <Headphones className="w-8 h-8 text-primary-container shrink-0" aria-hidden="true" />
        <div>
          <div className="font-display text-[19px] uppercase text-text-primary font-semibold leading-tight">
            ¿Buscás una específica?
          </div>
          <p className="text-[12px] text-text-secondary mt-0.5">
            Escribinos por WhatsApp y conseguimos el modelo que te falta.
          </p>
        </div>
      </a>
    </div>
  );
}

export function CatalogFilters({
  isMobileOpen,
  onCloseMobile,
  onClearAll,
  ...stackProps
}: CatalogFiltersProps) {
  useEffect(() => {
    if (!isMobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:col-span-3">
        <FilterStackContent {...stackProps} />
      </aside>

      {/* Mobile Filter Drawer */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Filtros del catálogo"
        >
          <button
            type="button"
            aria-label="Cerrar filtros"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-pitch-deep/80 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-sm h-dvh bg-background border-r border-border-subtle/60 flex flex-col overflow-hidden overscroll-contain shadow-2xl">
            <div className="shrink-0 px-4 py-3.5 bg-surface-container-lowest border-b border-border-subtle/50 flex items-center justify-between">
              <span className="font-display text-[22px] uppercase text-text-primary font-bold">
                Filtros
              </span>
              <div className="flex items-center gap-2">
                {stackProps.activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={onClearAll}
                    className="min-h-10 px-2.5 text-xs font-semibold text-sale-badge hover:underline"
                  >
                    Limpiar
                  </button>
                )}
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Cerrar filtros"
                  className="min-w-11 min-h-11 rounded-lg bg-surface-container text-text-secondary hover:text-text-primary flex items-center justify-center"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain p-4 no-scrollbar">
              <FilterStackContent {...stackProps} />
            </div>
            <div className="shrink-0 p-4 bg-surface-container-lowest border-t border-border-subtle/50">
              <button
                type="button"
                onClick={onCloseMobile}
                className="w-full min-h-11 rounded-lg bg-primary-container text-on-primary-container font-display text-[19px] uppercase font-bold"
              >
                Ver resultados
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
