# Architecture Optimization Plan

## Context

Inicio: 2026-12-09.

Goltex.uy es una tienda Next.js 16 con React 19, PostgreSQL/Prisma, desplegada en Vercel con PostgreSQL. El alcance actual es diagnosticar lentitud percibida por usuarios y complejidad general en **Home, catálogo, detalle de producto y Campaña Reyes 2027**. No hay métricas de carga, APM, consultas lentas ni Core Web Vitals disponibles como evidencia; por ahora solo existen percepciones o quejas. La caché conocida es la de Next.js y navegador/CDN, pero su configuración real debe auditarse antes de medir.

Existe cobertura automatizada parcial con Vitest y Playwright. Los cambios estructurales quedan bloqueados hasta fijar el comportamiento de los flujos incluidos, y las optimizaciones quedan bloqueadas hasta registrar una línea base con presupuestos. El alcance solicitado ahora es **Fase 1 y decidir después**; las fases restantes se reevaluarán con esa evidencia.

Mode: skills-installed.

## Phase Status

| Phase | Skill | Status | Artifact | Date |
|---|---|---|---|---|
| 1 | working-with-legacy-code | in-progress | TESTING.md, TECH-DEBT.md, PERFORMANCE.md | 2026-12-09 |
| 2 | clean-architecture | deferred: reevaluar tras Fase 1 | ARCHITECTURE.md | 2026-12-09 |
| 3 | software-design-philosophy | deferred: reevaluar tras Fase 1 | TECH-DEBT.md | 2026-12-09 |
| 4 | refactoring-patterns | deferred: reevaluar tras Fase 1 | TECH-DEBT.md, TESTING.md | 2026-12-09 |
| 5 | system-design | deferred: reevaluar tras Fase 1 | PERFORMANCE.md, ARCHITECTURE.md | 2026-12-09 |
| 6 | ddia-systems | deferred: reevaluar tras Fase 1 | ARCHITECTURE.md, PERFORMANCE.md | 2026-12-09 |
| 7 | release-it | deferred: reevaluar tras Fase 1 | RELIABILITY.md | 2026-12-09 |
| 8 | pragmatic-programmer | deferred: reevaluar tras Fase 1 | PERFORMANCE.md, TECH-DEBT.md, TESTING.md | 2026-12-09 |

Statuses: pending · in-progress · awaiting-evidence · done · deferred: <reason> · skipped: <reason>
A phase parked at `awaiting-evidence` carries a Next Actions row naming the evidence owed, its owner, and the date — otherwise the next session cannot tell what it is waiting for.

## Key Decisions

| Date | Phase | Decision | Rationale |
|---|---|---|---|
| 2026-12-09 | Intake | Limitar el alcance inicial a Home, catálogo, detalle de producto y Campaña Reyes 2027. | Son los flujos seleccionados como prioritarios; checkout y administración quedan fuera de esta primera pasada. |
| 2026-12-09 | Intake | Ejecutar Fase 1 y decidir el resto del recorrido al terminar. | No hay mediciones que justifiquen elegir todavía optimizaciones o una reestructuración amplia. |
| 2026-12-09 | Intake | No optimizar por intuición ni tocar estructura sin pruebas de caracterización. | Solo hay percepciones de lentitud y cobertura parcial conocida. |

## Next Actions

- [ ] Confirmar el plan y autorizar la entrada a Fase 1 (usuario, antes de modificar código o medir).
- [ ] Verificar el estado de typecheck, Vitest, lint y las pruebas E2E relevantes; mapear cobertura de los cuatro flujos en alcance (agente, durante Fase 1).
- [ ] Acordar presupuestos y herramienta de registro; capturar una línea base comparable y auditar la caché real (agente y usuario, durante Fase 1).
