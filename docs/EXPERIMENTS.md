# Experiments

## Experiment Cards

### EXP-001 — `/sorteo` sin fugas salientes y con contra-objeción anti-spam (Mobile-first)
- **Hypothesis:** Creemos que la tasa de registro en `/sorteo` aumentará si eliminamos los enlaces salientes a `/producto/[slug]` y `/catalogo` antes del registro, subimos la prioridad del formulario en mobile y colocamos una contra-objeción clara anti-spam debajo del botón *"Participar gratis"*, porque el tráfico frío de Instagram/Facebook no se distraerá navegando el catálogo antes de anotarse y perderá el miedo a recibir spam.
- **Type:** sprint / implementación directa con medición pre-post (tráfico inicial bajo).
- **Primary metric & threshold (pre-committed):** Tasa de conversión de visita a `/sorteo` → registro confirmado (`Meta Lead` / `POST /api/sorteo` OK) $\ge 25\%$.
- **Guardrail metric:** Tasa de rebote en `/sorteo` y proporción de registros con `consentimiento = true` (no debe caer).
- **Decision rule (pivot / persevere / iterate):** Si la conversión supera el 25% tras los primeros 100 clics desde IG/FB, mantener el layout enfocado; si queda por debajo del 15%, iterar el copy del Hero (Fases 3–4) o simplificar campos visibles.
- **Result & verdict:** pending

### EXP-004 — Oferta post-sorteo escalonada (5% / 10% / 15% OFF en compras > $3.000 UYU)
- **Hypothesis:** Creemos que ofrecer a los participantes no-ganadores (con `consentimiento = true`) un beneficio real de 5%, 10% o 15% de descuento en compras superiores a $3.000 UYU tras el sorteo del 6/01/2027 generará ventas incrementales rentables por WhatsApp, porque aprovecha el interés ya validado en el catálogo protegiendo el margen con un piso de ticket mínimo.
- **Type:** sprint / campaña de seguimiento post-sorteo (WhatsApp + Email).
- **Primary metric & threshold (pre-committed):** Tasa de conversión de leads contactados a pedido confirmado por WhatsApp $\ge 5\%$.
- **Guardrail metric:** Ticket promedio $\ge \$3.000$ UYU y cero quejas por mensajes no deseados (baja inmediata con "BAJA").
- **Decision rule (pivot / persevere / iterate):** Si la tasa de cierre supera el 5% en las 72 hs posteriores al sorteo, estandarizar el mecanismo para futuras campañas; si es menor, probar beneficio de envío gratis sin umbral.
- **Result & verdict:** pending

### EXP-002 — Actualización Reyes 2027 + Conteo real + Prueba social verificada
- **Hypothesis:** Creemos que alinear `/sorteo` y `/sorteo/bases` a **Reyes 2027** (cierre 5/01/2027, sorteo 6/01/2027), reemplazar el `baseParticipantsCount: 119` artificial por datos reales y añadir prueba social verificable (reseñas/entregas reales) aumentará la confianza y la tasa de compartición del link personal, porque la fecha de Reyes da urgencia cultural real y la transparencia elimina sospechas de sorteo falso.
- **Type:** sprint / actualización de configuración y confianza.
- **Primary metric & threshold (pre-committed):** Tasa de clic en *"Compartir por WhatsApp"* / *"Copiar link"* post-registro $\ge 35\%$ y tasa de registro $\ge 25\%$.
- **Guardrail metric:** Cero quejas o mensajes de desconfianza en comentarios de IG/FB o WhatsApp.
- **Decision rule (pivot / persevere / iterate):** Perseverar con datos 100% reales; iterar el ángulo de prueba social si la objeción de confianza persiste en comentarios.
- **Result & verdict:** pending

### EXP-004 — Oferta post-sorteo escalonada (5% / 10% / 15% OFF en compras > $3.000 UYU)
- **Hypothesis:** Creemos que ofrecer a los participantes no-ganadores (con `consentimiento = true`) un beneficio real de 5%, 10% o 15% de descuento en compras superiores a $3.000 UYU tras el sorteo del 6/01/2027 generará ventas incrementales rentables por WhatsApp, porque aprovecha el interés ya validado en el catálogo protegiendo el margen con un piso de ticket mínimo.
- **Type:** sprint / campaña de seguimiento post-sorteo (WhatsApp + Email).
- **Primary metric & threshold (pre-committed):** Tasa de conversión de leads contactados a pedido confirmado por WhatsApp $\ge 5\%$.
- **Guardrail metric:** Ticket promedio $\ge \$3.000$ UYU y cero quejas por mensajes no deseados (baja inmediata con "BAJA").
- **Decision rule (pivot / persevere / iterate):** Si la tasa de cierre supera el 5% en las 72 hs posteriores al sorteo, estandarizar el mecanismo para futuras campañas; si es menor, probar beneficio de envío gratis sin umbral.
- **Result & verdict:** pending

## Experiment Backlog
| Idea | ICE (Impact / Confidence / Ease) | Status |
|---|---|---|
| EXP-001: Quitar fugas salientes pre-registro + reordenar mobile + micro-copy anti-spam | 8.7 (I:9 / C:8 / E:9) | queued |
| EXP-002: Fechas Reyes 2027 + eliminar conteo base artificial + prueba social real | 8.3 (I:9 / C:8 / E:8) | queued |
| EXP-003: Mensaje pre-armado de WhatsApp + tarjeta visual de progreso para disparar referidos | 8.0 (I:8 / C:8 / E:8) | backlog (Fase 7) |
| EXP-004: Oferta post-sorteo 5%/10%/15% OFF en compras > $3.000 UYU | 7.7 (I:8 / C:7 / E:8) | queued (post-sorteo) |
