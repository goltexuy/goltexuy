# 003 — Add origin-anchored entrance to Header and UserAccountMenu dropdowns

- **Status**: DONE
- **Commit**: ef9130f
- **Severity**: HIGH
- **Category**: Physicality & origin
- **Estimated scope**: 2 files, small

## Problem

Both trigger-anchored dropdown menus mount/unmount instantaneously with no `transform-origin` and no scale/opacity entrance from their trigger button:

```tsx
/* src/components/Header.tsx:171-176 — current */
{sportMenuOpen && (
  <div
    role="menu"
    className="absolute left-0 top-full pt-2 z-50 min-w-[170px]"
  >
    <div className="rounded-xl border border-border-subtle bg-surface-container-low shadow-xl py-1.5 backdrop-blur-md">
```

```tsx
/* src/components/auth/UserAccountMenu.tsx:128-135 — current */
{open && (
  <div
    ref={menuRef}
    role="menu"
    aria-label="Opciones de cuenta"
    onKeyDown={handleMenuKeyDown}
    className="absolute right-0 mt-2 w-72 rounded-2xl bg-pitch-card border border-border-subtle shadow-2xl overflow-hidden z-50"
  >
```

## Target

Wrap both menus in `AnimatePresence` + `motion.div` anchored to their trigger corner (`origin-top-left` for `Header.tsx`, `origin-top-right` for `UserAccountMenu.tsx`):

- Enter: `initial={{ opacity: 0, scale: 0.96 }}` → `animate={{ opacity: 1, scale: 1 }}`
- Exit: `exit={{ opacity: 0, scale: 0.96 }}`
- Transition: `duration: 0.18`, `ease: [0.22, 1, 0.36, 1]` (`MOTION_DURATION.fast`, `MOTION_EASE`)
- Reduced motion (`useReducedMotion()`): keep `opacity: 0 → 1` over `0.15s`, drop `scale` (`scale: 1`).

## Repo conventions to follow

- `src/lib/motion.ts` exports `MOTION_EASE` (`[0.22, 1, 0.36, 1]`) and `MOTION_DURATION.fast` (`0.18`).
- `src/components/CartDrawer.tsx:96-112` uses `AnimatePresence` + `useReducedMotion()` from `motion/react`.

## Steps

1. In `src/components/Header.tsx`:
   - Import `AnimatePresence, motion, useReducedMotion` from `'motion/react'` and `MOTION_DURATION, MOTION_EASE` from `'@/lib/motion'`.
   - Wrap `{sportMenuOpen && (...)}` in `<AnimatePresence>` and replace the inner menu `<div className="rounded-xl ...">` with `<motion.div>` carrying `origin-top-left`, `initial`, `animate`, `exit`, and `transition` as specified in Target.
2. In `src/components/auth/UserAccountMenu.tsx`:
   - Import `AnimatePresence, motion, useReducedMotion` from `'motion/react'` and `MOTION_DURATION, MOTION_EASE` from `'@/lib/motion'`.
   - Wrap `{open && (...)}` in `<AnimatePresence>` and change the `<div ref={menuRef} role="menu" ...>` to `<motion.div ref={menuRef} role="menu" ...>` with `origin-top-right`, `initial`, `animate`, `exit`, and `transition` as specified in Target.

## Boundaries

- Do NOT alter keyboard navigation (`ArrowDown`/`ArrowUp`/`Escape`), ARIA attributes, or menu item markup.
- Do NOT add `scale(0)` anywhere; initial scale must be `0.96`.
- If lines 171-176 or 128-135 differ, STOP and report.

## Verification

- **Mechanical**: `npx tsc --noEmit --incremental false` (0 new errors), `npx eslint src/components/Header.tsx src/components/auth/UserAccountMenu.tsx` (exit code 0).
- **Feel check**:
  - Open "Deportes" in Header and the user menu in the top-right; in DevTools Animations at 10% speed, confirm the dropdown scales from `top-left` / `top-right` (not center) from `0.96` → `1.0`.
  - Spam-click the trigger and confirm no stuck state or jump occurs.
  - Toggle `prefers-reduced-motion: reduce` and confirm only a soft `0.15s` opacity fade plays.
- **Done when**: Both dropdowns animate from their respective trigger corners using `MOTION_EASE` and `MOTION_DURATION.fast`.
