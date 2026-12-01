'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Copy,
  MagnifyingGlass,
  SlidersHorizontal,
  WarningCircle,
  ArrowCounterClockwise,
} from '@phosphor-icons/react';
import {
  COLOR_TOKENS,
  type ColorTokenSpec,
} from '@/data/design-system-manifest';
import { useDesignSystemTheme } from './DesignSystemThemeShell';

type GroupFilter = 'all' | ColorTokenSpec['group'];

const GROUP_TABS: readonly { id: GroupFilter; label: string }[] = [
  { id: 'all', label: 'Todos (24)' },
  { id: 'surfaces', label: 'Superficies' },
  { id: 'brand', label: 'La Celeste' },
  { id: 'typography', label: 'Tipografía' },
  { id: 'status', label: 'Estados y Bordes' },
];

export function TokenExplorer() {
  const { theme, announcePolite } = useDesignSystemTheme();
  const listRef = useRef<HTMLUListElement>(null);

  const [activeGroup, setActiveGroup] = useState<GroupFilter>('all');
  const [query, setQuery] = useState('');
  const [hasInteracted, setHasInteracted] = useState(false);
  const [selectedToken, setSelectedToken] = useState<ColorTokenSpec>(
    COLOR_TOKENS.find((t) => t.id === 'brand-primary-container') ??
      COLOR_TOKENS[0]
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [simulateLoading, setSimulateLoading] = useState(false);

  const trimmed = query.trim();
  // Validate only AFTER user interaction (Modern Web Guidance: accessible-error-announcement)
  const hasValidationError = hasInteracted && trimmed.length === 1;

  const filteredTokens = useMemo(() => {
    return COLOR_TOKENS.filter((token) => {
      if (activeGroup !== 'all' && token.group !== activeGroup) return false;
      if (trimmed.length >= 2) {
        const needle = trimmed.toLowerCase();
        return (
          token.name.toLowerCase().includes(needle) ||
          token.cssVar.toLowerCase().includes(needle) ||
          token.hex.toLowerCase().includes(needle) ||
          token.lightHex.toLowerCase().includes(needle) ||
          token.role.toLowerCase().includes(needle)
        );
      }
      return true;
    });
  }, [activeGroup, trimmed]);

  // CSS Custom Highlight API (Baseline Newly Available 2026-03) — highlights search matches
  // without mutating React DOM nodes or injecting <mark> wrappers.
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof CSS === 'undefined' ||
      !('highlights' in CSS) ||
      typeof Highlight === 'undefined'
    ) {
      return;
    }

    const registry = CSS.highlights;
    registry.delete('token-match');

    if (trimmed.length < 2 || simulateLoading || !listRef.current) {
      return;
    }

    const needle = trimmed.toLowerCase();
    const walker = document.createTreeWalker(
      listRef.current,
      NodeFilter.SHOW_TEXT
    );
    const ranges: Range[] = [];

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const content = node.textContent ?? '';
      const lower = content.toLowerCase();
      let start = lower.indexOf(needle);
      while (start !== -1) {
        const range = new Range();
        range.setStart(node, start);
        range.setEnd(node, start + needle.length);
        ranges.push(range);
        start = lower.indexOf(needle, start + needle.length);
      }
    }

    if (ranges.length > 0) {
      registry.set('token-match', new Highlight(...ranges));
    }

    return () => {
      registry.delete('token-match');
    };
  }, [trimmed, filteredTokens, simulateLoading]);

  const handleCopy = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      announcePolite(`Copiado ${value}`);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1500);
    } catch {
      // Clipboard API unavailable in non-secure contexts
    }
  };

  const resetFilters = () => {
    setQuery('');
    setHasInteracted(false);
    setActiveGroup('all');
    setSimulateLoading(false);
    announcePolite('Filtros restablecidos');
  };

  const handleSearchBlur = () => {
    if (trimmed.length === 1) {
      setHasInteracted(true);
      announcePolite(
        'Filtrar tokens semánticos: Ingresá al menos 2 caracteres para filtrar la colección.'
      );
    }
  };

  const activeHex =
    theme === 'light' ? selectedToken.lightHex : selectedToken.hex;

  return (
    <div className="space-y-8">
      {/* Filter & Search Toolbar — Asymmetric Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
        {/* Rule 6 + Modern Web Guidance: validate only after interaction */}
        <div className="ds-field-group flex flex-col gap-2 lg:col-span-5">
          <label
            htmlFor="token-search"
            className={`ds-field-label text-xs font-bold uppercase tracking-[0.12em] ${
              hasValidationError ? 'text-sale-badge' : 'text-on-surface'
            }`}
          >
            Filtrar tokens semánticos
          </label>
          <div className="relative">
            <MagnifyingGlass
              size={18}
              weight="regular"
              aria-hidden="true"
              className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 ${
                hasValidationError ? 'text-sale-badge' : 'text-text-muted'
              }`}
            />
            <input
              id="token-search"
              type="search"
              minLength={2}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.trim().length !== 1 && hasInteracted) {
                  setHasInteracted(false);
                }
              }}
              onBlur={handleSearchBlur}
              placeholder="Ej: pitch-card, #38B6FF, --color-primary..."
              aria-invalid={hasValidationError ? 'true' : 'false'}
              aria-describedby={
                hasValidationError ? 'token-search-error' : 'token-search-hint'
              }
              className={`min-h-11 w-full rounded-xl bg-surface-container-low pl-10 pr-10 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:outline-none ${
                hasValidationError
                  ? 'border-2 border-sale-badge'
                  : 'border border-border-subtle focus:border-primary-container'
              }`}
            />
            {hasValidationError && (
              <WarningCircle
                size={18}
                weight="regular"
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sale-badge"
              />
            )}
          </div>
          {hasValidationError ? (
            <p
              id="token-search-error"
              className="text-xs font-semibold text-sale-badge"
            >
              Ingresá al menos 2 caracteres para filtrar la colección de variables.
            </p>
          ) : (
            <p id="token-search-hint" className="text-xs text-text-secondary">
              Buscá por nombre semántico, variable CSS o hexadecimal (resaltado nativo con CSS Highlights).
            </p>
          )}
        </div>

        {/* Shared-Layout Filter Pills + Skeleton Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 lg:col-span-7 lg:justify-end">
          <div
            role="tablist"
            aria-label="Filtrar categoría de color"
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border-subtle/70 bg-pitch-deep p-1.5"
          >
            {GROUP_TABS.map((tab) => {
              const isActive = activeGroup === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveGroup(tab.id)}
                  className={`relative min-h-9 rounded-lg px-3.5 py-1.5 text-xs font-bold tracking-wide transition-colors active:scale-[0.98] ${
                    isActive
                      ? 'text-on-primary'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="token-tab-pill"
                      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                      className="absolute inset-0 rounded-lg bg-primary-container"
                    />
                  )}
                  <span className="ds-trim-both relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setSimulateLoading((prev) => !prev)}
            aria-pressed={simulateLoading}
            className={`min-h-10 inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-colors active:scale-[0.98] ${
              simulateLoading
                ? 'border-primary-container bg-pitch-card-hover text-primary'
                : 'border-border-subtle bg-pitch-card text-text-secondary hover:text-text-primary'
            }`}
          >
            <SlidersHorizontal size={16} weight="regular" aria-hidden="true" />
            <span className="ds-trim-both">
              {simulateLoading ? 'Ver tokens' : 'Probar skeleton'}
            </span>
          </button>
        </div>
      </div>

      {/* Asymmetric 4/8 Workspace: Left Sticky Liquid Glass Inspector / Right Hairline Token Ledger */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left 4 columns: Live Selected Token Inspector */}
        <div className="lg:sticky lg:top-24 lg:col-span-4">
          <div className="ds-liquid-glass overflow-hidden rounded-2xl bg-pitch-card/90 backdrop-blur-md">
            <div
              key={`${selectedToken.id}-${theme}`}
              data-token-hex={activeHex}
              className="relative h-44 w-full border-b border-border-subtle/60"
              style={{ backgroundColor: activeHex }}
            >
              <span className="absolute bottom-3 left-4 rounded-md border border-white/15 bg-[#070E18]/85 px-2.5 py-1 font-mono text-xs font-medium text-white backdrop-blur-md">
                {activeHex}
              </span>
              <span className="absolute right-4 top-3 rounded-md border border-white/15 bg-[#070E18]/75 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white/90 backdrop-blur-md">
                {theme === 'light' ? 'Light' : 'Dark'}
              </span>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-primary">
                  {selectedToken.figmaVariableId}
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-text-primary">
                  {selectedToken.name}
                </h3>
                <p className="mt-2 text-pretty text-sm leading-relaxed text-text-secondary">
                  {selectedToken.role}
                </p>
              </div>

              <div className="divide-y divide-border-subtle/50 border-t border-border-subtle/50 text-xs">
                <div className="flex items-center justify-between gap-3 py-3">
                  <span className="text-text-secondary">Dark / Light</span>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="inline-flex items-center gap-1.5 text-on-surface">
                      <span
                        className="h-3 w-3 rounded-sm border border-border-subtle"
                        style={{ backgroundColor: selectedToken.hex }}
                        aria-hidden="true"
                      />
                      {selectedToken.hex}
                    </span>
                    <span className="text-text-muted">/</span>
                    <span className="inline-flex items-center gap-1.5 text-on-surface">
                      <span
                        className="h-3 w-3 rounded-sm border border-border-subtle"
                        style={{ backgroundColor: selectedToken.lightHex }}
                        aria-hidden="true"
                      />
                      {selectedToken.lightHex}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 py-3">
                  <span className="text-text-secondary">CSS Variable</span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(`var(${selectedToken.cssVar})`, 'css')
                    }
                    className="inline-flex items-center gap-1.5 font-mono text-primary transition-colors hover:text-text-primary"
                  >
                    <span>var({selectedToken.cssVar})</span>
                    {copiedKey === 'css' ? (
                      <Check size={14} weight="regular" aria-hidden="true" />
                    ) : (
                      <Copy size={14} weight="regular" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 py-3">
                  <span className="text-text-secondary">Tailwind v4</span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(selectedToken.tailwindClass, 'tw')
                    }
                    className="inline-flex items-center gap-1.5 font-mono text-on-surface transition-colors hover:text-primary"
                  >
                    <span>{selectedToken.tailwindClass}</span>
                    {copiedKey === 'tw' ? (
                      <Check size={14} weight="regular" aria-hidden="true" />
                    ) : (
                      <Copy size={14} weight="regular" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right 8 columns: Clean Hairline-Divided Token Ledger */}
        <div className="lg:col-span-8">
          {simulateLoading ? (
            <div
              aria-busy="true"
              aria-label="Cargando tokens del sistema"
              className="divide-y divide-border-subtle/40 border-y border-border-subtle/60"
            >
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-4 py-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-11 w-11 animate-pulse rounded-xl bg-surface-container-high" />
                    <div className="space-y-2">
                      <div className="h-4 w-44 animate-pulse rounded bg-surface-container-high" />
                      <div className="h-3 w-64 animate-pulse rounded bg-surface-container" />
                    </div>
                  </div>
                  <div className="h-6 w-20 animate-pulse rounded-md bg-surface-container-high" />
                </div>
              ))}
            </div>
          ) : filteredTokens.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-border-subtle bg-pitch-card/75 px-6 py-14 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-border-subtle bg-surface-container-low text-primary-container">
                <MagnifyingGlass size={26} weight="regular" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold uppercase text-text-primary">
                Sin coincidencias para &ldquo;{trimmed}&rdquo;
              </h3>
              <p className="mt-2 max-w-md text-pretty text-sm leading-relaxed text-text-secondary">
                No existen variables semánticas con ese criterio en la colección activa. Restablecé los filtros para volver al catálogo completo.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="ds-trim-both mt-6 min-h-11 inline-flex items-center gap-2 rounded-xl bg-primary-container px-5 py-2.5 font-display text-lg font-bold text-on-primary transition-colors hover:bg-surface-tint active:scale-[0.98]"
              >
                <ArrowCounterClockwise
                  size={18}
                  weight="regular"
                  aria-hidden="true"
                />
                <span>Restablecer filtros</span>
              </button>
            </div>
          ) : (
            <motion.ul
              ref={listRef}
              layout
              className="divide-y divide-border-subtle/50 border-y border-border-subtle/70"
            >
              <AnimatePresence initial={false}>
                {filteredTokens.map((token) => {
                  const isSelected = selectedToken.id === token.id;
                  const rowHex =
                    theme === 'light' ? token.lightHex : token.hex;
                  return (
                    <motion.li
                      key={token.id}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedToken(token)}
                        className={`group flex w-full items-center justify-between gap-4 px-3 py-3.5 text-left transition-colors ${
                          isSelected
                            ? 'bg-pitch-card-hover'
                            : 'hover:bg-pitch-card/60'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-4">
                          <span
                            className="h-11 w-11 shrink-0 rounded-xl border border-border-subtle shadow-[inset_0_1px_0_var(--ds-glass-highlight)]"
                            style={{ backgroundColor: rowHex }}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-sm font-medium text-text-primary group-hover:text-primary-container">
                                {token.name}
                              </span>
                              {isSelected && (
                                <span className="ds-trim-both rounded bg-primary-container/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-primary-container">
                                  Activo
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 truncate text-xs text-text-secondary">
                              {token.role}
                            </p>
                          </div>
                        </div>

                        <div className="hidden shrink-0 text-right sm:block">
                          <span className="block font-mono text-xs font-medium text-primary tabular-nums">
                            {rowHex}
                          </span>
                          <span className="block font-mono text-[11px] text-text-muted">
                            {token.cssVar}
                          </span>
                        </div>
                      </button>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </motion.ul>
          )}
        </div>
      </div>
    </div>
  );
}
