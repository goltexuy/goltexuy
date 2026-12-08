# Website — Goltex.uy

## Sitemap
- `/` — Home (Hero, Categorías, Catálogo destacado, Guía de talles, Consulta rápida WhatsApp, Reseñas, FAQ)
- `/catalogo` — Catálogo filtrable y buscable
- `/producto/[slug]` — Ficha de producto (PDP)
- `/checkout` — Carrito y handoff a WhatsApp
- `/sorteo` — Landing de sorteo oficial (`sorteo-goltex-2026`) y `/sorteo/bases`
- `/contacto` — Canal directo WhatsApp/correo, constructor de consulta y FAQ
- `/cuenta`, `/login`, `/registro`, `/recuperar-contrasena`, `/restablecer-contrasena` — Cuenta y pedidos
- `/condiciones`, `/privacidad` — Legales

## Page Briefs
### / (home)
- Purpose & primary conversion action (ONE action): Orientar al visitante hacia una camiseta de su interés y llevarlo a `/catalogo` o `/producto/[slug]` (sin modal bloqueante al entrar).
- Message (from POSITIONING.md): Pendiente de Fase 5 (`storybrand-messaging`).
- CTA (direct + transitional): Directo: `Ver catálogo` (`#destacados` / `/catalogo`); Transicional: `Consultar por WhatsApp` (`+598 92 864 559`).
- Copy blocks: Hero, Bento categorías, Catálogo destacado, Guía de talles, Cómo comprar por WhatsApp, Reseñas, FAQ.

### /catalogo
- Purpose & primary conversion action (ONE action): Filtrar por equipo/talle/colección y abrir `/producto/[slug]`.

### /producto/[slug]
- Purpose & primary conversion action (ONE action): Elegir versión, talle y personalización opcional y `Agregar al carrito` (secundario honesto: `Pedir foto/video real por WhatsApp`).

### /checkout
- Purpose & primary conversion action (ONE action): Confirmar pedido y abrir WhatsApp `+598 92 864 559` con el resumen completo.

### /sorteo
- Purpose & primary conversion action (ONE action): Completar el registro gratuito y obtener link de referidos.

## Conversion Elements
| Objection (Big 5) | Counter | Placement | Status |
|---|---|---|---|
| **Trust:** *"¿Son de Uruguay? ¿Son tailandesas? ¿Me pasás video?"* | Mostrar origen Uruguay, transparencia de calidad (tailandesa 1:1 / versión jugador/hincha) y botón directo para pedir video/foto real por WhatsApp antes de pagar; reemplazar `#TODO-google-reviews` con prueba social verificable. | Hero `/`, PDP arriba del pliegue, Checkout | pending (EXP-004) |
| **Price:** *"¿Precio? ¿Puedo señar hasta que cobre el sueldo/aguinaldo?"* | Mostrar precio en UYU + costo de personalización inline (`+$450` / `+$250`) y aclarar opción de seña/reserva y Mercado Pago. | PDP junto al precio y selector de versión, Checkout | pending (EXP-002, EXP-004) |
| **Fit:** *"¿Soy M o L? ¿Medidas en cm? ¿Talles niño/XXL? ¿Sin dorsal? ¿Si queda chica?"* | Unificar tabla de talles (`commerce.ts` vs `ProductDetailView.tsx`), sumar `XXL`/`Kids` en cm, mostrar guía inline en PDP y `/catalogo`, y aclarar política de cambio de talle y opción sin dorsal. | PDP selector de talle, `/catalogo` filtros, `/#guia-talles` | pending (EXP-004, EXP-005) |
| **Timing:** *"La quiero para mañana para regalo. ¿Cuánto sale y demora el envío?"* | Mostrar costo real (`DAC`, `Correo`, `Pick-Up`) y plazo real en el calculador de PDP y Checkout, diferenciando *Entrega inmediata* vs *Por encargo*. | PDP calculador de envío, Checkout Paso 1 | pending (EXP-004) |
| **Effort:** *"¿Transferencia del 100% y lo envías? ¿Aceptan Mercado Pago / Abitab / Prex?"* | Explicar explícitamente: *"Primero confirmamos stock y foto real por WhatsApp; recién después pagás (Transferencia, Mercado Pago, Prex/Abitab o Efectivo)"*. | PDP bajo CTAs, CartDrawer, Checkout | pending (EXP-001) |

