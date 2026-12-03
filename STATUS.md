# STATUS.md — Reporte Matutino (`feature/mejora-visual-sitio`)

## 1. Resumen ejecutivo
Se completaron todas las fases del **Plan Mobile-First con Hallmark** (`M0` a `M5`), además de toda la modularización y testing previos, con los **5 gates en verde** tras la última edición de código (`pnpm typecheck`, `pnpm test` 7/7, `pnpm lint`, `pnpm build`, `pnpm test:e2e` 5/5).

---

## 2. Qué quedó terminado (Plan Hallmark Mobile)
- **Fase M0 — Auditoría Mobile `360x800` (`c0e1a15`):**
  - Creado `e2e/mobile-layout.spec.ts` para verificar que `/`, `/catalogo`, `/checkout` y `/contacto` tengan `scrollWidth <= innerWidth` en viewport `360x800`.
- **Fase M1 — Shell Mobile:**
  - `8d7cb21` (`Header.tsx`): menú móvil con `max-h-[calc(100dvh-76px)] overflow-y-auto`, links `min-h-11` y `text-base sm:text-[13px]` para evitar zoom automático en iOS Safari.
  - `b561a2b` (`CartDrawer.tsx`): `h-dvh` en lugar de `h-full`, padding móvil `px-4` y footer del drawer compactado en móvil.
- **Fase M2 — Home Mobile:**
  - `0239a0a` (`NuevaHeroStage.tsx`): `min-h-[340px]` en el stage móvil, botones `w-full sm:w-auto min-h-12`, título `text-4xl` con `break-words min-w-0` y `pr-0 sm:pr-44` en el badge del club.
  - `b1b44bb` (`NuevaFeaturedCatalog.tsx`, `NuevaWhatsAppOrderSection.tsx`, `playwright.config.ts`): `text-base sm:text-[14px]` en inputs de búsqueda/consulta para evitar zoom en iOS, y `workers: 1` en Playwright para evitar contención contra Next.js/PostgreSQL.
- **Fase M3 — Catálogo & Tarjetas en Mobile:**
  - `c11d04d` (`CatalogView.tsx`): header móvil compacto, `h1` `32px` con `break-words`, input `text-base sm:text-[14px]` y búsquedas top en fila única horizontal scrolleable (`overflow-x-auto no-scrollbar sm:flex-wrap`).
  - `9e830a7` (`ProductCard.tsx`, `CatalogFilters.tsx`): `aspect-square` en vista lista móvil para evitar tarjetas demasiado altas en `360px`, y `h-dvh` en el drawer móvil de filtros.
- **Fase M4 — Ficha de Producto, Checkout y Contacto en Mobile:**
  - `2f34876` (`ProductDetailView.tsx`): corregido desborde del botón `AGREGAR AL CARRITO` junto al selector de cantidad en `360px` (`flex-col sm:flex-row`), galería `aspect-square sm:aspect-[4/5]` y nueva **barra sticky inferior en móvil** (`lg:hidden`) con precio y botón `Comprar` (`pb-24 lg:pb-0`).
  - `CheckoutView.tsx` + `ContactView.tsx`: acciones `Volver al Carrito / Continuar al Pago` y `Atrás / Confirmar Pedido` apiladas full-width (`flex-col-reverse sm:flex-row`, `w-full sm:w-auto min-h-12`) en `360px` e inputs `text-base sm:text-[14px]` en `ContactView`.

---

## 3. Qué se ha roto o decisiones tomadas
- **Nada roto:** los 5 tests E2E (incluida la auditoría `360x800` en 4 rutas + flujo completo de compra), los 7 tests unitarios, `tsc`, `eslint` y `next build` pasan sin errores.
- **Decisiones tomadas:**
  - `playwright.config.ts` usa `pnpm start` con `workers: 1` para evitar crashes/timeouts de `next dev` y contención de DB en Windows.
  - En `ProductDetailView.tsx` se ocultó el bloque de stats secundarios del header de `/catalogo` en `< 640px` (`hidden sm:flex`) para priorizar buscador y productos en móvil.

---

## 4. Por dónde empezar hoy (algo pequeño para tomar con un café ☕)
1. Abrí `pnpm dev` y probá en tu teléfono o DevTools (`360x800`):
   - `/producto/uruguay-titular-2024` (o cualquier camiseta): verificá la nueva **barra sticky inferior** y el botón `AGREGAR AL CARRITO`.
   - `/catalogo`: probá las búsquedas top en fila horizontal y el botón **Filtros** en móvil.
2. Si te convence cómo se siente en mano, ya podés hacer `git merge feature/mejora-visual-sitio` en `main`.
