# PLAN.md — Mejora Mobile-First con Hallmark (`feature/mejora-visual-sitio`)

Rama de trabajo: `feature/mejora-visual-sitio`  
Dirección de diseño: **Hallmark (`celeste-night` / `atmospheric` / `restyle` mobile-first)** — preservando contenido, rutas, wiring, `src/lib/commerce.ts` y `JerseyImage`.

---

## Reglas de ejecución y gates obligatorios

Después de **cada paso**, ejecutar **en secuencia** (nunca en paralelo en Windows):
1. `pnpm typecheck` (`tsc --noEmit --incremental false`)
2. `pnpm test` (Vitest unitario)
3. `pnpm exec eslint <archivos modificados>` (y `pnpm lint` al cerrar cada fase)
4. `pnpm build`
5. `pnpm test:e2e` (Playwright E2E, incluyendo viewport mobile `360x800`)

### Principios Hallmark Mobile aplicables
- **Cero desborde horizontal:** `scrollWidth <= innerWidth` en `360x800` (`overflow-x: clip`, grids con `minmax(0, 1fr)`, títulos con `min-width: 0; overflow-wrap: break-word`).
- **Áreas táctiles y ergonomía:** botones/inputs/tabs con `min-h-10` / `min-h-11` (`>= 40–44px`), acciones primarias `w-full sm:w-auto` donde corresponda, `100dvh` en drawers móviles.
- **Accesibilidad y movimiento:** contraste WCAG AA (`text-text-secondary` en lugar de `text-text-muted`), `prefers-reduced-motion`, `:focus-visible`, `scroll-mt-[116px] sm:scroll-mt-[152px]`.
- **React 19:** prohibido `setState` síncrono en `useEffect`; preservar `useSyncExternalStore` y `key={searchKey}`.

---

## Fase M0 — Auditoría Mobile & Baseline E2E (`360x800`)
- [x] **Paso M0.1:** Crear `e2e/mobile-layout.spec.ts` para validar en viewport `360x800` que `/`, `/catalogo`, `/checkout` y `/contacto` no tengan overflow horizontal (`scrollWidth <= innerWidth`) y que sus CTAs principales sean visibles. Verificar todos los gates.

## Fase M1 — Shell Mobile (`Header`, `Footer`, `CartDrawer`)
- [x] **Paso M1.1:** `src/components/Header.tsx` — ajustar menú desplegable móvil con `max-h-[calc(100dvh-76px)] overflow-y-auto`, espaciado compacto en `360px` y enlaces `min-h-11`.
- [x] **Paso M1.2:** `src/components/CartDrawer.tsx` y `src/components/Footer.tsx` — usar `h-[100dvh]` y footer más compacto en `CartDrawer` para móvil, y verificar columnas/espaciado de `Footer` en `360px`.

## Fase M2 — Home Mobile (`src/components/nueva/*`)
- [x] **Paso M2.1:** `src/components/nueva/NuevaHeroStage.tsx` — optimizar jerarquía above-the-fold en `360px`–`640px`, botones `w-full sm:w-auto min-h-11` y prevención de overflow en títulos/recortes.
- [x] **Paso M2.2:** `NuevaCategoryBento.tsx`, `NuevaFeaturedCatalog.tsx`, `NuevaSizeGuide.tsx` y `NuevaWhatsAppOrderSection.tsx` — tabs scrolleables sin desborde, tabla de talles legible en `360px`, inputs/botones `min-h-11` y contraste AA.

## Fase M3 — Catálogo & Tarjetas en Mobile
- [ ] **Paso M3.1:** `src/components/CatalogView.tsx` y `src/components/catalog/CatalogToolbar.tsx` — compactar header de `/catalogo` en móvil, hacer fila única scrolleable (`overflow-x-auto no-scrollbar sm:flex-wrap`) para trending tags y pulir toolbar sticky en `360px`.
- [ ] **Paso M3.2:** `src/components/ProductCard.tsx` y `src/components/catalog/CatalogFilters.tsx` — optimizar vista `list` y `grid` en `360px` (sin botones ni textos apretados) y usar `h-[100dvh]` en el drawer de `CatalogFilters`.

## Fase M4 — Ficha de Producto, Checkout y Contacto en Mobile
- [ ] **Paso M4.1:** `src/components/ProductDetailView.tsx` — galería `aspect-square sm:aspect-[4/5]` en móvil, botones de talle/versión `min-h-11` y barra sticky inferior móvil (`lg:hidden`) con precio + CTA rápido sin tapar el footer.
- [ ] **Paso M4.2:** `src/components/CheckoutView.tsx` y `src/components/ContactView.tsx` — stepper limpio en `360px`, botones Anterior/Siguiente `w-full sm:w-auto min-h-11`, inputs y tarjetas cómodas en móvil.

## Fase M5 — Verificación Final Hallmark Mobile & Entrega
- [ ] **Paso M5.1:** Correr los 5 gates completos (`pnpm typecheck`, `pnpm test`, `pnpm lint`, `pnpm build`, `pnpm test:e2e`), actualizar `STATUS.md` con el reporte matutino completo y commitear.
