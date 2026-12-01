'use client';

import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Heart,
  MagnifyingGlass,
  ShoppingBag,
  Sparkle,
  WarningCircle,
} from '@phosphor-icons/react';
import { getFigmaNodeUrl } from '@/data/design-system-manifest';
import { MagneticAction } from './MotionPrimitives';
import { useDesignSystemTheme } from './DesignSystemThemeShell';

type WorkbenchState = 'default' | 'loading' | 'empty' | 'error' | 'glass';
type DensityMode = 'compact' | 'comfortable' | 'spacious';

const STATE_TABS: readonly {
  id: WorkbenchState;
  label: string;
  figmaNodeId: string;
}[] = [
  { id: 'default', label: 'Interactivo', figmaNodeId: '9:183' },
  { id: 'loading', label: 'Loading Skeleton', figmaNodeId: '14:114' },
  { id: 'empty', label: 'Empty State', figmaNodeId: '14:153' },
  { id: 'error', label: 'Form & Error', figmaNodeId: '14:152' },
  { id: 'glass', label: 'Liquid Glass', figmaNodeId: '14:174' },
];

const DENSITY_OPTIONS: readonly { id: DensityMode; label: string }[] = [
  { id: 'compact', label: 'Compacto' },
  { id: 'comfortable', label: 'Base' },
  { id: 'spacious', label: 'Amplio' },
];

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const;

