# 012 — Add subtle CSS stagger on initial card grid entrances

- **Status**: DONE
- **Commit**: ef9130f
- **Severity**: LOW
- **Category**: Cohesion & tokens
- **Estimated scope**: 3 files, medium

## Problem

Card grids in `NuevaFeaturedCatalog.tsx:190-194`, `CatalogView.tsx:591-617`, and `NuevaCategoryBento.tsx:84-124` appear all at once with zero stagger, missing subtle visual hierarchy on initial reveal.

## Target

Add a lightweight CSS-only `@keyframes ds-card-enter` (`opacity: 0; transform: translate3d(0, 8px, 0)` → `opacity: 1; transform: translate3d(0, 0, 0)`) over `240ms var(--ease-out) both` with capped `animation-delay: calc(min(var(--stagger-idx, 0), 7) * 35ms)` (35ms per item, max 245ms), disabled to pure opacity fade under `prefers-reduced-motion: reduce`, and **never blocking pointer interaction**.

## Repo conventions to follow

- Keep stagger decorative and CSS-driven (`globals.css`), avoiding Motion main-thread `y` shorthands on 8+ cards.

## Steps

1. In `src/app/globals.css`, add `@keyframes ds-card-enter` and `.ds-stagger-item` using `var(--ease-out)` and `var(--stagger-idx, 0)` (plus `@media (prefers-reduced-motion: reduce)` fallback to `opacity`-only fade).
2. Apply `ds-stagger-item` and `style={{ '--stagger-idx': idx } as React.CSSProperties}` to wrapper `<div>`s in `NuevaCategoryBento.tsx:85` and `NuevaFeaturedCatalog.tsx:191` (first render only, not on filter keystrokes).

## Boundaries

- Do NOT apply stagger to `CatalogView.tsx` filter/pagination updates (high-frequency filter changes should remain instant).
- Do NOT block `pointer-events` during stagger.

## Verification

- **Mechanical**: `npx tsc --noEmit --incremental false` (0 new errors) and `npx eslint` on edited files (exit code 0).
- **Feel check**: Reload `/` and observe `NuevaCategoryBento` and `NuevaFeaturedCatalog` at 10% speed; confirm cards cascade smoothly (`35ms` apart) without delaying clicks.
- **Done when**: `.ds-stagger-item` is in `globals.css` and applied to `NuevaCategoryBento` and `NuevaFeaturedCatalog`.
