# Improve Website Plan

## Context
- **Proyecto:** Goltex.uy (`D:/repositorios/goltexuy_opcion1`, `https://goltexuy.vercel.app`)
- **Fecha de inicio:** 2026-12-08
- **Página / Flujo objetivo & ONE Action:**
  - Flujo principal de tienda: `/` (Home) → `/catalogo` → `/producto/[slug]` → `/checkout` → envío de pedido / consulta por **WhatsApp** (`wa.me/59892864559`, Flow WhatsApp-first).
  - Flujo secundario de captación: `/sorteo` → registro gratuito + link de referidos.
  - **ONE Action por superficie (a confirmar en Fase 1):** Home `/` → explorar catálogo o ir a producto destacado; `/producto/[slug]` → agregar al carrito o iniciar coordinación; `/checkout` → confirmar pedido y abrir WhatsApp con el resumen prellenado.
- **Problema de conversión y evidencia real recopilada:**
  - **Analítica web:** Sin `@vercel/analytics` ni GA4 instalados en el código; actualmente corren Meta Pixel (`META_PIXEL_ID = 1156234380097867`) y Zernio (`edge.zernio-edge.com`).
  - **Tráfico / Embudo Instagram (`@futbolenlapieluy1`, 25 ago – 22 nov 2026):** `78.026` cuentas alcanzadas, `364.976` impresiones, `7.095` visitas al perfil, `477` toques al enlace externo (WhatsApp), `188` hilos de DM. Audiencia `99,6%` Uruguay (Montevideo `42,3%`, interior destacado Maldonado/Paysandú/Salto), `82,2%` hombres, `79,6%` entre 25 y 44 años.
  - **Tráfico actual (`@goltex.uy`, 27 nov – 6 dic 2026):** `12.309` cuentas alcanzadas, `20.253` impresiones, `950` visitas al perfil, `85` toques al enlace externo (web/WhatsApp), `10` hilos de DM en los primeros ~5 días.
  - **Conclusión de tráfico:** Tráfico inicial/medio en web (~decenas/cientos de visitas semanales desde IG/Reels/Meta Ads), por lo que se prioriza **evidencia cualitativa + heurística** y pruebas de alto impacto (ICE) en lugar de esperar A/B tests de baja potencia.
- **Feedback real de visitantes (198 hilos DM anonimizados de `@futbolenlapieluy1` + `@goltex.uy`):**
  - **Trust:** Preguntan de dónde son (*"¿Son de Uruguay?"*, *"¿De qué origen es la casaca?"*, *"¿Son tailandesas?"*) y piden video real o retiro presencial antes de transferir el 100%.
  - **Price:** Gran parte de las consultas iniciales son *"¿Precio?"*; muchos postergan por esperar sueldo/aguinaldo y piden **seña/reserva** (*"¿existe algún medio de seña... pq hasta principios de mes no tengo la totalidad?"*).
  - **Fit / Talles:** Dudas entre M y L (*"medias justas"* en versión jugador), pedido de medidas en cm, dudas sobre cambios si queda chica, y demanda de talles niño/S o XXL y versiones sin dorsal.
  - **Timing / Envíos:** Crítico para regalos (*"la quiero para mañana"*); preguntan demora a Montevideo/Tres Cruces, si entregan en mano (Canelones/Montevideo) y cuánto cuesta el envío.
  - **Effort / Pago:** Preguntan *"¿Cómo es el sistema de compra? ¿Transferencia del 100% y lo envías?"*, piden Mercado Pago, Prex o Abitab.
- **Posicionamiento base:** `.agents/brand.md` y `.agents/product-marketing.md` (se consolidarán en `docs/POSITIONING.md` en Fases 5 y 7).
- **Discrepancia detectada para confirmar:** El código (`src/lib/commerce.ts`, `/condiciones`, `/privacidad`, `/og-image`) usa `+598 92 864 559` (`59892864559`), mientras que `AGENTS.md` y `.agents/product-marketing.md` citan `+598 99 450 202`.

## Phase Status
| Phase | Skill | Status | Artifact | Date |
|---|---|---|---|---|
| 1 | cro-methodology | done | METRICS.md, WEBSITE.md, EXPERIMENTS.md | 2026-12-08 |
| 2 | ux-heuristics | done | DESIGN.md, EXPERIMENTS.md | 2026-12-08 |
| 3 | refactoring-ui | done | DESIGN.md, EXPERIMENTS.md | 2026-12-08 |
| 4 | web-typography | done | DESIGN.md, EXPERIMENTS.md | 2026-12-08 |
| 5 | storybrand-messaging | done | POSITIONING.md, EXPERIMENTS.md | 2026-12-08 |
| 6 | high-perf-browser | done | METRICS.md, WEBSITE.md, EXPERIMENTS.md | 2026-12-08 |
| 7 | made-to-stick | done | POSITIONING.md, EXPERIMENTS.md | 2026-12-08 |
| 8 | design-everyday-things | done | DESIGN.md, EXPERIMENTS.md | 2026-12-08 |
Statuses: pending · in-progress · awaiting-evidence · done · deferred: <reason> · skipped: <reason>

