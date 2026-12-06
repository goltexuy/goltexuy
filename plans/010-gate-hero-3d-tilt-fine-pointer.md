# 010 — Gate NuevaHeroStage 3D mousemove tilt to fine-pointer desktop devices

- **Status**: DONE
- **Commit**: ef9130f
- **Severity**: MEDIUM
- **Category**: Accessibility / Performance
- **Estimated scope**: 1 file, small

## Problem

`NuevaHeroStage` attaches `mousemove` and `mouseleave` listeners for 3D perspective tilt without checking `(hover: hover) and (pointer: fine)`, so hybrid/touch devices can trigger unnecessary rAF tilt updates:

```tsx
/* src/components/nueva/NuevaHeroStage.tsx:58-60 — current */
if (!stage || !tiltCard || shouldReduceMotion) return;

const handleMouseMove = (e: MouseEvent) => {
```

## Target

Bail out of attaching `mousemove`/`mouseleave` listeners when `window.matchMedia('(hover: hover) and (pointer: fine)').matches` is `false`.

## Repo conventions to follow

- `src/components/nueva/NuevaHeroStage.tsx:58` already guards on `shouldReduceMotion`.

## Steps

1. In `src/components/nueva/NuevaHeroStage.tsx:58`, check `const canHover = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;` and return early if `!canHover`.

## Boundaries

- Do NOT change the 3D tilt angles (`-5` / `6`) or cleanup logic.

## Verification

- **Mechanical**: `npx tsc --noEmit --incremental false` (0 new errors) and `npx eslint src/components/nueva/NuevaHeroStage.tsx` (exit code 0).
- **Feel check**: Test in Chrome DevTools desktop mode (tilt works) and mobile device emulation (`pointer: coarse`, tilt listener does not attach and no transform style is written on tap).
- **Done when**: `NuevaHeroStage.tsx:58` gates `mousemove` tilt on `(hover: hover) and (pointer: fine)`.
