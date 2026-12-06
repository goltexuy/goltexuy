# 002 — Gate hover transforms to fine pointers and trim high-frequency hover motion

- **Status**: DONE
- **Commit**: ef9130f
- **Severity**: HIGH
- **Category**: Purpose & frequency / Performance / Accessibility
- **Estimated scope**: 4 files, medium

## Problem

High-frequency hover targets animate on touch devices (firing sticky hover on tap), exceed the 300ms UI duration budget (`duration-500`), run `motion.article whileHover` on the main thread, or use decorative rotations (`rotate-45`, `rotate-90`) that clash with the crisp athletic storefront personality:

```tsx
/* src/components/ProductCard.tsx:371-374, 410 — current */
<motion.article
  whileHover={shouldReduceMotion ? undefined : { y: -4 }}
  transition={{ duration: MOTION_DURATION.base, ease: MOTION_EASE }}
  className="group flex flex-col bg-pitch-card border border-border-subtle/50 rounded-2xl overflow-hidden shadow-lg transition-colors duration-200 hover:border-primary-container/40 hover:bg-pitch-card-hover"
>
...
className="w-full h-full object-contain rounded-lg group-hover:scale-105 transition-transform duration-500 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
```

```tsx
/* src/components/nueva/NuevaCategoryBento.tsx:91, 99, 109 — current */
className={`group relative rounded-2xl overflow-hidden bg-pitch-card border border-border-subtle flex flex-col justify-between transition-[transform,background-color,border-color,color] duration-300 hover:-translate-y-1.5 hover:border-primary-container hover:bg-pitch-card-hover motion-reduce:transition-none motion-reduce:transform-none min-w-0 ${idx === 0 ? 'md:col-span-2' : ''}`}
...
className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 ease-out motion-reduce:transition-none motion-reduce:group-hover:scale-100"
...
<div className="w-9 h-9 rounded-full bg-background flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:rotate-45 group-hover:scale-110 motion-reduce:transform-none">
```

```tsx
/* src/components/CartDrawer.tsx:132 — current */
<X className="w-5 h-5 transition-transform group-hover:rotate-90" aria-hidden="true" />
```

## Target

1. Gate all `:hover` transform rules behind `@media (hover: hover) and (pointer: fine)` using a shared CSS utility or Tailwind `@custom-variant hover-fine (@media (hover: hover) and (pointer: fine));` in `src/app/globals.css`.
2. Replace `motion.article whileHover={{ y: -4 }}` in `ProductCard.tsx` with a plain `<article>` using CSS `hover-fine:hover:-translate-y-1 transition-[transform,background-color,border-color] duration-200 ease-out` (keeping color/border transitions on reduced motion).
3. Cap card image hover scale durations from `duration-500` to `duration-250` (`250ms` `ease-out`, `scale-[1.03]`).
4. Remove decorative `group-hover:rotate-45 group-hover:scale-110` on `NuevaCategoryBento.tsx:109` and `group-hover:rotate-90` on `CartDrawer.tsx:132`.

## Repo conventions to follow

- Shared CSS helpers live in `src/app/globals.css` (e.g. `.btn-shop-glow`, `.ds-card-surface`).
- Tailwind v4 `@custom-variant` can be declared at the top of `src/app/globals.css` right after `@import "tailwindcss";`.

## Steps

1. In `src/app/globals.css`, add `@custom-variant hover-fine (@media (hover: hover) and (pointer: fine));` after `@import "tailwindcss";`, and wrap `.btn-shop-glow:hover` and `.btn-explore-glow:hover` `transform: translateY(-1px)` inside `@media (hover: hover) and (pointer: fine)`.
2. In `src/components/ProductCard.tsx`:
   - Line 371-374: replace `<motion.article whileHover=... transition=...>` with `<article className="group flex flex-col bg-pitch-card border border-border-subtle/50 rounded-2xl overflow-hidden shadow-lg transition-[transform,background-color,border-color] duration-200 ease-out hover:border-primary-container/40 hover:bg-pitch-card-hover hover-fine:hover:-translate-y-1 motion-reduce:transform-none">`.
   - Line 246 & 410: use `hover-fine:group-hover:scale-[1.03] transition-transform duration-200 ease-out motion-reduce:transition-none motion-reduce:transform-none`.
3. In `src/components/nueva/NuevaCategoryBento.tsx`:
   - Line 91: replace `hover:-translate-y-1.5` with `hover-fine:hover:-translate-y-1`, `duration-300` with `duration-200 ease-out`, and keep color transitions under reduced motion (`motion-reduce:transform-none` instead of `motion-reduce:transition-none`).
   - Line 99: change `duration-500` to `duration-250` and `group-hover:scale-105` to `hover-fine:group-hover:scale-[1.03]`.
   - Line 109: remove `transition-transform duration-300 group-hover:rotate-45 group-hover:scale-110 motion-reduce:transform-none`.
4. In `src/components/CartDrawer.tsx:132`, remove `transition-transform group-hover:rotate-90` from `<X>`.

## Boundaries

- Do NOT modify `ProductCard` layout, props, or click handlers.
- Do NOT add new dependencies.
- If cited line numbers have drifted, STOP and report.

## Verification

- **Mechanical**: `npx tsc --noEmit --incremental false` (0 new errors), `npx eslint src/components/ProductCard.tsx src/components/nueva/NuevaCategoryBento.tsx src/components/CartDrawer.tsx` (exit code 0).
- **Feel check**:
  - Desktop mouse: hover over product cards and category bento cards; lift and subtle zoom settle within 200-250ms without overshoot.
  - DevTools mobile touch emulation (`pointer: coarse`): tap cards and close button; verify no sticky hover scale/lift triggers on tap.
- **Done when**: Zero `duration-500` or `rotate-45`/`rotate-90` hover classes remain on cards/close icons, and all `:hover` transforms are gated by `(hover: hover) and (pointer: fine)`.
