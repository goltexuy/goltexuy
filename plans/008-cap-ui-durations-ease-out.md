# 008 — Cap non-modal UI transitions to <= 250ms with ease-out

- **Status**: DONE
- **Commit**: ef9130f
- **Severity**: MEDIUM
- **Category**: Easing & duration
- **Estimated scope**: 4 files, small

## Problem

Non-modal UI transitions exceed the 300ms budget (`duration-500` / `duration-700`) or omit `ease-out`:

```tsx
/* src/components/ProductDetailView.tsx:315 — current */
className={`w-full h-full object-contain [filter:drop-shadow(var(--drop-shadow-hero-cutout))] transition-transform duration-500 ease-out motion-reduce:transition-none motion-reduce:transform-none ${isZoomed ? 'scale-150 cursor-zoom-out' : 'group-hover:scale-105'}`}
```

```tsx
/* src/components/nueva/NuevaHeroStage.tsx:290 — current */
className="max-h-[290px] sm:max-h-[340px] lg:max-h-[370px] w-auto object-contain [filter:drop-shadow(var(--drop-shadow-hero-cutout))] group-hover:scale-[1.03] transition-transform duration-500 ease-out motion-reduce:transition-none"
```

```tsx
/* src/components/CartDrawer.tsx:173 — current */
className="h-full w-full origin-left bg-primary-container rounded-full transition-transform duration-500 ease-out motion-reduce:transition-none"
```

```tsx
/* src/components/CheckoutView.tsx:536 — current */
className="h-full bg-gradient-to-r from-primary-container to-surface-tint rounded-full transition-colors duration-700"
```

## Target

Cap all four non-modal UI transitions to `250ms` (`duration-250`) with `ease-out` (and `motion-reduce:transition-none` where missing).

## Repo conventions to follow

- `AUDIT.md` Section 2: UI animations stay under 300ms; use `ease-out` for entering/transforming UI.

## Steps

1. `src/components/ProductDetailView.tsx:315`: change `duration-500` to `duration-250` and gate `group-hover:scale-105` with `hover-fine:group-hover:scale-[1.03]`.
2. `src/components/nueva/NuevaHeroStage.tsx:290`: change `duration-500` to `duration-250` and gate `group-hover:scale-[1.03]` with `hover-fine:group-hover:scale-[1.03]`.
3. `src/components/CartDrawer.tsx:173`: change `duration-500` to `duration-250`.
4. `src/components/CheckoutView.tsx:536`: change `duration-700` to `duration-250 ease-out`.

## Boundaries

- Do NOT modify modal/drawer entrance durations (modals/drawers are exempt up to 500ms).
- Do NOT alter `style={{ transform: ... }}` or `style={{ width: ... }}` logic in `CheckoutView.tsx:537` unless changing duration class.

## Verification

- **Mechanical**: `npx tsc --noEmit --incremental false` (0 new errors) and `npx eslint src/components/ProductDetailView.tsx src/components/nueva/NuevaHeroStage.tsx src/components/CartDrawer.tsx src/components/CheckoutView.tsx` (exit code 0).
- **Feel check**: Zoom product stage image, add/remove cart items to move the free-shipping bar, and confirm responses feel crisp (`<= 250ms`) with no sluggish tail.
- **Done when**: All four cited lines use `duration-250 ease-out`.
