# Goltex.uy — Auditoría Hallmark y Diseño de Restyle de la Tienda Pública

**Fecha:** 2026-12-02  
**Alcance:** Tienda pública (`/`, `/catalogo`, `/producto/[slug]`, `/checkout`, `/contacto`) + sistema visual compartido (`src/app/globals.css`, `src/app/layout.tsx`, `src/components/Header.tsx`, `src/components/Footer.tsx`, `src/components/MobileBottomNav.tsx`) + overlays y sub-vistas del flujo de compra (`src/components/CartDrawer.tsx`, `src/components/StoreModals.tsx`, `src/components/checkout/CheckoutEditModal.tsx`, `src/components/checkout/CheckoutSuccessView.tsx`).  
**Baseline:** `.hallmark/before.txt` y `.hallmark/before.json` (`195 FAIL`, `7 REFLEX`, `27 WARN` en 18 archivos y 5 rutas; `26 links`, `3 fields`, `115 handlers` registrados).

---

## 1. Intención y Por Qué

Goltex.uy ya tiene resuelta su arquitectura funcional, catálogo, carrito y flujo WhatsApp-first (`+598 92 864 559`). Sin embargo, la tienda pública arrastra inconsistencias visuales y peso innecesario que restan impacto y confianza frente a nuevos visitantes: exceso de fuentes tipográficas (6 familias en `layout.tsx`), halos y brillos neón repetidos, etiquetas en mayúsculas muy espaciadas, tarjetas anidadas (`card-in-card`), literales de color fuera de tokens y transiciones `transition-all`.

El objetivo de este **Restyle** es elevar el atractivo visual, la legibilidad y el rendimiento percibido de la tienda pública sin alterar rutas, contenido de negocio ni lógica de compra.

---

## 2. Objetivos, No-Objetivos y Anti-Objetivos

### Objetivos
- **Sistema de diseño unificado y limpio (`tokens`):** Consolidar todos los colores (modo oscuro, modo claro, estados de validación, highlights y sombras) dentro de `@theme` / `:root` en `src/app/globals.css`, eliminando literales `rgba(...)` / `#hex` dispersos en CSS y componentes (`Gate 48`: 73 en CSS + 18 en JSX/TSX).
- **Tipografía y jerarquía de marca (3 familias — Opción A aprobada):** Reducir las 6 Google Fonts actuales de `src/app/layout.tsx` a **`Barlow Condensed` (`--font-display`)**, **`Plus Jakarta Sans` (`--font-sans`)** y **`JetBrains Mono` (`--font-mono`, solo para precios/SKUs/métricas)**, eliminando `Space Grotesk`, `Bebas Neue` y `Permanent Marker`. Así se unifica la tienda pública con estética deportiva consistente sin alterar `/admin`, `/cuenta` ni auth. También se corrige `line-height` en `<h1>` (`leading-[0.94]` → `>= 1.02`) y se unifica el Hero sin `font-brush` rotado ni halos difuminados.
- **Limpieza de ruido visual y patrones generados:**
  - Eliminar tarjetas dentro de tarjetas en `ProductCard.tsx` (`Gate 4`).
  - Eliminar `transition-all` y `transition-[width]` (`Gate 10a`: 18 ocurrencias) reemplazándolos por transiciones explícitas (`transition-colors`, `transition-opacity`, `transition-transform`) para mejorar rendimiento de pintura/layout.
  - Eliminar eyebrows tracked-caps (`Gate 54`), etiquetas `<= 15px` en mayúsculas con `tracking-*` (`Gate 67`: 95 ocurrencias), puntos medios decorativos (`·`, `Gate 63`), guiones largos en copy (`—`, `Gate 19`) y brillos/orbs neón excesivos (`Gate 29`).
- **Mejor rendimiento visual (LCP y render):** Menos fuentes web descargadas, menos `blur-[140px]` / sombras multicapa costosas en GPU móvil, y transiciones compuestas (`transform` / `opacity` / `colors`).

### No-Objetivos
- No se modifican `/admin`, `/cuenta`, `/login`, `/registro`, `/recuperar-contrasena` ni `/restablecer-contrasena`.
- No se reescribe lógica de `StoreContext`, Prisma, Auth.js ni `src/lib/commerce.ts`.
- No se eliminan rutas ni se cambia el flujo de pedido por WhatsApp (`+598 92 864 559`).

