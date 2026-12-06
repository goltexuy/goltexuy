# 006 — Pass explicit MOTION_EASE and MOTION_DURATION to all Motion overlays

- **Status**: DONE
- **Commit**: ef9130f
- **Severity**: MEDIUM
- **Category**: Easing & duration
- **Estimated scope**: 4 files, small

## Problem

Several `motion/react` modals, backdrops, and toasts omit `ease` (falling back to Motion's default `easeInOut`, which starts slow) or hardcode raw duration numbers instead of using `src/lib/motion.ts` tokens:

```tsx
/* src/components/StoreModals.tsx:55, 77, 85, 187, 195 — current */
transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.18 }}
transition={shouldReduceMotion ? { duration: 0 } : undefined}
```

```tsx
/* src/components/checkout/CheckoutEditModal.tsx:57, 65 — current */
transition={shouldReduceMotion ? { duration: 0 } : undefined}
```

```tsx
/* src/components/sorteo/HomeSorteoModal.tsx:104, 114 — current */
transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.2 }}
transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.22 }}
```

```tsx
/* src/components/CartDrawer.tsx:100 — current */
transition={shouldReduceMotion ? { duration: 0 } : { duration: MOTION_DURATION.fast }}
```

## Target

Every non-spring Motion entrance/exit uses `ease: MOTION_EASE` (`[0.22, 1, 0.36, 1]`) and `MOTION_DURATION.fast` (`0.18`) for backdrops/toasts or `MOTION_DURATION.base` (`0.24`) for modal dialogs.

## Repo conventions to follow

- `src/components/checkout/CheckoutSuccessView.tsx:35-37` already uses `duration: MOTION_DURATION.base, ease: MOTION_EASE`.

## Steps

1. In `src/components/StoreModals.tsx`: import `MOTION_DURATION, MOTION_EASE` from `'@/lib/motion'`; set toast & backdrop transitions to `{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }` and modal panel transitions to `{ duration: MOTION_DURATION.base, ease: MOTION_EASE }`.
2. In `src/components/checkout/CheckoutEditModal.tsx`: import `MOTION_DURATION, MOTION_EASE` from `'@/lib/motion'`; set backdrop to `{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }` and form panel to `{ duration: MOTION_DURATION.base, ease: MOTION_EASE }`.
3. In `src/components/sorteo/HomeSorteoModal.tsx`: import `MOTION_DURATION, MOTION_EASE` from `'@/lib/motion'`; set backdrop to `{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }` and dialog panel to `{ duration: MOTION_DURATION.base, ease: MOTION_EASE }`.
4. In `src/components/CartDrawer.tsx:100`: add `ease: MOTION_EASE` to the backdrop transition `{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }`.

## Boundaries

- Do NOT change `MOTION_SPRING_DRAWER` on the `CartDrawer` panel itself.
- Do NOT alter modal markup or state logic.

## Verification

- **Mechanical**: `npx tsc --noEmit --incremental false` (0 new errors) and `npx eslint src/components/StoreModals.tsx src/components/checkout/CheckoutEditModal.tsx src/components/sorteo/HomeSorteoModal.tsx src/components/CartDrawer.tsx` (exit code 0).
- **Feel check**: Trigger toast, Favorites modal, Account modal, `CheckoutEditModal`, and `HomeSorteoModal` at 10% speed in DevTools Animations; confirm every entrance starts fast and decelerates cleanly (`[0.22, 1, 0.36, 1]`) with no slow `easeInOut` start.
- **Done when**: Zero `transition={... undefined}` or `ease`-less Motion transitions remain in these 4 files.
