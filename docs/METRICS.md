# Metrics — Goltex.uy

## Funnel

| Stage | Surface / Source | Current Mechanism | Evidence / Baseline | Status |
|---|---|---|---|---|
| 1. Discovery | Instagram `@goltex.uy` (Reels, Posts, Stories) & Meta Ads | Link en bio → `goltexuy.vercel.app` o `wa.me/c/59892864559` | `@futbolenlapieluy1` (90d): 78.026 cuentas, 7.095 visitas perfil, 477 toques link, 188 DMs. `@goltex.uy` (10d): 12.309 cuentas, 950 visitas, 85 toques link, 10 DMs. | Active |
| 2. Landing | `/` (Home) o `/sorteo` | Meta Pixel `PageView` + Zernio | `HomeSorteoModal` bloquea entrada en `/`; sin `@vercel/analytics` ni GA4. | Blocked artery |
| 3. Browse | `/catalogo` | Filtros por colección/talle/precio | Card de ayuda WhatsApp solo muestra toast; guía de talles saca del catálogo. | Blocked artery |
| 4. Consideration | `/producto/[slug]` | Meta Pixel `ViewContent` + `AddToCart` | Personalización `+$450`/`+$250` rota (`customization: undefined`); botón WhatsApp va a `/checkout`; tabla de talles en conflicto con `commerce.ts`. | Blocked artery |
| 5. Checkout Handoff | `CartDrawer` → `/checkout` | Meta Pixel `InitiateCheckout` → `Purchase` + `POST /api/orders` | Paso 2 exige 5 campos (CI y dirección incluso en Pick-Up); `clearCart()` corre **antes** de que el usuario abra WhatsApp en Paso 4. | Critical drop-off |
| 6. Conversion (Real) | WhatsApp `+598 92 864 559` | Confirmación de stock, foto/video real y coordinación de pago (Transferencia, Mercado Pago, Prex/Abitab, Efectivo) | Conversión real ocurre fuera de la web; hoy se pierde tracking cuando el usuario abandona entre Paso 2 y Paso 4. | OMTM target |

## Stage & One Metric That Matters

- **Etapa actual:** Tráfico inicial/medio con fricción de conversión alta (CRO Score inicial: **2.8 / 10**).
- **One Metric That Matters (OMTM):** **Tasa de clic/handoff efectivo a WhatsApp con intención de compra** (desde `/producto/[slug]`, `/checkout` o consulta directa) + **Tasa de registro completado en `/sorteo`**.
- **Métricas de guardia (Guardrail):**
  - No incrementar consultas vacías sin talle/modelo (el mensaje prellenado debe incluir producto, talle y versión).
  - Mantener `0` errores de hidratación / envío silencioso en formularios (`/checkout`, `/sorteo`).
- **Brecha de instrumentación:** Instalar `@vercel/analytics` (o disparar eventos explícitos `WhatsAppClick` / `OrderHandoff` antes de limpiar estado) para medir caída por paso.

## Baselines & Targets

*Score `high-perf-browser` (Fase 6): **3 / 10** (sin instrumentación RUM/CrUX en producción; cuello de TTFB por `force-dynamic`, imágenes `/api/images/[id]` en `unoptimized` y bundle inicial con `HomeSorteoModal` + `motion/react`).*

| Métrica / Presupuesto | Target (P75 / Budget) | Estado actual en código | Método de medición recomendado |
|---|---|---|---|
| **LCP** (Largest Contentful Paint) | `<= 2.5 s` | **Sin medición RUM.** Hero tiene `priority` (`NuevaHeroStage.tsx:238`), pero `/api/images/[id]` está `unoptimized` (`image-utils.ts:25`) y `HomeSorteoModal` bloquea primera vista. | `@vercel/speed-insights` (RUM p75) + CrUX + Lighthouse Mobile |
| **INP** (Interaction to Next Paint) | `<= 200 ms` | **Sin medición RUM.** `motion/react` (`StoreContext.tsx:4`, `Header.tsx:18`) y `HomeSorteoModal` (`HomeView.tsx:16`) cargan en bundle inicial. | `@vercel/speed-insights` (RUM p75) + Chrome DevTools Performance |
| **CLS** (Cumulative Layout Shift) | `<= 0.1` | **Sin medición RUM.** `JerseyImage` fija `width={800} height={800}`, tarjetas usan `aspect-[4/5]` y hero reserva `min-h` (`NuevaHeroStage.tsx:214`). | `@vercel/speed-insights` (RUM p75) + Lighthouse |
| **TTFB** (Time to First Byte) | `<= 800 ms` | **Sin medición RUM / Riesgo alto.** `/`, `/catalogo` y `/producto/[slug]` usan `force-dynamic`, ejecutando Prisma SSR en cada request y doble query en PDP. | `@vercel/speed-insights` + Vercel Logs / `curl -w "%{time_starttransfer}"` |
| **Font Payload** (3 familias `next/font`) | `<= 200 KB` | Self-hosted vía `next/font/google` (`layout.tsx:20-36`). Pendiente sumar peso `700` real (variable `Plus Jakarta Sans`). | Lighthouse / DevTools Network (`Font` filter) |
| **Cache-Control `/api/images/[id]`** | `max-age=31536000, immutable` + `ETag` | **Parcial.** Emite `public, max-age=31536000, immutable` en binarios (`route.ts:29`), pero sin `ETag`/`304` ni caché en redirects `307`. | `curl -I /api/images/<id>` + Vercel Edge Cache status |
| **Cache-Control estáticos (`/public`)** | `max-age >= 86400` + `stale-while-revalidate` | **No configurado** en `next.config.ts:51-81` (solo headers de seguridad; sin `vercel.json`). | `curl -I /logos/01_Circular/circular_celeste_blanco.webp` |
