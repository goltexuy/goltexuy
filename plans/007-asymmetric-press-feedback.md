# 007 — Add asymmetric press feedback (.ds-press) to primary CTA buttons

- **Status**: DONE
- **Commit**: ef9130f
- **Severity**: MEDIUM
- **Category**: Physicality & origin / Interruptibility
- **Estimated scope**: 6 files, small

## Problem

`.btn-shop-glow` and `.btn-explore-glow` use symmetric `0.22s` timing on both press (`:active`) and release, and other primary action buttons across the store lack `:active` scale feedback entirely:

```css
/* src/app/globals.css:269-289 — current */
.btn-shop-glow {
  @media (prefers-reduced-motion: no-preference) {
    transition:
      transform 0.22s cubic-bezier(0.16, 1, 0.3, 1),
      box-shadow 0.22s cubic-bezier(0.16, 1, 0.3, 1),
      background-color 0.2s ease;
  }
}
.btn-shop-glow:active {
  @media (prefers-reduced-motion: no-preference) {
    transform: scale(0.98) translateY(-1px);
  }
}
```

```tsx
/* src/components/nueva/NuevaCustomizerStudio.tsx:121-126 — current */
<motion.button
  type="button"
  whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
```

## Target

1. Add a shared `.ds-press` utility in `src/app/globals.css` with asymmetric timing: fast release (`160ms var(--ease-out)`) and snappier press (`90ms var(--ease-out)` on `:active` with `transform: scale(0.97)`).
2. Update `.btn-shop-glow:active` and `.btn-explore-glow:active` to use `transform: scale(0.97)` and `transition-duration: 90ms` on `:active` (asymmetric vs `160ms` release).
3. Apply `ds-press` to primary action buttons in `CartDrawer.tsx` (`Finalizar compra ahora`), `ProductCard.tsx` (`Comprar`/`Agregar`), `ProductDetailView.tsx` (`AGREGAR AL CARRITO`, `COMPRAR Y COORDINAR POR WHATSAPP`), `NuevaHeroStage.tsx` (`Comprar`), and replace `motion.button whileTap` in `NuevaCustomizerStudio.tsx:121` with `<button className="... ds-press">`.

## Repo conventions to follow

- Button utility classes live in `src/app/globals.css` alongside `.btn-shop-glow` and `.btn-explore-glow`.

## Steps

1. In `src/app/globals.css`:
   - Define `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);` in `:root`.
   - Add `.ds-press` (`transition: transform 160ms var(--ease-out)` under `@media (prefers-reduced-motion: no-preference)`) and `.ds-press:active { transform: scale(0.97); transition-duration: 90ms; }`.
   - Update `.btn-shop-glow:active` and `.btn-explore-glow:active` to set `transform: scale(0.97); transition-duration: 90ms;`.
2. Add `ds-press` to primary CTA buttons in `CartDrawer.tsx:471`, `ProductCard.tsx:174,333,477`, `ProductDetailView.tsx:626,636`, and `NuevaHeroStage.tsx:371`.
3. In `NuevaCustomizerStudio.tsx:121`, replace `<motion.button whileTap=...>` with `<button className="... ds-press">`.

## Boundaries

- Do NOT add press scale to text links or navigation links.
- Do NOT alter button colors, padding, or disabled states.

## Verification

- **Mechanical**: `npx tsc --noEmit --incremental false` (0 new errors) and `npx eslint` on edited files (exit code 0).
- **Feel check**: Click and hold primary CTA buttons (`Agregar al carrito`, `Finalizar compra ahora`, `Quiero participar`); confirm the press snaps down in ~90ms to `0.97` and releases smoothly in `160ms`.
- **Done when**: `.ds-press` is defined in `globals.css` and applied to primary CTAs with asymmetric press/release timing.
