# Grow a Website Plan

## Context
- **Fecha de inicio:** 2026-12-08
- **Sitio / Proyecto:** Goltex.uy (`goltexuy_opcion1` — Next.js + Prisma + flujo WhatsApp-first)
- **Campaña / Conversión primaria:** Campaña de sorteo viral **Reyes 2027** desde carrusel en Instagram y Facebook hacia `/sorteo` para registrarse por **1 camiseta deportiva a elección del catálogo (Fútbol, Básquet o Retro) con envío sin costo a cualquier punto de Uruguay**, obteniendo un **link personal** tras el registro (+1 chance extra por cada referido válido, hasta 10).
- **Rutas existentes auditadas:** `src/app/sorteo/page.tsx`, `src/app/sorteo/bases/page.tsx`, `src/components/sorteo/SorteoView.tsx`, `src/components/sorteo/SorteoRegistrationCard.tsx`, `src/lib/sorteo.ts`.
- **Duración y fecha objetivo:** Campaña **Reyes 2027** (actualmente `src/lib/sorteo.ts` tiene fecha vieja de dic 2026; pendiente confirmar fecha exacta de cierre y sorteo en enero 2027). Carrusel orgánico + Meta Ads.
- **Estado actual de la landing:** Ya existe una base o idea de formulario en la web para auditar y optimizar.
- **Datos de captura:** Nombre + WhatsApp + Email (para avisar al ganador, validar referidos únicos y nutrir post-sorteo).
- **Conversión secundaria (negocio):** Venta de camisetas ($2.190–$2.690 UYU) coordinada por WhatsApp (`+598 92 864 559`).

## Phase Status
| Phase | Skill | Status | Artifact | Date |
|---|---|---|---|---|
| 1. Discover why visitors leave | cro-methodology | done | WEBSITE.md, METRICS.md, EXPERIMENTS.md | 2026-12-08 |
| 2. Capture the not-ready 97% | scorecard-marketing | skipped: La captura de leads ya está definida como sorteo viral (Nombre + WhatsApp + Email) | WEBSITE.md, MARKETING.md | 2026-12-08 |
| 3. Clarify the message | storybrand-messaging | done | POSITIONING.md | 2026-12-08 |
| 4. Make the message stick | made-to-stick | done | POSITIONING.md, WEBSITE.md | 2026-12-08 |
| 5. Add proof and triggers | influence-psychology | done | WEBSITE.md | 2026-12-08 |
| 6. Rebuild the offer | hundred-million-offers | done | OFFER.md, EXPERIMENTS.md | 2026-12-08 |
| 7. Engineer shareability | contagious | done | MARKETING.md, WEBSITE.md | 2026-12-08 |
| 8. Connect the lifecycle | one-page-marketing | done | MARKETING.md, METRICS.md | 2026-12-08 |
Statuses: pending · in-progress · awaiting-evidence · done · deferred: <reason> · skipped: <reason>

