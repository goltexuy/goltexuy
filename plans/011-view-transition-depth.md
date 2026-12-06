# 011 — Add subtle depth transform to root View Transitions

- **Status**: DONE
- **Commit**: ef9130f
- **Severity**: LOW
- **Category**: Physicality & origin
- **Estimated scope**: 1 file, small

## Problem

`::view-transition-old(root)` and `::view-transition-new(root)` use pure opacity fades (`fade-out` / `fade-in`) with no subtle transform, making page transitions feel flat:

```css
/* src/app/globals.css:405-430 — current */
@media (prefers-reduced-motion: no-preference) {
  ::view-transition-old(root) {
    animation: 180ms cubic-bezier(0.22, 1, 0.36, 1) both fade-out;
  }

  ::view-transition-new(root) {
    animation: 220ms cubic-bezier(0.22, 1, 0.36, 1) both fade-in;
  }
}

@keyframes fade-out {
  from { opacity: 1; }
  to { opacity: 0; }
}

@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
```

## Target

Add subtle compositor-only `translate3d(0, 4px, 0)` on enter and `scale(0.995)` on exit, while preserving pure opacity fade under `@media (prefers-reduced-motion: reduce)`:

```css
@keyframes fade-out {
  from { opacity: 1; transform: scale(1); }
  to { opacity: 0; transform: scale(0.995); }
}

@keyframes fade-in {
  from { opacity: 0; transform: translate3d(0, 6px, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}
```

## Repo conventions to follow

- `src/app/globals.css:396-400` already disables view transition animations under `@media (prefers-reduced-motion: reduce)` (or can use `0.15s` opacity fade).

## Steps

1. Update `@keyframes fade-out` and `@keyframes fade-in` in `src/app/globals.css:414-430` to include the subtle `scale(0.995)` / `translate3d(0, 6px, 0)` depth transforms.

## Boundaries

- Do NOT exceed `6px` translation or `180ms`/`220ms` duration.
- Do NOT apply `filter: blur()` to the entire `root` snapshot (expensive on full viewport).

## Verification

- **Mechanical**: Verify CSS syntax builds cleanly with `npx eslint .` (0 errors).
- **Feel check**: Navigate between `/` and `/catalogo` and `/producto/[slug]`; in DevTools Animations at 10% speed, confirm the new page rises subtly by `6px` as the old page recedes.
- **Done when**: `@keyframes fade-in` and `fade-out` include the subtle depth transforms.