### Anti-Objetivos
- Perder la identidad celeste/noche de Goltex.uy (`#081423` / `#38b6ff`) o romper el contraste WCAG AA.
- Romper enlaces, formularios, handlers (`26 links`, `3 fields`, `115 handlers` de `.hallmark/before.json`) o las reglas de React 19 / ESLint (`pnpm lint` debe seguir en 0 errores y 0 warnings).

---

## 3. Restricciones Técnicas y de Negocio

1. **Preservar el wiring (`--kept`):** Todos los `href`, campos, botones y handlers registrados en `.hallmark/before.json` deben mantenerse operativos.
2. **Fuente única de verdad:** `src/lib/commerce.ts` sigue gobernando pagos, logística, talles y WhatsApp (`+598 92 864 559`).
3. **Imágenes:** Toda imagen de producto sigue usando `JerseyImage` + `classifyImageSrc` (`src/lib/image-utils.ts`).
4. **Mobile (`360px–639px`):** Mantener áreas táctiles `>= 44×44px` (`min-h-11` / `w-11 h-11`) y el clearance inferior para `MobileBottomNav`.
5. **Verificación obligatoria:** `tsc --noEmit --incremental false`, `eslint .`, `next build` y `sloplint.mjs --kept` sin `FAIL` nuevos ni regresión funcional.

---

## 4. Enfoques Evaluados y Elección

1. **Camino 1 — Polish quirúrgico:** Corregir solo errores puntuales (`leading`, `transition-all`, algunos contrastes). *Descartado* porque deja intacto el exceso de 6 fuentes, los literales de color fuera de tokens y la inconsistencia visual entre Home, Catálogo y Producto.
2. **Camino 2 — Restyle del sistema visual (ELEGIDO):** Mantener intacta la estructura de páginas y flujos, pero rehacer el sistema visual completo (tokens en `globals.css`, consolidación tipográfica en `layout.tsx`, superficies/elevación sin orbs ni card-in-card, controles y tarjetas limpias) guiado por la auditoría Hallmark. *Equilibrio óptimo:* gran salto visual para clientes nuevos sin riesgo de romper rutas ni lógica.
3. **Camino 3 — Rediseño `full` desde cero:** Replantear toda la composición y orden de secciones. *Descartado* por mayor costo/tiempo y por descartar layout mobile y flujos recién validados.

---

## 5. Diagnóstico Resumido de Auditoría (`.hallmark/before.txt`)

| Gate | Severidad | Cantidad | Archivos principales afectados | Acción en Restyle |
| :--- | :--- | :--- | :--- | :--- |
| **48** (literales de color fuera de tokens) | Floor | 73 CSS + 18 JSX | `globals.css`, `CheckoutView.tsx`, `Header.tsx`, `NuevaHeroStage.tsx`, `ProductDetailView.tsx`, `ContactView.tsx` | Mover todos los colores, bordes y sombras a tokens semánticos en `@theme` / `:root` y `html[data-theme="light"]`. |
| **67** (labels/chips `<= 15px` en `uppercase` + `tracking-*`) | Floor | 95 | `CatalogView.tsx`, `ProductCard.tsx`, `ProductDetailView.tsx`, `CheckoutView.tsx`, `Header.tsx`, `Footer.tsx`, `nueva/*` | Pasar micro-etiquetas, chips y nav links a sentence case sin tracking exagerado (`0.04em` máx. solo donde corresponda al display). |
| **10a** (`transition-all` / `transition-[width]`) | Floor | 18 | `ProductDetailView.tsx`, `CheckoutView.tsx`, `CatalogView.tsx`, `NuevaCategoryBento.tsx` | Reemplazar por `transition-colors`, `transition-opacity` o `transition-transform`. |
| **54** (eyebrows sobre headings) | Floor | 5 | `CheckoutView.tsx`, `ProductCard.tsx`, `ProductDetailView.tsx`, `NuevaHeroStage.tsx` | Eliminar eyebrows decorativos o convertirlos en subtítulo/metadata normal sin tracked caps. |
| **4** (card anidada en card) | Floor | 2 | `ProductCard.tsx` | Dejar una sola capa de contención visual por tarjeta (imagen directa dentro del contenedor de tarjeta). |
| **63 / 19** (puntos medios `·` y guiones `—` en copy) | Floor | 2 | `NuevaHeroStage.tsx`, `Footer.tsx` | Separar con layout/espaciado o puntuación limpia (coma/dos puntos). |
| **37 / 55a / 29 / 11 / F24** (6 fuentes, `leading-[0.94]`, glow orbs, `hover:scale` múltiple, borde+sombra) | Reflex/Warn | ~34 | `layout.tsx`, `NuevaHeroStage.tsx`, `Header.tsx`, `ProductCard.tsx`, `globals.css` | Consolidar fuentes a 3 máx., `leading-[1.04]` en `<h1>`, quitar blur orbs/neón excesivo, definir un solo canal de elevación (borde sutil o sombra). |