## Key Decisions
| Date | Phase | Decision | Rationale |
|---|---|---|---|
| 2026-12-08 | Intake | Se captura Nombre + WhatsApp + Email | Permite avisar al ganador, validar referidos únicos y nutrir leads tras el sorteo. |
| 2026-12-08 | Intake | Duración de campaña: 7 a 14 días (carrusel orgánico + Meta Ads) | Ventana acotada que habilita urgencia real y ciclo rápido de aprendizaje. |
| 2026-12-08 | Intake | Campaña apuntada a Reyes 2027 sobre rutas `/sorteo` y `/sorteo/bases` | Alinear calendario y urgencia real con el hito de Reyes (6 de enero de 2027). |
| 2026-12-08 | Phase 1 | Calendario Reyes 2027: cierre 5/01/2027 23:59 UY y sorteo 6/01/2027 | Fecha cultural fuerte en Uruguay (~4 semanas de campaña). |
| 2026-12-08 | Phase 1 | Priorizar EXP-001 (quitar fugas pre-registro + mobile + anti-spam) y EXP-002 (fechas + datos reales + prueba social) | Mayor puntaje ICE (8.7 y 8.3) sobre tráfico frío desde IG/FB. |
| 2026-12-08 | Phase 3 | Ángulo Reyes 2027 + "sin vueltas ni compras" + One-Liner oficial + CTAs ("Participar gratis" / "Compartir por WhatsApp (+1 chance)") | Combina gancho emocional estacional con transparencia directa contra desconfianza de redes. |
| 2026-12-08 | Phase 4 | Gancho de carrusel orientado a atraer tráfico a la web ("Mirá nuestro catálogo desde cualquier lugar de Uruguay") + ventaja post-registro de sumar hasta +10 chances | Alinea el descubrimiento del catálogo en la web con el incentivo de registro y referidos para Reyes 6/01/2027. |
| 2026-12-08 | Phase 5 | `baseParticipantsCount: 0` (mostrar conteo desde >= 15 reales) + sin reseñas/entregas ficticias (usar compromisos reales, transparencia y bases legales) | Primera campaña sin archivo previo de reseñas; cumple regla ética de cero prueba inventada. |
| 2026-12-08 | Phase 6 | Oferta individual post-sorteo con incentivo escalonado (5% / 10% / 15% OFF en compras > $3.000 UYU) | Protege margen con piso de $3.000 UYU y mantiene simple el cierre por WhatsApp sin tiers complejos. |
| 2026-12-08 | Phase 7 | Loop viral STEPPS: mensaje WhatsApp en tono cercano uruguayo + tip disparador ("grupo del fútbol 5/amigos") + progreso `X/11 chances` | Reduce fricción social al compartir y convierte el link personal en recomendación natural. |
| 2026-12-08 | Phase 8 | Matriz 3×3 completa + secuencia 3:1 hasta Reyes (6/01/2027) + metas de conversión ($\ge 5\%$), AOV ($\ge \$3.000$) y reseñas reales ($\ge 30\%$) | Conecta adquisición del carrusel IG/FB, captura viral y monetización post-sorteo sin huecos en AFTER. |

## Next Actions
- [x] Confirmar el plan de fases en `docs/GROW-WEBSITE-PLAN.md` (Usuario, 2026-12-08)
- [x] Completar Fase 1 (`cro-methodology`): auditoría de `/sorteo` y `/sorteo/bases`, mapa de embudo, tabla O/CO y experimentos EXP-001/EXP-002 (Agente + Usuario, 2026-12-08)
- [x] Ejecutar Fase 3 (`storybrand-messaging`): definir Brand Script, One-Liner y mensajes clave para el carrusel IG/FB y `/sorteo` (Agente + Usuario, 2026-12-08)
- [x] Ejecutar Fase 4 (`made-to-stick`): volver concretos los textos del carrusel IG/FB y de `/sorteo` con principio SUCCESs (Agente + Usuario, 2026-12-08)
- [x] Ejecutar Fase 5 (`influence-psychology`): auditar prueba social real, autoridad y urgencia ética para `/sorteo` (Agente + Usuario, 2026-12-08)
- [x] Ejecutar Fase 6 (`hundred-million-offers`): diseñar el paquete de valor del sorteo y la oferta de conversión post-sorteo para quienes no ganen (Agente + Usuario, 2026-12-08)
- [x] Ejecutar Fase 7 (`contagious`): diseñar la mecánica viral STEPPS para el carrusel IG/FB y la pantalla del link personal (+10 chances) (Agente + Usuario, 2026-12-08)
- [x] Ejecutar Fase 8 (`one-page-marketing`): conectar adquisición, captura, nutrición post-sorteo y métricas en un plan 3x3 (Agente + Usuario, 2026-12-08)
- [ ] **Siguiente paso técnico:** Implementar los cambios aprobados en `src/lib/sorteo.ts`, `src/components/sorteo/SorteoView.tsx`, `src/components/sorteo/SorteoRegistrationCard.tsx` y `src/app/sorteo/bases/page.tsx` para Reyes 2027 (fechas 5–6/01/2027, `baseParticipantsCount: 0`, sin fugas pre-registro, copy SUCCESs/STEPPS).
- [ ] **Siguiente paso creativo:** Generar las imágenes del carrusel de 5 slides para Instagram/Facebook usando `/goltex-flow-campaign` o `/image`.