## Audit Findings
| Issue | Severity (0-4) | Fix | Owner | Priority | Status |
|---|---|---|---|---|---|
| `HomeSorteoModal` bloquea `/` en la primera visita compitiendo con el Hero (`HomeSorteoModal.tsx:67-71`) | 4 | Reemplazar auto-apertura bloqueante por banner/trigger no intrusivo | Frontend | P0 | pending (EXP-003) |
| `/checkout` exige 5 campos (CI y dirección incluso en Pick-Up) y borra carrito (`clearCart()`) antes de abrir WhatsApp (`CheckoutView.tsx:217-261, 356`) | 4 | Colapsar a flujo liviano WhatsApp-first y mantener carrito hasta confirmar handoff a `wa.me` | Frontend | P0 | pending (EXP-001) |
| `/producto/[slug]` promete personalización (`+$450`/`+$250`) pero omite el Paso 3 y hardcodea `customization: undefined` (`ProductDetailView.tsx:177, 426`) | 4 | Implementar selector real de dorsal/parche en PDP y permitir editarlo en Checkout | Frontend | P0 | pending (EXP-002) |
| Botón `COMPRAR Y COORDINAR POR WHATSAPP` en PDP redirige a `/checkout` en vez de WhatsApp (`ProductDetailView.tsx:183, 637`) | 3 | Alinear copia o abrir WhatsApp directo con consulta del producto/talle | Frontend | P1 | pending (EXP-002) |
| Tabla de medidas (cm) en PDP (`ProductDetailView.tsx:1010-1014`) contradice a `SIZE_GUIDE_SPECS` (`commerce.ts:206-239`) | 3 | Unificar fuente única de verdad en `commerce.ts` incluyendo `XXL` y `Kids` | Frontend | P1 | pending (EXP-004) |
| `CatalogFilters` ayuda WhatsApp solo muestra toast (`CatalogView.tsx:552`) y guía de medidas redirige fuera del catálogo (`CatalogFilters.tsx:308`) | 3 | Convertir en enlace real `wa.me/59892864559` y abrir modal de talles dentro de `/catalogo` | Frontend | P1 | pending (EXP-005) |
| `CartDrawer` tiene dos botones redundantes (`goToCheckout`), cross-sell promete descuento inexistente y `isGiftWrap` no viaja a WhatsApp (`CartDrawer.tsx:342, 392, 470-487`) | 3 | Dejar 1 CTA principal, corregir copy de cross-sell y pasar `isGiftWrap` al resumen | Frontend | P1 | pending (EXP-001) |
| `/sorteo` exige `consentimiento` marketing obligatorio y `suggestEmailTypo` bloquea submit en silencio (`SorteoRegistrationCard.tsx:113, 258`) | 3 | Hacer opcional el opt-in comercial y permitir envío tras advertencia no bloqueante | Frontend | P1 | pending (EXP-006) |
| `NuevaReviewsSection` tiene `#TODO-google-reviews` y reseñas hardcodeadas (`NuevaReviewsSection.tsx:9, 32`) | 2 | Reemplazar con reseñas reales verificables y enlace real o quitar link roto | Contenido/FE | P2 | pending (EXP-004) |

## Lead Capture
- `/sorteo` (`sorteo-goltex-2026`): Registro gratuito con link de referidos (`+1` chance por amigo, hasta `10` extras). Requiere remover opt-in obligatorio y bloqueo silencioso de email (EXP-006) y evitar fuga a `/producto/[slug]` antes de enviar el formulario.

## Performance & Delivery

- **Estrategia de renderizado:** `/`, `/catalogo` y `/producto/[slug]` operan con `export const dynamic = 'force-dynamic'`, ejecutando consultas Prisma en cada request. `productPublicSelect` (`src/lib/products.ts:39-71`) evita N+1 y excluye `ProductImage.data`, pero la ausencia de ISR/caché eleva TTFB y duplica `getProductBySlugFromDB` en PDP (`generateMetadata` + página).
- **Imágenes y LCP:** `/api/images/[id]` emite `Cache-Control: public, max-age=31536000, immutable` (`route.ts:29`) sin `ETag`/`304`, y `classifyImageSrc` (`src/lib/image-utils.ts:25`) marca esas rutas como `unoptimized`, impidiendo conversión AVIF/WebP y resizing responsivo.
- **Bundle cliente y scripts:** `CartDrawer` y `StoreModals` usan `next/dynamic` (`StoreOverlays.tsx`), pero `HomeSorteoModal` (`HomeView.tsx:16`) y `motion/react` (`StoreContext.tsx:4`, `Header.tsx:18`) cargan en el bundle inicial. `MetaPixelTracker` y `ZernioTracker` usan `strategy="afterInteractive"`.
- **Observabilidad:** Sin `@vercel/speed-insights` ni `@vercel/analytics` en `package.json`; pendiente instrumentar RUM para medir LCP, INP, CLS y TTFB reales.
