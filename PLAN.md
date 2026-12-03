# PLAN.md — Mejora visual y modularización del storefront Goltex.uy

Rama de trabajo: `feature/mejora-visual-sitio`  
Contexto base: [AGENTS.md](./AGENTS.md) y [PROJECT-CONTEXT.md](./PROJECT-CONTEXT.md)

---

## Reglas de ejecución y gates obligatorios

Después de **cada paso**, ejecutar **en secuencia** (nunca en paralelo, para evitar `os error 1450` / OOM en Windows):
1. `pnpm typecheck` (`tsc --noEmit --incremental false`)
2. `pnpm test` (Vitest unitario)
3. `pnpm exec eslint <archivos modificados>` (y `pnpm lint` al cerrar cada fase)
4. `pnpm build`
5. `pnpm test:e2e` (Playwright E2E al cerrar cada fase o tras tocar `/catalogo`, `CartDrawer` o `/checkout`)

- Si todos pasan → hacer `git commit` atómico con mensaje claro en `feature/mejora-visual-sitio`.
- Si algo falla y no puede resolverse sin cambiar alcance o arquitectura → documentarlo arriba de todo en `STATUS.md`, revertir o aislar el intento, y continuar con el siguiente paso independiente (o detenerse si es bloqueante global).

### Restricciones no negociables
- **React 19:** prohibido `setState` síncrono dentro de `useEffect` (`react-hooks/set-state-in-effect`); preservar `key={searchKey}` en `CatalogViewInner` y `useSyncExternalStore` para `localStorage`.
- **Imágenes:** toda imagen de producto debe pasar por `JerseyImage` / `NuevaJerseyImage` usando `classifyImageSrc` (`src/lib/image-utils.ts`).
- **Negocio:** no alterar reglas ni datos de `src/lib/commerce.ts` (WhatsApp-first `+598 99 450 202`, sin cupones ni cuotas automáticas; Transferencia, Mercado Pago, Efectivo).
- **Accesibilidad:** contraste WCAG AA (evitar `text-text-muted` para texto legible sobre fondos oscuros; preferir `text-text-secondary`), áreas táctiles `>= 40x40px`, `prefers-reduced-motion`, cierre con `Escape` en drawers/modales y `scroll-mt-[116px] sm:scroll-mt-[152px]` en secciones ancladas.

---

## Fase 0 — Línea base
- [x] **Paso 0.1:** Validar línea base (`pnpm typecheck`, `pnpm test`, `pnpm lint`, `pnpm build`, `pnpm test:e2e`) y relevar acoplamiento entre `HomeView`, `NuevaHomeView` y `src/components/nueva/` sin modificar código funcional.

## Fase 1 — Tokens y base visual (`src/app/globals.css`)
- [x] **Paso 1.1:** Auditar y refinar tokens `celeste-night` en `src/app/globals.css` (superficies, bordes sutiles, foco visible, contraste AA y utilidades compartidas) preservando los nombres de tokens actuales.

## Fase 2 — Componentes compartidos
- [x] **Paso 2.1:** `src/components/Header.tsx` y `src/components/Footer.tsx` — mejorar jerarquía visual, espaciado, contraste AA y áreas táctiles móviles (`>= 40x40px`) preservando `useSyncExternalStore` y navegación actual.
- [x] **Paso 2.2:** `src/components/CartDrawer.tsx` — pulir jerarquía de ítems, resumen, estado vacío y cierre accesible (`Escape`, foco) respetando `prefers-reduced-motion`.
- [x] **Paso 2.3:** `src/components/ProductCard.tsx` — refinar variantes `home | catalog` y `grid | list` (jerarquía tipográfica, badges, precio y hover/microinteracciones) manteniendo intactos `HomeView` y `JerseyImage`.

## Fase 3 — Refactor modular y UX de `/catalogo`
- [x] **Paso 3.1:** Extraer subcomponentes puros bajo `src/components/catalog/` (`CatalogActiveChips.tsx`, `CatalogPagination.tsx`) con paridad 1:1 y preservando `key={searchKey}` en `CatalogViewInner`.
- [x] **Paso 3.2:** Extraer `CatalogToolbar.tsx` (búsqueda, orden, toggle `grid | list`) y `CatalogFilters.tsx` (sidebar desktop + drawer móvil con áreas táctiles `>= 40x40px` y cierre con `Escape`).
- [x] **Paso 3.3:** Pulir jerarquía móvil, estado vacío con reset claro de filtros y microinteracciones (`motion` + `prefers-reduced-motion`) en `src/components/CatalogView.tsx`.

## Fase 4 — Páginas del storefront
- [x] **Paso 4.1:** `src/components/HomeView.tsx` y `src/components/nueva/*` — alinear consistencia visual con los tokens y `ProductCard` actualizados sin romper `src/app/nueva/page.tsx`.
- [x] **Paso 4.2:** `src/app/producto/[slug]/` — pulir galería (`JerseyImage`), selector de talles/versiones y visibilidad del flujo WhatsApp-first.
- [x] **Paso 4.3:** `src/components/CheckoutView.tsx` y `src/components/ContactView.tsx` — pulir jerarquía de pasos, mensajes de confirmación, contraste AA y áreas táctiles manteniendo `src/lib/commerce.ts`.

## Fase 5 — Verificación final y entrega
- [x] **Paso 5.1:** Ejecutar `pnpm typecheck`, `pnpm test`, `pnpm lint`, `pnpm build` y `pnpm test:e2e` completos. Documentar en `STATUS.md` qué se completó, commits realizados, cualquier pendiente/bloqueo y una checklist manual por ruta (`/`, `/catalogo`, `/producto/[slug]`, `/checkout`, `/contacto`).
