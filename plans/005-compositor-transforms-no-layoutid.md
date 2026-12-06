# 005 — Eliminate main-thread Motion layoutId and transform shorthands

- **Status**: DONE
- **Commit**: ef9130f
- **Severity**: HIGH
- **Category**: Performance
- **Estimated scope**: 5 files, medium

## Problem

The project uses `motion` `12.43.0` (`package.json`), where `x`/`y`/`scale` shorthands are not hardware-accelerated on HTML elements, and `layoutId` always forces main-thread layout measurements:

```tsx
/* src/components/nueva/NuevaFeaturedCatalog.tsx:173-181 — current */
<motion.span
  layoutId="nueva-active-tab-pill"
  transition={
    shouldReduceMotion
      ? { duration: 0 }
      : { type: 'spring', stiffness: 420, damping: 32 }
  }
  className="absolute inset-0 rounded-xl bg-primary-container"
/>
```

And `motion` shorthands (`x`, `y`, `scale`) appear in:
- `src/components/CartDrawer.tsx:106-110` (`x: '100%'` → `x: 0`)
- `src/components/StoreModals.tsx:52-54` (`y: 20` / `y: 0` / `y: 12`), `82-84` & `192-194` (`scale: 0.96` / `scale: 1`)
- `src/components/checkout/CheckoutEditModal.tsx:62-64` (`scale: 0.96` / `scale: 1`)
- `src/components/checkout/CheckoutSuccessView.tsx:31-33` (`y: 16` / `y: 0`)
- `src/components/sorteo/HomeSorteoModal.tsx:111-113` (`scale: 0.96, y: 10` / `scale: 1, y: 0`)

## Target

1. Replace `layoutId="nueva-active-tab-pill"` in `NuevaFeaturedCatalog.tsx:173-181` with a GPU-composited opacity/background transition (`transition-colors duration-200 ease-out`) on the active tab button (no `layoutId` layout pass on click).
2. In `CartDrawer.tsx`, `StoreModals.tsx`, `CheckoutEditModal.tsx`, `CheckoutSuccessView.tsx`, and `HomeSorteoModal.tsx`, replace `x`/`y`/`scale` shorthands with full CSS `transform` strings in Motion's `initial`/`animate`/`exit` props (e.g. `transform: 'translate3d(100%, 0, 0)'` → `transform: 'translate3d(0, 0, 0)'`, `transform: 'scale(0.96)'` → `transform: 'scale(1)'`), which run on the compositor even on `motion` 12.x.

## Repo conventions to follow

- Keep `motion/react` imports and `MOTION_EASE` / `MOTION_DURATION` / `MOTION_SPRING_DRAWER` from `src/lib/motion.ts`.

## Steps

1. In `src/components/nueva/NuevaFeaturedCatalog.tsx:161-185`, remove `<motion.span layoutId="nueva-active-tab-pill" ... />` and apply `bg-primary-container text-pitch-deep` directly on the active `<button>` with `transition-colors duration-200 ease-out`.
2. In `CartDrawer.tsx:107-109`, replace `x: '100%'` / `x: 0` with `transform: 'translate3d(100%, 0, 0)'` / `transform: 'translate3d(0, 0, 0)'`.
3. In `StoreModals.tsx:52-54, 82-84, 192-194`, `CheckoutEditModal.tsx:62-64`, `CheckoutSuccessView.tsx:31-33`, and `HomeSorteoModal.tsx:111-113`, replace `y` and `scale` shorthands with `transform: 'translate3d(0, 12px, 0)'` / `'scale(0.96)'` → `'translate3d(0, 0, 0)'` / `'scale(1)'`.

## Boundaries

- Do NOT upgrade `motion` in `package.json` (no dependency changes).
- Do NOT remove `AnimatePresence` exit behavior.

## Verification

- **Mechanical**: `npx tsc --noEmit --incremental false` (0 new errors) and `npx eslint` on all 6 edited files (exit code 0).
- **Feel check**: Record a Chrome DevTools Performance trace while toggling tabs in `NuevaFeaturedCatalog`, opening `CartDrawer`, and opening `HomeSorteoModal`; confirm zero Layout/Recalculate Style spikes during the animation.
- **Done when**: `layoutId` and `x:`/`y:`/`scale:` Motion shorthands are removed from the cited components.
