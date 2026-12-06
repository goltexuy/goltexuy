# 004 — Fix reduced-motion handling to preserve opacity feedback and cover CSS transforms

- **Status**: DONE
- **Commit**: ef9130f
- **Severity**: HIGH
- **Category**: Accessibility
- **Estimated scope**: 8 files, medium

## Problem

Two opposite reduced-motion defects exist:
1. CSS transform animations lack `motion-reduce:` rules:
   - `src/components/Header.tsx:217`: `className="... transition-transform duration-300 group-hover:scale-x-100"`
   - `src/components/CartDrawer.tsx:144`: `<ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />`
   - `src/components/CartDrawer.tsx:230`: `className="... group-hover:scale-105 transition-transform duration-300"`
   - `src/components/CartDrawer.tsx:478`: `<ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />`
   - `src/components/auth/AuthCard.tsx:31`: `className="... transition-transform group-hover:scale-105"`
2. Motion modals, drawers, and toasts nuke all animation to `{ duration: 0 }` when `shouldReduceMotion` is true, removing helpful opacity comprehension:
   - `src/components/CartDrawer.tsx:100, 109-110`
   - `src/components/StoreModals.tsx:55, 77, 85, 187, 195`
   - `src/components/checkout/CheckoutEditModal.tsx:57, 65`
   - `src/components/checkout/CheckoutSuccessView.tsx:35-37`
   - `src/components/sorteo/HomeSorteoModal.tsx:104, 114`

## Target

- CSS transforms: add `motion-reduce:transition-none motion-reduce:transform-none` (or keep `transition-opacity` where applicable) so no position/scale shift runs under `prefers-reduced-motion: reduce`.
- Motion overlays/toasts when `shouldReduceMotion` is true:
  - `initial={{ opacity: 0 }}`, `animate={{ opacity: 1 }}`, `exit={{ opacity: 0 }}` (no `x`, `y`, or `scale` offset)
  - `transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}` (gentle opacity fade, never `{ duration: 0 }`).

## Repo conventions to follow

- `src/app/globals.css:382-399` handles `@media (prefers-reduced-motion: reduce)` for CSS keyframes/marquee.
- `src/lib/motion.ts` exports `MOTION_EASE` (`[0.22, 1, 0.36, 1]`).

## Steps

1. Add `motion-reduce:transition-none motion-reduce:transform-none` to `Header.tsx:217`, `CartDrawer.tsx:144, 230, 478`, and `AuthCard.tsx:31`.
2. In `CartDrawer.tsx:96-112`, `StoreModals.tsx:49-87, 183-197`, `CheckoutEditModal.tsx:50-69`, `CheckoutSuccessView.tsx:31-37`, and `HomeSorteoModal.tsx:100-116`:
   - When `shouldReduceMotion` is true, set `initial={{ opacity: 0 }}`, `animate={{ opacity: 1 }}`, `exit={{ opacity: 0 }}` and `transition={{ duration: 0.15, ease: MOTION_EASE }}` instead of `{ duration: 0 }` or `{ opacity: 1 }`.

## Boundaries

- Do NOT remove `useReducedMotion()` or `<MotionConfig reducedMotion="user">`.
- Do NOT alter modal layout, ARIA roles, or Escape handlers.

## Verification

- **Mechanical**: `npx tsc --noEmit --incremental false` (0 new errors), `npx eslint src/components/Header.tsx src/components/CartDrawer.tsx src/components/StoreModals.tsx src/components/checkout/CheckoutEditModal.tsx src/components/checkout/CheckoutSuccessView.tsx src/components/sorteo/HomeSorteoModal.tsx src/components/auth/AuthCard.tsx` (exit code 0).
- **Feel check**: Enable `prefers-reduced-motion: reduce` in Chrome DevTools Rendering panel:
  - Open CartDrawer, StoreModals, CheckoutEditModal, HomeSorteoModal: confirm zero slide/scale motion, but a crisp `150ms` opacity fade.
  - Hover nav links, cart items, and AuthCard logo: confirm zero transform shift.
- **Done when**: Zero `{ duration: 0 }` reduced-motion snaps remain on modals/toasts and all cited CSS transforms have `motion-reduce:` guards.