export function ComponentWorkbench() {
  const { announcePolite } = useDesignSystemTheme();
  const inputRef = useRef<HTMLInputElement>(null);

  const [activeState, setActiveState] = useState<WorkbenchState>('default');
  const [density, setDensity] = useState<DensityMode>('comfortable');
  const [selectedSize, setSelectedSize] = useState<(typeof SIZES)[number]>('L');
  const [isFavorite, setIsFavorite] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  // Post-interaction accessible validation state (Modern Web Guidance: accessible-error-announcement)
  const [formInput, setFormInput] = useState('');
  const [formTouched, setFormTouched] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const activeTabMeta =
    STATE_TABS.find((t) => t.id === activeState) ?? STATE_TABS[0];

  const isFieldInvalid = formInput.trim().length < 2;
  const showFieldError = formTouched && isFieldInvalid;

  const handleQuickAdd = () => {
    setIsAdded(true);
    announcePolite(`Camiseta Uruguay Titular 2026 talle ${selectedSize} agregada`);
    window.setTimeout(() => setIsAdded(false), 1400);
  };

  const handleFieldBlur = () => {
    setFormTouched(true);
    if (formInput.trim().length < 2) {
      announcePolite(
        'Club, selección o jugador: Ingresá al menos 2 caracteres para buscar en el catálogo.'
      );
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormTouched(true);
    if (isFieldInvalid) {
      // Modern Web Guidance: focus first invalid field on failed submit
      inputRef.current?.focus();
      announcePolite(
        'Club, selección o jugador: Ingresá al menos 2 caracteres para buscar en el catálogo.'
      );
      return;
    }
    setSubmittedNotice(true);
    announcePolite(`Consulta validada para ${formInput.trim()}`);
    window.setTimeout(() => setSubmittedNotice(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Shared Layout State Switcher + Density Token Control */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle/70 pb-5">
        <div
          role="tablist"
          aria-label="Seleccionar estado de componente"
          className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border-subtle/70 bg-background p-1.5"
        >
          {STATE_TABS.map((tab) => {
            const active = activeState === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveState(tab.id)}
                className={`relative min-h-9 rounded-lg px-3.5 py-1.5 text-xs font-bold tracking-wide transition-colors active:scale-[0.98] ${
                  active
                    ? 'text-on-primary'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="workbench-state-pill"
                    transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                    className="absolute inset-0 rounded-lg bg-primary-container"
                  />
                )}
                <span className="ds-trim-both relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {activeState === 'default' && (
            <div
              role="group"
              aria-label="Densidad reactiva por Container Style Queries"
              className="inline-flex items-center gap-1 rounded-lg border border-border-subtle/70 bg-background p-1"
            >
              {DENSITY_OPTIONS.map((opt) => {
                const selected = density === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setDensity(opt.id)}
                    className={`min-h-8 rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
                      selected
                        ? 'bg-primary-container text-on-primary'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}

          <a
            href={getFigmaNodeUrl(activeTabMeta.figmaNodeId)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-primary transition-colors hover:text-text-primary"
          >
            <span>Nodo {activeTabMeta.figmaNodeId} en Figma</span>
            <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Asymmetric Stage: 7 cols Live Sandbox / 5 cols Engineering Spec */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div
          data-density={density}
          style={{ '--density': density } as React.CSSProperties}
          className="relative overflow-hidden rounded-2xl border border-border-subtle/80 bg-background p-6 sm:p-10 lg:col-span-7"
        >
          {/* Subtle stadium architectural grid dots */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, var(--color-primary) 1px, transparent 0)',
              backgroundSize: '28px 28px',
            }}
          />

          <div className="relative z-10 flex min-h-[440px] items-center justify-center">
            <AnimatePresence mode="wait" initial={false}>
              {activeState === 'default' && (
                <motion.div
                  key="state-default"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                  className="w-full max-w-[340px]"
                >
                  <article className="ds-liquid-glass overflow-hidden rounded-2xl bg-pitch-card">
                    <div
                      className="relative flex items-center justify-center bg-surface-container-low p-6 transition-[height] duration-200"
                      style={{ height: 'var(--ds-stage-h, 224px)' }}
                    >
                      <span className="ds-trim-both absolute left-3 top-3 rounded-md bg-primary-container px-2.5 py-1.5 text-[11px] font-bold tracking-wide text-on-primary">
                        NUEVA 2026
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsFavorite((prev) => !prev)}
                        aria-pressed={isFavorite}
                        aria-label={
                          isFavorite
                            ? 'Quitar de favoritos'
                            : 'Guardar en favoritos'
                        }
                        className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border transition-colors active:scale-95 ${
                          isFavorite
                            ? 'border-favorite-accent bg-pitch-card text-favorite-accent'
                            : 'border-border-subtle bg-pitch-card/90 text-text-secondary hover:border-primary-container hover:text-text-primary'
                        }`}
                      >
                        <Heart
                          size={18}
                          weight={isFavorite ? 'fill' : 'regular'}
                          aria-hidden="true"
                        />
                      </button>

                      {/* Clean SVG Jersey Silhouette */}
                      <svg
                        width="138"
                        height="146"
                        viewBox="0 0 180 190"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M56 18L22 40L8 84L38 94L46 68V172C46 175.314 48.6863 178 52 178H128C131.314 178 134 175.314 134 172V68L142 94L172 84L158 40L124 18L108 28C102.5 34 96.5 37 90 37C83.5 37 77.5 34 72 28L56 18Z"
                          fill="var(--color-primary-container)"
                          fillOpacity="0.16"
                          stroke="var(--color-primary-container)"
                          strokeWidth="2.5"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M72 28C77 37 83 42 90 42C97 42 103 37 108 28"
                          stroke="var(--color-primary)"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                        <circle
                          cx="110"
                          cy="62"
                          r="9"
                          fill="var(--color-background)"
                          stroke="var(--color-gold-edition)"
                          strokeWidth="2"
                        />
                      </svg>
                    </div>

                    {/* Container Style Query reactive body */}
                    <div className="ds-density-target flex flex-col">
                      <div>
                        <span className="block text-[11px] font-bold uppercase tracking-[0.1em] text-primary-container">
                          SELECCIÓN URUGUAYA
                        </span>
                        <h3 className="mt-1 text-balance font-display text-2xl font-semibold leading-tight text-text-primary">
                          Uruguay Titular 2026 — Valverde #15
                        </h3>
                      </div>

                      <div className="border-t border-border-subtle/50 pt-3">
                        <div className="flex items-baseline gap-2.5 tabular-nums">
                          <span className="font-display text-2xl font-bold text-primary-container">
                            $ 2.490 UYU
                          </span>
                          <span className="text-xs text-text-secondary/80 line-through">
                            $ 2.890 UYU
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-text-secondary">
                          Transferencia, Mercado Pago o Efectivo
                        </p>
                      </div>

                      {/* Animated LayoutId Size Chips */}
                      <div
                        role="group"
                        aria-label="Seleccionar talle"
                        className="grid grid-cols-5 gap-1.5"
                      >
                        {SIZES.map((sz) => {
                          const active = selectedSize === sz;
                          return (
                            <button
                              key={sz}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setSelectedSize(sz)}
                              className={`relative min-h-10 rounded-lg text-xs font-bold transition-colors active:scale-[0.97] ${
                                active
                                  ? 'text-on-primary'
                                  : 'bg-surface-container text-text-secondary hover:bg-surface-container-high hover:text-text-primary'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="active-size-bg"
                                  transition={{
                                    type: 'spring',
                                    stiffness: 240,
                                    damping: 24,
                                  }}
                                  className="absolute inset-0 rounded-lg bg-primary-container"
                                />
                              )}
                              <span className="ds-trim-both relative z-10">
                                {sz}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={handleQuickAdd}
                        className={`ds-trim-both min-h-11 flex w-full items-center justify-center gap-2 rounded-xl font-display text-lg font-bold tracking-wide transition-colors active:scale-[0.98] active:-translate-y-[1px] ${
                          isAdded
                            ? 'bg-surface-tint text-on-primary'
                            : 'bg-primary-container text-on-primary hover:bg-surface-tint'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check size={18} weight="regular" aria-hidden="true" />
                            <span>Agregada (Talle {selectedSize})</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag
                              size={18}
                              weight="regular"
                              aria-hidden="true"
                            />
                            <span>Comprar Talle {selectedSize}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                </motion.div>
              )}

              {activeState === 'loading' && (
                <motion.div
                  key="state-loading"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                  aria-busy="true"
                  aria-label="Cargando tarjeta de producto"
                  className="w-full max-w-[340px] overflow-hidden rounded-2xl border border-border-subtle bg-pitch-card"
                >
                  <div className="relative flex h-56 items-center justify-center bg-surface-container-low p-6">
                    <div className="absolute left-3 top-3 h-6 w-20 animate-pulse rounded-md bg-surface-container-high" />
                    <div className="absolute right-3 top-3 h-10 w-10 animate-pulse rounded-full bg-surface-container-high" />
                    <div className="h-36 w-32 animate-pulse rounded-xl bg-surface-container" />
                  </div>
                  <div className="space-y-4 p-4">
                    <div className="space-y-2">
                      <div className="h-3 w-28 animate-pulse rounded bg-surface-container-highest" />
                      <div className="h-5 w-full animate-pulse rounded bg-surface-container-high" />
                      <div className="h-5 w-3/4 animate-pulse rounded bg-surface-container-high" />
                    </div>
                    <div className="border-t border-border-subtle/50 pt-3">
                      <div className="h-6 w-32 animate-pulse rounded bg-surface-container-highest" />
                      <div className="mt-2 h-3 w-48 animate-pulse rounded bg-surface-container" />
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {SIZES.map((sz) => (
                        <div
                          key={sz}
                          className="h-10 animate-pulse rounded-lg bg-surface-container"
                        />
                      ))}
                    </div>
                    <div className="h-11 w-full animate-pulse rounded-xl bg-surface-container-high" />
                  </div>
                </motion.div>
              )}

              {activeState === 'empty' && (
                <motion.div
                  key="state-empty"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                  className="ds-liquid-glass flex w-full max-w-md flex-col items-center rounded-2xl bg-pitch-card px-8 py-10 text-center"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border-subtle bg-surface-container-low text-primary-container">
                    <MagnifyingGlass
                      size={28}
                      weight="regular"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-4 text-balance font-display text-2xl font-bold uppercase text-text-primary">
                    Sin camisetas para esta búsqueda
                  </h3>
                  <p className="mt-2 text-pretty text-sm leading-relaxed text-text-secondary">
                    No encontramos modelos en stock inmediato con esos filtros. Probá limpiar la búsqueda o consultanos por encargo en cualquier talle.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <MagneticAction
                      variant="primary"
                      onClick={() => setActiveState('default')}
                    >
                      <span>Ver destacadas</span>
                    </MagneticAction>
                    <MagneticAction
                      variant="glass"
                      href="https://wa.me/59899450202"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>Pedir por WhatsApp</span>
                    </MagneticAction>
                  </div>
                </motion.div>
              )}

              {activeState === 'error' && (
                <motion.form
                  key="state-error"
                  noValidate
                  onSubmit={handleFormSubmit}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                  className="ds-liquid-glass w-full max-w-md space-y-5 rounded-2xl bg-pitch-card p-6"
                >
                  <div className="ds-field-group flex flex-col gap-2">
                    <label
                      htmlFor="workbench-query"
                      className={`ds-field-label text-xs font-bold uppercase tracking-[0.1em] ${
                        showFieldError ? 'text-sale-badge' : 'text-on-surface'
                      }`}
                    >
                      Club, selección o jugador
                    </label>
                    <div className="relative">
                      <input
                        ref={inputRef}
                        id="workbench-query"
                        type="text"
                        required
                        minLength={2}
                        value={formInput}
                        onChange={(e) => {
                          setFormInput(e.target.value);
                          if (e.target.value.trim().length >= 2) {
                            announcePolite('');
                          }
                        }}
                        onBlur={handleFieldBlur}
                        placeholder="Ej: Uruguay 2026, Peñarol 1998..."
                        aria-invalid={showFieldError ? 'true' : 'false'}
                        aria-describedby={
                          showFieldError
                            ? 'workbench-error'
                            : 'workbench-helper'
                        }
                        className={`min-h-11 w-full rounded-xl bg-surface-container-low px-4 pr-10 text-sm text-text-primary placeholder:text-text-muted focus:outline-none ${
                          showFieldError
                            ? 'border-2 border-sale-badge'
                            : 'border border-border-subtle focus:border-primary-container'
                        }`}
                      />
                      {showFieldError && (
                        <WarningCircle
                          size={18}
                          weight="regular"
                          aria-hidden="true"
                          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sale-badge"
                        />
                      )}
                    </div>
                    {showFieldError ? (
                      <p
                        id="workbench-error"
                        className="text-xs font-semibold text-sale-badge"
                      >
                        Ingresá al menos 2 caracteres para buscar en el catálogo.
                      </p>
                    ) : (
                      <p
                        id="workbench-helper"
                        className="text-xs text-text-secondary"
                      >
                        Validación accesible con :user-invalid (solo reporta error tras blur o submit).
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      className="ds-trim-both min-h-11 flex-1 rounded-xl bg-primary-container px-4 font-display text-lg font-bold tracking-wide text-on-primary transition-colors hover:bg-surface-tint active:scale-[0.98]"
                    >
                      {submittedNotice ? 'Consulta validada' : 'Verificar stock'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFormInput('U');
                        setFormTouched(true);
                        inputRef.current?.focus();
                        announcePolite(
                          'Club, selección o jugador: Ingresá al menos 2 caracteres para buscar en el catálogo.'
                        );
                      }}
                      className="min-h-11 rounded-xl border border-border-subtle bg-surface-container px-3.5 text-xs font-bold text-text-secondary transition-colors hover:text-text-primary active:scale-[0.98]"
                    >
                      Simular error
                    </button>
                  </div>
                </motion.form>
              )}

              {activeState === 'glass' && (
                <motion.div
                  key="state-glass"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                  className="relative w-full max-w-md"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-primary-container/25 blur-3xl"
                  />
                  <div className="ds-liquid-glass relative space-y-4 rounded-2xl bg-pitch-card/80 p-6 backdrop-blur-md">
                    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-primary">
                      <Sparkle size={16} weight="regular" aria-hidden="true" />
                      <span>Liquid Glass · Edge Refraction</span>
                    </div>
                    <h3 className="text-balance font-display text-2xl font-bold uppercase text-text-primary">
                      Despacho verificado a los 19 departamentos
                    </h3>
                    <p className="text-pretty text-sm leading-relaxed text-text-secondary">
                      Superficie translúcida con borde físico interno de 1px y sombra teñida adaptada automáticamente al modo Dark y Light.
                    </p>
                    <div className="flex items-center justify-between border-t border-border-subtle/50 pt-4 font-mono text-xs text-on-surface tabular-nums">
                      <span>DAC · Mirtrans · Correo UY</span>
                      <span className="text-primary-container">24-48 hs</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right 5 cols: Architectural Spec & Modern Web Rules Breakdown */}
        <div className="space-y-6 lg:col-span-5">
          <div className="border-t border-border-subtle pt-5">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-primary">
              Modern Web Guidance · Dials 8 / 6 / 4
            </p>
            <h3 className="mt-2 text-balance font-display text-3xl font-bold uppercase text-text-primary">
              Ciclo completo de interacción
            </h3>
            <p className="mt-2 text-pretty text-sm leading-relaxed text-text-secondary">
              Cada componente sincronizado con Figma cubre sus estados reales de carga, vacío, validación tras interacción, densidad reactiva y esquema Dark/Light nativo.
            </p>
          </div>

          <dl className="divide-y divide-border-subtle/50 border-y border-border-subtle/60 text-sm">
            <div className="py-4">
              <dt className="font-mono text-xs uppercase tracking-wider text-primary">
                Container Style Queries (--density)
              </dt>
              <dd className="mt-1 text-text-secondary">
                Cambiá entre Compacto, Base y Amplio arriba: el padding y el escenario reaccionan por `@container style(--density)` con fallback `:where([data-density])`.
              </dd>
            </div>
            <div className="py-4">
              <dt className="font-mono text-xs uppercase tracking-wider text-primary">
                Validación :user-invalid + Live Region
              </dt>
              <dd className="mt-1 text-text-secondary">
                Sin errores prematuros al cargar: `aria-invalid=&quot;false&quot;` inicial, `aria-describedby` dinámico y anuncio accesible al perder foco o enviar.
              </dd>
            </div>
            <div className="py-4">
              <dt className="font-mono text-xs uppercase tracking-wider text-primary">
                color-scheme + Liquid Glass Adaptativo
              </dt>
              <dd className="mt-1 text-text-secondary">
                Borde de refracción superior y scrollbar del navegador se adaptan automáticamente al alternar entre Floodlit Matchnight (Dark) y Daylight Matchday (Light).
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
