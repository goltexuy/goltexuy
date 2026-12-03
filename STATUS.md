# STATUS.md — Reporte Matutino (`feature/mejora-visual-sitio`)

## 1. Resumen ejecutivo
Todas las fases de `PLAN.md` (Fases 0 a 5) se completaron con los 5 gates en verde (`pnpm typecheck`, `pnpm test`, `pnpm lint`, `pnpm build` y `pnpm test:e2e`).

---

## 2. Qué quedó terminado (y commits realizados)
- **Fase 0 — Línea base:** Validado estado inicial y confirmado que `src/app/nueva/` ya no existe; `HomeView.tsx` es la Home canónica componiendo `src/components/nueva/*`.
- **Fase 1 — Tokens (`efd22d8`):** Refinado `:focus-visible` con `--color-primary` en `src/app/globals.css` y agregadas utilidades `.ds-card-surface` y `.ds-anchor-offset`.
- **Fase 2 — Componentes compartidos:**
  - `9e82c91` (`Header.tsx`): cierre con tecla `Escape` en búsqueda y menú móvil + contraste AA en buscadores.
  - `b323f0d` (`CartDrawer.tsx`): soporte `useReducedMotion()` en drawer/backdrop, estado vacío enmarcado con CTA `min-h-11` y bordes sutiles en ítems.
  - `dfd9d30` (`ProductCard.tsx`): áreas táctiles `min-w-10 min-h-10` en selectores de talle y zoom sutil en imagen con `motion-reduce:transform-none`.
- **Fase 3 — Refactor modular y UX de `/catalogo`:**
  - `99eb1af`: extraídos `src/components/catalog/catalog-constants.ts`, `CatalogActiveChips.tsx` y `CatalogPagination.tsx` preservando `key={searchKey}` en `CatalogViewInner`.
  - `80e4bdb`: extraídos `CatalogToolbar.tsx` y `CatalogFilters.tsx` (sidebar en desktop + drawer móvil con botón `Filtros`, badge de activos y cierre con `Escape`).
  - `6196592`: pulido estado vacío, contraste WCAG AA en `CatalogView.tsx` y estabilizado `playwright.config.ts` (`webServer` sobre `pnpm start`) tras detectar un crash intermitente de `next dev` (`0xC0000409`) bajo carga E2E.
- **Fase 4 — Páginas del storefront:**
  - `a1c1c3d` (`NuevaCategoryBento.tsx`): corregido `scroll-mt-[116px] sm:scroll-mt-[152px]` y `motion-reduce:transform-none`.
  - `d353adb` (`ProductDetailView.tsx`): contraste WCAG AA en breadcrumb, precios tachados, envíos/reseñas y `min-h-10` en cálculo de envío.
  - `5e266bd` (`CheckoutView.tsx`): corregido enlace hardcodeado `https://wa.me/59899000000` para usar `WHATSAPP_PHONE` (`59892864559`), contraste WCAG AA en stepper/resumen y botón eliminar `min-w-10 min-h-10`.

---

## 3. Qué se ha roto o decisiones tomadas
- **Nada roto en la rama:** todos los gates pasaron tras la última edición (`pnpm typecheck`, `pnpm test` 7/7, `pnpm lint`, `pnpm build`, `pnpm test:e2e` 1/1).
- **Decisión técnica en `playwright.config.ts`:** Se cambió `webServer.command` de `pnpm dev` a `pnpm start` (sobre el build de producción recién generado) porque `next dev` (Turbopack) presentó un crash nativo intermitente en Windows (`-1073740791`) al compilar `/checkout` bajo demanda durante el test E2E. Con `pnpm start`, el flujo corre determinísticamente en ~14s.

---

## 4. Por dónde empezar hoy (algo pequeño para tomar con un café ☕)
1. Levantá `pnpm dev` y hacé un recorrido visual rápido en **360px (móvil)** y **desktop** por:
   - `/` (verificar `#categorias` con el nuevo `scroll-mt`)
   - `/catalogo` (probar el nuevo botón **Filtros** en móvil, chips activos y estado vacío)
   - `/producto/[slug]` → **Comprar** → `/checkout` (confirmar que el enlace *"Chateá por WhatsApp"* del lateral apunta a `+598 92 864 559`).
2. Si todo se ve como esperás, ya podés hacer `git merge feature/mejora-visual-sitio` en `main` (o abrir PR).