## Key Decisions
| Date | Phase | Decision | Rationale |
|---|---|---|---|
| 2026-12-08 | Intake | WhatsApp oficial confirmado: `+598 92 864 559` (`59892864559`) | Es el número activo en todo `src/` (`src/lib/commerce.ts`, legales, OG). `AGENTS.md` y `.agents/product-marketing.md` tienen `+598 99 450 202` desactualizado. |
| 2026-12-08 | Intake | Plan de 8 fases aprobado; enfoque cualitativo/heurístico + alto ICE | Tráfico inicial/medio desde IG (`@goltex.uy`); priorizar cambios audaces y evidencia de 198 DMs reales. |
| 2026-12-08 | 1 | ONE action por página definida (`/`→catálogo, `/catalogo`→PDP, `/producto/[slug]`→carrito/WhatsApp, `/checkout`→WhatsApp, `/sorteo`→registro) | Eliminar CTAs competidores y alinear cada superficie a un único objetivo. |
| 2026-12-08 | 1 | Atacar primero arterias bloqueadas de mayor dinero (`/checkout`, `/producto/[slug]`, modal `/`) | Máximo retorno inmediato antes de construir nuevos eslabones (ej. galería de videos). |
| 2026-12-08 | 1 | Aceptar evidencia cualitativa + heurística e instrumentar eventos WhatsApp | Tráfico actual no alcanza volumen para A/B tests clásicos rápidos; se priorizan cambios ICE ≥ 7.5. |
| 2026-12-08 | 2 | Priorizar correcciones UX por severidad (Sev 3 + Sev 4 de Fase 1 primero; Sev 2 y Sev 1 al backlog) | Resolver primero dark patterns (timer ficticio, escasez hardcodeada), promesas rotas (dorsal/parches) y CTAs duplicados/contradictorios antes de pulir breadcrumbs o tap targets. |
| 2026-12-08 | 3 | Simplificar `ProductCard` (1 badge máx, sin `<Eye />`, sin línea de pagos), reservar `--color-gold-edition` a estrellas/edición y corregir contraste AA (`#031926` / `#7b93ad`) | Reducir ruido visual en el grid de catálogo y resolver fallos WCAG AA detectados en Quick Diagnostic (`1 / 10`). |
| 2026-12-08 | 4 | Cargar peso `700` real (`Barlow_Condensed` + `Plus_Jakarta_Sans` variable) eliminando `font-extrabold`, y unificar todos los precios/teléfonos en `font-mono tabular-nums` | Erradicar faux-bold en `135+` instancias manteniendo payload `< 200KB` y dar lectura numérica consistente en cards, PDP, carrito y checkout. |
| 2026-12-08 | 5 | Adoptar narrativa StoryBrand ("Estrená tu camiseta sin comprar a ciegas") con sección Guía verificable y tono rioplatense directo sin épica inflada | Atacar la objeción #1 real de los 198 DMs (miedo a transferir a ciegas) y eliminar texto producto-céntrico ("mantos sagrados"). |
| 2026-12-08 | 6 | Priorizar instrumentación RUM (`@vercel/speed-insights`), ISR con `revalidate` + `React.cache` en PDP, optimización `/api/images/[id]` y `next/dynamic` en `HomeSorteoModal` | Cerrar brecha de medición CWV (Score `3/10` por falta de RUM y `force-dynamic` en rutas principales) y reducir TTFB, LCP e INP sin afectar stock en vivo. |
| 2026-12-08 | 7 | Adoptar Unexpected Hook (*"No nos transfieras todavía: primero mirá tu camiseta en foto real"*), traducir jerga técnica y usar 3 micro-escenarios reales en lugar de `#TODO-google-reviews` | Superar Score SUCCESs actual (`23/60`, banda `4-6/10`), eliminar Curse of Knowledge en Jugador/Hincha/sublimado y unificar tabla en cm. |
| 2026-12-08 | 8 | Diferir `clearCart()` hasta el clic en `wa.me`, reemplazar input libre de envíos por `<select>` de 19 departamentos y agregar `Undo` (5s) al borrar ítems | Cerrar brechas de Norman (`3/10`) en Error Recovery (`0/2`) y Constraints (`1/2`) sin diálogos bloqueantes. |
| 2026-12-08 | Cierre | Promover los 8 experimentos de mayor ICE (`>= 8.7`) a `## Experiment Cards` en `EXPERIMENTS.md` con OMTM pre-comprometida, ciclo mínimo de 14 días y criterio cualitativo/antes-después | Cerrar el ciclo de `improve-website` con `cro-methodology` listo para ejecución secuencial de ingeniería. |

## Next Actions
- [x] Completar Fases 1–8 (`cro-methodology`, `ux-heuristics`, `refactoring-ui`, `web-typography`, `storybrand-messaging`, `high-perf-browser`, `made-to-stick`, `design-everyday-things`)
- [x] Cerrar ciclo `cro-methodology` promoviendo top ICE (`>= 8.7`) a `## Experiment Cards` en `EXPERIMENTS.md`
- [ ] **Implementar Ola 1 (Quick Wins + Arterias bloqueadas, ICE `>= 8.7`):** `EXP-001`, `EXP-026`, `EXP-002`, `EXP-007`, `EXP-012`, `EXP-017`, `EXP-022`, `EXP-023` (ver `docs/EXPERIMENTS.md`)
- [ ] **Instrumentar baseline RUM y eventos:** `@vercel/speed-insights` + `@vercel/analytics` (`WhatsAppClick`, `OrderHandoff`, `SorteoSubmit`) para validar mejoras contra `docs/METRICS.md`