*Nota sobre `NuevaCustomizerStudio.tsx`:* aparece con 2 hallazgos en `.hallmark/before.txt` aunque no se renderiza en `HomeView.tsx`; se limpiarán sus tokens también o se mantendrá consistente si permanece en el repo.

---

## 6. Arquitectura del Restyle (Qué se cambia y qué queda al implementador)

1. **Oleada 1 — Sistema Base (`src/app/globals.css`, `src/app/layout.tsx`):**
   - Consolidar tipografías en `layout.tsx` a 3 familias: `--font-display` (`Barlow Condensed`), `--font-sans` (`Plus Jakarta Sans`) y `--font-mono` (`JetBrains Mono` solo para precios/SKUs/datos). Quitar `Space Grotesk`, `Bebas Neue` y `Permanent Marker` de `layout.tsx` y mapear cualquier clase `.font-space` / `.font-condensed` / `.font-brush` en tienda a `--font-display`.
   - Llevar todos los colores de `html[data-theme="light"]`, `--ds-glass-*`, `::highlight(token-match)`, `.btn-shop-glow`, estados de validación y colores de marca externos (`#009EE3` de Mercado Pago, `#ff4d6d` error/favorito) a variables dentro del bloque de tokens.
   - Tintar `#ffffff` puro de `--color-text-primary` / superficie clara hacia el matiz celeste (`#f8fbff` / `#f4f8fc`) para evitar blancos absolutos planos (`Gate 7b`).
2. **Oleada 2 — Chrome, Navegación Mobile, Overlays y Tarjeta Core (`Header.tsx`, `Footer.tsx`, `MobileBottomNav.tsx`, `CartDrawer.tsx`, `StoreModals.tsx`, `ProductCard.tsx`):**
   - Limpiar sombras glow neón en `Header.tsx`, `MobileBottomNav.tsx`, `CartDrawer.tsx` y `StoreModals.tsx`; mantener 1 señal de hover clara y pasar links/etiquetas/contadores a tipografía limpia sin tracked-caps.
   - Quitar `—` en `Footer.tsx`.
   - En `ProductCard.tsx`: eliminar card anidada (`Gate 4`), limpiar eyebrows (`Gate 54`) y badges tracked-caps (`Gate 67`), dar mayor protagonismo a la foto de la camiseta y precio legible.
3. **Oleada 3 — Home (`HomeView.tsx` y `src/components/nueva/*`):**
   - `NuevaHeroStage.tsx`: quitar halos `blur-[140px]`/`blur-[90px]`, quitar eyebrow tracked-caps con `·`, unificar `<h1>` en `Barlow Condensed` con `leading-[1.04]` sin rotación brush, mantener vitrina interactiva 3D/imagen real como firma principal.
   - `NuevaTeamsTicker.tsx`, `NuevaCategoryBento.tsx`, `NuevaFeaturedCatalog.tsx`, `NuevaSizeGuide.tsx`, `NuevaWhatsAppOrderSection.tsx`, `NuevaSocialProof.tsx`: reemplazar `font-brush` / `font-space` por `font-display`, limpiar `transition-[width]`, `Gate 67`, `Gate 48` y equilibrar espaciado entre secciones.
4. **Oleada 4 — Flujo de Compra y Contacto (`CatalogView.tsx`, `ProductDetailView.tsx`, `CheckoutView.tsx`, `checkout/CheckoutEditModal.tsx`, `checkout/CheckoutSuccessView.tsx`, `ContactView.tsx`):**
   - Reemplazar todos los `transition-all` (`Gate 10a`), eyebrows (`Gate 54`), badges `Gate 67`, `font-mono` en labels no numéricos (`Gate 64`), literales `#hex` (`Gate 48`) y acortar labels/headings largos (`Gate 49`, `Gate 58`).

---

## 7. Verificación Final Planeada

- Ejecutar `node <skill>/scripts/sloplint.mjs ... --genre atmospheric --kept --url http://localhost:3000 ...` confirmando **0 FAIL Floor**, **0 regresiones `--kept`** y reducción completa de `REFLEX`/`WARN`.
- Ejecutar `tsc --noEmit --incremental false`, `eslint .` y `next build`.
