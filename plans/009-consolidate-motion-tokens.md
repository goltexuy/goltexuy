# 009 — Consolidate CSS easing and duration tokens with src/lib/motion.ts

- **Status**: DONE
- **Commit**: ef9130f
- **Severity**: MEDIUM
- **Category**: Cohesion & tokens
- **Estimated scope**: 2 files, small

## Problem

`src/app/globals.css` hardcodes two slightly different curves (`cubic-bezier(0.16, 1, 0.3, 1)` on `.btn-shop-glow`/`.btn-explore-glow` and `cubic-bezier(0.22, 1, 0.36, 1)` on `::view-transition`), plus raw `0.2s ease` in `.ds-card-surface`, without shared CSS custom properties matching `src/lib/motion.ts`:

```css
/* src/app/globals.css:264-273, 406-410, 519 — current */
box-shadow 0.22s cubic-bezier(0.16, 1, 0.3, 1);
...
animation: 180ms cubic-bezier(0.22, 1, 0.36, 1) both fade-out;
animation: 220ms cubic-bezier(0.22, 1, 0.36, 1) both fade-in;
...
transition: border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
```

## Target

Define canonical CSS tokens in `src/app/globals.css` (`:root`) matching `AUDIT.md` and `src/lib/motion.ts`, and consume them in `.btn-shop-glow`, `.btn-explore-glow`, `.ds-card-surface`, and `::view-transition-*`:

```css
/* target in :root */
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
--duration-fast: 180ms;
--duration-base: 240ms;
```

And align `src/lib/motion.ts` `MOTION_EASE` to `[0.23, 1, 0.32, 1]` so CSS and JS share the exact same ease-out curve.

## Repo conventions to follow

- `src/lib/motion.ts` is the single JS source of truth for motion tokens.
- `src/app/globals.css` `:root` holds all global CSS custom properties.

## Steps

1. In `src/lib/motion.ts:4`, update `MOTION_EASE = [0.23, 1, 0.32, 1] as const;`.
2. In `src/app/globals.css`:
   - Add `--ease-out`, `--ease-in-out`, `--ease-drawer`, `--duration-fast`, `--duration-base` to `:root`.
   - Replace hardcoded `cubic-bezier(...)` and `0.2s ease` / `0.22s` in `.btn-shop-glow`, `.btn-explore-glow`, `.ds-card-surface`, and `::view-transition-old/new(root)` with `var(--ease-out)` and `var(--duration-fast)` / `var(--duration-base)`.

## Boundaries

- Do NOT modify color tokens in `@theme`.
- Do NOT alter keyframe names.

## Verification

- **Mechanical**: `npx tsc --noEmit --incremental false` (0 new errors) and `npx eslint src/lib/motion.ts` (exit code 0).
- **Feel check**: Hover `.btn-shop-glow`, `.btn-explore-glow`, and `.ds-card-surface` cards, and navigate between `/` and `/catalogo` (View Transitions); confirm uniform, cohesive deceleration across CSS and JS.
- **Done when**: Zero hardcoded `cubic-bezier(0.16, 1, 0.3, 1)` or `0.22s` values remain in `globals.css`.
