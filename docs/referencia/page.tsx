import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  FigmaLogo,
  Stack,
  Swatches,
  TextT,
} from '@phosphor-icons/react/dist/ssr';
import {
  DESIGN_SYSTEM_META,
  FIGMA_COMPONENTS,
  RADIUS_TOKENS,
  SPACING_TOKENS,
  TYPE_STYLES,
  getFigmaNodeUrl,
} from '@/data/design-system-manifest';
import {
  DesignSystemThemeShell,
  ThemeModeSwitch,
} from '@/components/design-system/DesignSystemThemeShell';
import {
  LiveSyncPulse,
  MagneticAction,
} from '@/components/design-system/MotionPrimitives';
import { TokenExplorer } from '@/components/design-system/TokenExplorer';
import { ComponentWorkbench } from '@/components/design-system/ComponentWorkbench';

export const metadata: Metadata = {
  title: 'Goltex.uy — Sistema de Diseño & Living Styleguide',
  description:
    'Tokens semánticos Dark & Light, escala tipográfica atlética, estados interactivos modernos y biblioteca de componentes sincronizada con Figma para Goltex.uy.',
};

export default function DesignSystemPage() {
  return (
    <DesignSystemThemeShell>
      {/* ================================================================
          01. ASYMMETRIC SPLIT-SCREEN HERO (min-h-[100dvh], strictly left-aligned)
      ================================================================ */}
      <section className="relative flex min-h-[100dvh] w-full items-center overflow-x-clip border-b border-border-subtle bg-pitch-deep py-16 lg:py-24">
        {/* Subtle non-neon ambient atmosphere */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -right-24 -top-24 h-[480px] w-[480px] rounded-full bg-primary-container/10 blur-[140px]" />
          <div className="absolute bottom-0 left-1/3 h-[320px] w-[320px] rounded-full bg-surface-container-high/35 blur-[110px]" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-14">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            {/* Left 7 cols — Editorial Architecture */}
            <div className="space-y-7 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/"
                  className="inline-flex min-h-9 items-center gap-2 rounded-full border border-border-subtle bg-surface-container-low px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-text-secondary transition-colors hover:border-primary-container hover:text-text-primary"
                >
                  <ArrowLeft size={14} weight="regular" aria-hidden="true" />
                  <span className="ds-trim-both">Volver a la tienda</span>
                </Link>
                <LiveSyncPulse label="Sincronizado con Figma · v1.2" />
                <ThemeModeSwitch />
              </div>

              <div className="space-y-3">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
                  {DESIGN_SYSTEM_META.themeName} · Run {DESIGN_SYSTEM_META.runId}
                </p>
                <h1 className="ds-trim-start text-balance font-space text-4xl font-bold uppercase leading-[0.95] tracking-tighter text-text-primary sm:text-5xl lg:text-6xl">
                  Sistema de Diseño{' '}
                  <span className="text-primary-container">Goltex.uy</span>
                </h1>
                <p className="max-w-[60ch] text-pretty text-base leading-relaxed text-text-secondary">
                  Fuente única de verdad compartida entre Tailwind CSS v4, Next.js App Router y la biblioteca oficial de Figma. Soporta modo nocturno Floodlit Matchnight y modo claro Daylight Matchday con estándares modernos de la plataforma web.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <MagneticAction
                  variant="primary"
                  href={DESIGN_SYSTEM_META.figmaFileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FigmaLogo size={18} weight="regular" aria-hidden="true" />
                  <span>Abrir librería en Figma</span>
                  <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
                </MagneticAction>
                <MagneticAction variant="glass" href="#workbench">
                  <span>Probar estados en vivo</span>
                </MagneticAction>
              </div>

              {/* Clean Border-Top Metrics Ledger */}
              <dl className="grid grid-cols-2 gap-6 border-t border-border-subtle/70 pt-6 sm:grid-cols-4">
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-text-secondary">
                    Variables Figma
                  </dt>
                  <dd className="mt-1 font-display text-4xl font-extrabold text-primary-container tabular-nums">
                    {DESIGN_SYSTEM_META.totals.variables}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-text-secondary">
                    Estilos de Texto
                  </dt>
                  <dd className="mt-1 font-display text-4xl font-extrabold text-text-primary tabular-nums">
                    {DESIGN_SYSTEM_META.totals.textStyles}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-text-secondary">
                    Efectos y Vidrio
                  </dt>
                  <dd className="mt-1 font-display text-4xl font-extrabold text-text-primary tabular-nums">
                    {DESIGN_SYSTEM_META.totals.effectStyles}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-text-secondary">
                    Componentes
                  </dt>
                  <dd className="mt-1 font-display text-4xl font-extrabold text-text-primary tabular-nums">
                    {DESIGN_SYSTEM_META.totals.componentEntries}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right 5 cols — Asymmetric Liquid Glass Architecture Manifest Card */}
            <div className="lg:col-span-5">
              <div className="ds-liquid-glass overflow-hidden rounded-2xl bg-pitch-card/85 backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-border-subtle/60 px-6 py-4">
                  <span className="font-mono text-xs uppercase tracking-[0.14em] text-primary">
                    Figma Architecture Spec
                  </span>
                  <span className="font-mono text-xs text-text-secondary">
                    {DESIGN_SYSTEM_META.figmaFileKey}
                  </span>
                </div>

                <div className="divide-y divide-border-subtle/50 px-6">
                  <div className="flex items-center justify-between gap-4 py-4">
                    <div className="flex items-center gap-3">
                      <Swatches
                        size={20}
                        weight="regular"
                        aria-hidden="true"
                        className="text-primary-container"
                      />
                      <div>
                        <p className="text-sm font-bold text-text-primary">
                          3 Colecciones · Dark &amp; Light
                        </p>
                        <p className="text-xs text-text-secondary">
                          Primitives (34) · Color Semantic (40) · Spacing &amp; Radius (23)
                        </p>
                      </div>
                    </div>
                    <a
                      href={getFigmaNodeUrl('5:2')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-xs text-primary hover:text-text-primary"
                    >
                      Foundations
                    </a>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-4">
                    <div className="flex items-center gap-3">
                      <TextT
                        size={20}
                        weight="regular"
                        aria-hidden="true"
                        className="text-primary-container"
                      />
                      <div>
                        <p className="text-sm font-bold text-text-primary">
                          Sistema Tipográfico Atlético
                        </p>
                        <p className="text-xs text-text-secondary">
                          Barlow Condensed · Space Grotesk · Plus Jakarta · JetBrains Mono
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs text-text-muted">
                      14 estilos
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-4">
                    <div className="flex items-center gap-3">
                      <Stack
                        size={20}
                        weight="regular"
                        aria-hidden="true"
                        className="text-primary-container"
                      />
                      <div>
                        <p className="text-sm font-bold text-text-primary">
                          4 Secciones de Componentes
                        </p>
                        <p className="text-xs text-text-secondary">
                          Atoms, Badges/Inputs, Storefront Organisms y Estados Interactivos
                        </p>
                      </div>
                    </div>
                    <a
                      href={getFigmaNodeUrl('7:2')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-xs text-primary hover:text-text-primary"
                    >
                      Components
                    </a>
                  </div>
                </div>

                {/* Reactive Palette Bar driven by semantic tokens */}
                <div className="grid grid-cols-6 border-t border-border-subtle/60">
                  <div className="h-3 w-full bg-surface-container-lowest" />
                  <div className="h-3 w-full bg-pitch-deep" />
                  <div className="h-3 w-full bg-pitch-card" />
                  <div className="h-3 w-full bg-primary-container" />
                  <div className="h-3 w-full bg-primary" />
                  <div className="h-3 w-full bg-gold-edition" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          02. INTERACTIVE TOKEN EXPLORER (Highlight API + Dual Mode)
      ================================================================ */}
      <section
        id="tokens"
        className="w-full border-b border-border-subtle bg-background py-16 lg:py-24"
      >
        <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-14">
          <div className="mb-10 max-w-2xl space-y-2">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary-container">
              01 / Color &amp; Semantic Tokens
            </p>
            <h2 className="ds-trim-start text-balance font-display text-4xl font-extrabold uppercase leading-none tracking-tight text-text-primary sm:text-5xl">
              Explorador de Paleta Semántica
            </h2>
            <p className="text-pretty text-sm leading-relaxed text-text-secondary">
              Un único acento La Celeste calibrado para Dark y Light sobre superficies neutrales marinas. Alterná el modo en la portada para ver cómo cada variable semántica se resuelve en vivo.
            </p>
          </div>

          <TokenExplorer />
        </div>
      </section>

      {/* ================================================================
          03. INTERACTIVE COMPONENT & STATE WORKBENCH
      ================================================================ */}
      <section
        id="workbench"
        className="w-full border-b border-border-subtle bg-pitch-deep py-16 lg:py-24"
      >
        <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-14">
          <div className="mb-10 max-w-2xl space-y-2">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary-container">
              02 / Interactive Workbench
            </p>
            <h2 className="ds-trim-start text-balance font-display text-4xl font-extrabold uppercase leading-none tracking-tight text-text-primary sm:text-5xl">
              Estados Reales y Física de Interacción
            </h2>
            <p className="text-pretty text-sm leading-relaxed text-text-secondary">
              Probá densidad reactiva (`@container style`), Skeleton Loader sin spinners, Empty State guiado, validación `:user-invalid` tras interacción y paneles Liquid Glass sincronizados con Figma.
            </p>
          </div>

          <ComponentWorkbench />
        </div>
      </section>

      {/* ================================================================
          04. TYPOGRAPHY SCALE (Below-the-fold deferred via content-visibility)
      ================================================================ */}
      <section className="ds-deferred-section w-full border-b border-border-subtle bg-background py-16 lg:py-24">
        <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-14">
          <div className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="space-y-2 lg:col-span-7">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary-container">
                03 / Typography System
              </p>
              <h2 className="ds-trim-start text-balance font-display text-4xl font-extrabold uppercase leading-none tracking-tight text-text-primary sm:text-5xl">
                Escala Tipográfica de Estadio
              </h2>
            </div>
            <p className="text-pretty text-sm leading-relaxed text-text-secondary lg:col-span-5">
              Combina titulares condensados de dorsal (`Barlow Condensed`, `Bebas Neue`) y geométricos (`Space Grotesk`) con recorte óptico `text-box`, lectura fluida (`Plus Jakarta Sans`) y datos tabulares (`JetBrains Mono`).
            </p>
          </div>

          <div className="divide-y divide-border-subtle/60 border-y border-border-subtle/70">
            {TYPE_STYLES.map((style) => (
              <div
                key={style.name}
                className="grid grid-cols-1 gap-4 py-6 lg:grid-cols-12 lg:items-center"
              >
                <div className="space-y-1 lg:col-span-4">
                  <p className="font-mono text-xs font-medium uppercase tracking-wider text-primary-container">
                    {style.name}
                  </p>
                  <p className="font-mono text-xs text-text-secondary tabular-nums">
                    {style.family} · {style.weight} · {style.size} / LH{' '}
                    {style.lineHeight}
                  </p>
                </div>
                <div className="lg:col-span-8">
                  <p className={style.className}>{style.sample}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          05. SPACING, RADIUS & FIGMA COMPONENT LEDGER (Below-the-fold deferred)
      ================================================================ */}
      <section className="ds-deferred-section w-full bg-pitch-deep py-16 lg:py-24">
        <div className="mx-auto w-full max-w-[1400px] space-y-20 px-4 sm:px-6 lg:px-14">
          {/* Spacing & Radius */}
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="space-y-1.5">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary-container">
                  04 / Spatial Rhythm
                </p>
                <h2 className="ds-trim-start text-balance font-display text-3xl font-extrabold uppercase text-text-primary sm:text-4xl">
                  Escala de Espaciado (Base 4px)
                </h2>
              </div>

              <div className="divide-y divide-border-subtle/40 border-y border-border-subtle/60">
                {SPACING_TOKENS.map((sp) => (
                  <div
                    key={sp.name}
                    className="grid grid-cols-12 items-center gap-3 py-3 text-xs"
                  >
                    <span className="col-span-4 font-mono text-on-surface sm:col-span-3">
                      {sp.name}
                    </span>
                    <div className="col-span-5 flex items-center gap-3 sm:col-span-4">
                      <span
                        className="h-3 rounded-sm bg-primary-container"
                        style={{ width: `${Math.min(sp.px * 2.5, 140)}px` }}
                        aria-hidden="true"
                      />
                      <span className="font-mono text-primary tabular-nums">
                        {sp.px}px
                      </span>
                    </div>
                    <span className="col-span-3 truncate text-text-secondary sm:col-span-5">
                      {sp.usage}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <div className="space-y-1.5">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary-container">
                  05 / Geometry
                </p>
                <h2 className="ds-trim-start text-balance font-display text-3xl font-extrabold uppercase text-text-primary sm:text-4xl">
                  Radios de Contenedor
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {RADIUS_TOKENS.map((rad) => (
                  <div
                    key={rad.name}
                    className="flex items-center gap-3.5 border-t border-border-subtle/60 pt-4"
                  >
                    <span
                      className="h-12 w-12 shrink-0 border border-primary-container/70 bg-surface-container-high"
                      style={{ borderRadius: rad.px }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-medium text-text-primary">
                        {rad.name.replace('radius/', '')} · {rad.px}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-text-secondary">
                        {rad.usage}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Figma-to-Code Component Sync Ledger */}
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1.5">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary-container">
                  06 / Figma Sync Ledger
                </p>
                <h2 className="ds-trim-start text-balance font-display text-3xl font-extrabold uppercase text-text-primary sm:text-4xl">
                  Inventario de Componentes Vinculados
                </h2>
              </div>
              <a
                href={DESIGN_SYSTEM_META.figmaFileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-primary hover:text-text-primary"
              >
                <span>Ver archivo completo en Figma</span>
                <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
              </a>
            </div>

            <div className="overflow-x-auto border-y border-border-subtle/70">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border-subtle/60 font-mono text-[11px] uppercase tracking-wider text-text-muted">
                    <th className="py-3 pr-4">Componente</th>
                    <th className="px-4 py-3">Sección</th>
                    <th className="px-4 py-3">Variantes</th>
                    <th className="px-4 py-3">Origen en Código</th>
                    <th className="py-3 pl-4 text-right">Nodo Figma</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle/40">
                  {FIGMA_COMPONENTS.map((comp) => (
                    <tr
                      key={comp.nodeId}
                      className="transition-colors hover:bg-pitch-card/60"
                    >
                      <td className="py-3.5 pr-4 font-semibold text-text-primary">
                        {comp.name}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-text-secondary">
                        {comp.section}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-primary tabular-nums">
                        {comp.variants} ({comp.kind})
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-text-secondary">
                        {comp.codeSource}
                      </td>
                      <td className="py-3.5 pl-4 text-right">
                        <a
                          href={getFigmaNodeUrl(comp.nodeId)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-xs text-primary hover:text-text-primary"
                        >
                          <span>{comp.nodeId}</span>
                          <ArrowUpRight
                            size={13}
                            weight="regular"
                            aria-hidden="true"
                          />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </DesignSystemThemeShell>
  );
}
