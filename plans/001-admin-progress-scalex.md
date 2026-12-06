# 001 — Replace width animation on AdminDashboard progress bar with scaleX

- **Status**: DONE
- **Commit**: ef9130f
- **Severity**: HIGH
- **Category**: Performance
- **Estimated scope**: 1 file, small

## Problem

The admin order confirmation rate progress bar animates the `width` CSS layout property, triggering layout, paint, and composite on every frame:

```tsx
/* src/components/admin/AdminDashboard.tsx:314-319 — current */
<div className="w-full h-2.5 rounded-full bg-surface-container-lowest overflow-hidden">
  <div
    className="h-full rounded-full bg-gradient-to-r from-primary-container to-emerald-400 transition-[width,background-color] duration-500"
    style={{ width: `${orderStats.confirmedPct}%` }}
  />
</div>
```

## Target

Animate `transform: scaleX(...)` on a full-width bar with `transform-origin: left` using `ease-out` within the 300ms UI budget:

```tsx
/* target */
<div className="w-full h-2.5 rounded-full bg-surface-container-lowest overflow-hidden">
  <div
    className="h-full w-full origin-left rounded-full bg-gradient-to-r from-primary-container to-emerald-400 transition-transform duration-300 ease-out motion-reduce:transition-none"
    style={{
      transform: `scaleX(${Math.max(0, Math.min(100, orderStats.confirmedPct)) / 100})`,
    }}
  />
</div>
```

## Repo conventions to follow

- `src/components/CartDrawer.tsx:173` already animates its progress bar with `w-full origin-left` and `transition-transform ease-out` instead of `width`.
- `src/app/globals.css:556` uses `transform-origin: 0 50%` and `transform: scaleX(...)` for `.ds-scroll-progress`.

## Steps

1. Edit `src/components/admin/AdminDashboard.tsx:314-319`:
   - Change `transition-[width,background-color] duration-500` to `w-full origin-left transition-transform duration-300 ease-out motion-reduce:transition-none`.
   - Replace `style={{ width: `${orderStats.confirmedPct}%` }}` with `style={{ transform: `scaleX(${Math.max(0, Math.min(100, orderStats.confirmedPct)) / 100})` }}`.

## Boundaries

- Do NOT touch other KPI cards or layout markup in `src/components/admin/AdminDashboard.tsx`.
- Do NOT add new dependencies.
- If lines 314-319 differ from the excerpt above, STOP and report instead of improvising.

## Verification

- **Mechanical**: `npx tsc --noEmit --incremental false` (0 new errors) and `npx eslint src/components/admin/AdminDashboard.tsx` (exit code 0).
- **Feel check**: Open `/admin`, switch order status filters or confirm an order, and confirm:
  - The bar scales smoothly from the left edge without layout shifts.
  - In DevTools Performance / Layers panel, no Layout/Paint invalidation occurs on the bar during transition.
  - Toggle `prefers-reduced-motion: reduce` and confirm the bar snaps cleanly to the updated percentage.
- **Done when**: `style.width` is gone from `AdminDashboard.tsx:317` and replaced with `scaleX` + `origin-left`.
