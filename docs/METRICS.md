# Metrics

## Funnel
Campaña **Sorteo Reyes 2027** (`Carrusel IG/FB → /sorteo → Registro → Link Personal → Referidos → Venta WhatsApp`):

| Stage | Surface / Action | Baseline | Target | Bottleneck / Notes |
|---|---|---|---|---|
| 1. Adquisición (Impresión → Clic) | Carrusel Instagram / Facebook (Orgánico + Meta Ads) | Sin datos (lanzamiento) | CTR > 1.5% en Ads | Depende de gancho visual + promesa clara en slide 1 |
| 2. Aterrizaje → Registro | Visita a `/sorteo` → Submit válido en `POST /api/sorteo` | Sin datos (lanzamiento) | 25%–40% de visitantes registrados | Arteria principal: fugas a `/producto/[slug]`, fechas viejas y objeciones de spam |
| 3. Activación viral | Registro confirmado → Clic en *"Compartir por WhatsApp"* o *"Copiar link"* | Sin datos | > 35% de registrados comparten | Medir eventos de clic en compartir / copiar link |
| 4. Factor viral ($K$) | Referidos válidos (`?ref=...`) / Total registrados directos | Sin datos | $K \ge 0.4$ (promedio +0.4 referidos por participante, tope 10) | Validar unicidad por WhatsApp/Email |
| 5. Monetización post-sorteo | Leads que inician consulta o compra por WhatsApp | Sin datos | Por definir en Fase 6 y 8 | Se define oferta para no-ganadores en Fase 6 |

## Baselines & Targets
- **Fecha de campaña:** Lanzamiento diciembre 2026 → Cierre **5 de enero de 2027 (23:59 UY)** → Sorteo **6 de enero de 2027 (Reyes)**.
- **Métricas guardarraíl (Guardrails):**
  - Tasa de error/rechazo de formulario (evitar fricción en `normalizeUyWhatsapp` o `suggestEmailTypo`).
  - Proporción de registros con `consentimiento = true` (para poder nutrir por WhatsApp/Email post-sorteo).
  - Tasa de referidos invalidados/duplicados (mantener integridad del sorteo).
- **Retención y LTV (Fase 8 `one-page-marketing`):**
  - **Tasa de conversión Lead → Compra post-sorteo:** objetivo $\ge 5\%$ de los leads con `consentimiento = true` durante la ventana del 6 al 9 de enero de 2027.
  - **Ticket promedio objetivo (AOV) con incentivo:** $\ge \$3.000$ UYU (protegido por el umbral del descuento 5%/10%/15%).
  - **Tasa de reseñas reales recopiladas post-entrega:** $\ge 30\%$ de los compradores de enero 2027 (para alimentar prueba social verificable en la siguiente campaña).
  - **Recompra / Referido a 60 días:** $\ge 15\%$ de compradores que vuelven por segunda camiseta o refieren a un compañero de equipo.
