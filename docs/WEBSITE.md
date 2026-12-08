# Website

## Sitemap
- `/` — Home principal (`HomeView`)
- `/catalogo` — Catálogo con filtros y búsqueda (`CatalogView`)
- `/producto/[slug]` — Detalle de camiseta
- `/checkout` — Carrito y handoff a WhatsApp
- `/contacto` — Canal directo WhatsApp/email y FAQ
- `/sorteo` — **Landing principal de campaña Reyes 2027** (`SorteoView` + `SorteoRegistrationCard`)
- `/sorteo/bases` — Bases legales y condiciones del sorteo

## Page Briefs
### /sorteo (Campaña Reyes 2027)
- **Purpose & primary conversion action:** Capturar registros válidos (`Nombre + WhatsApp + Email + Mayor 18`) para el sorteo de Reyes 2027 y lograr que cada participante comparta su **link personal** para sumar hasta +10 chances extra.
- **Message (from POSITIONING.md):** *"Estrená camiseta gratis este Reyes (6/01/2027). Mirá nuestro catálogo desde cualquier lugar de Uruguay, elegí la tuya y sumá hasta +10 chances después de registrarte."*
- **CTA (direct + transitional):**
  - Directo: *"Participar gratis"* (envío de formulario).
  - Post-registro (viral): *"Compartir por WhatsApp (+1 chance)"* / *"Copiar mi link personal"*.
  - Transicional (post-registro o cierre): *"Ver todo el catálogo"* (`/catalogo`).
- **Copy blocks:**
  - *Hero:* `Estrená camiseta gratis este Reyes (6/01/2027)` + `Mirá nuestro catálogo desde cualquier lugar de Uruguay, elegí la tuya (Fútbol, Básquet o Retro) y recibila sin costo.`
  - *Ventaja post-registro:* `Apenas te registrás recibís tu link personal: por cada amigo que se sume con tu link ganás +1 chance extra (hasta 10).`

## Conversion Elements
| Objection (Big 5) | Counter | Placement | Status |
|---|---|---|---|
| **Trust (Spam / Privacidad)** | "Solo usamos tu WhatsApp y email para avisarte si ganás (y enviarte novedades si marcás la casilla). Participar es gratis y sin obligación de compra." | Debajo del botón *"Participar gratis"* en `SorteoRegistrationCard` | pending (EXP-001) |
| **Trust (Calidad y veracidad)** | Transparencia directa ("No son camisetas oficiales ni licenciadas: son prendas de excelente calidad") + 3 compromisos reales (envío gratis 19 deptos por DAC/Mirtrans/Correo Uruguayo, sin obligación de compra, nunca pedimos pagos ni tarjeta) + enlace a `/sorteo/bases`. Sin reseñas ni fotos de entregas inventadas. | Debajo del formulario / sección de prueba en `SorteoView` | pending (EXP-002) |
| **Trust (Conteo real)** | `baseParticipantsCount: 0`; mostrar conteo real exacto solo cuando haya >= 15 inscriptos (antes mostrar *"Sumate al sorteo de Reyes 2027"*). | Header de `SorteoRegistrationCard` | pending (EXP-002) |
| **Commitment (Micro-compromiso)** | Destacar el campo *"¿Qué camiseta o equipo querés ganar?"* para que el visitante elija su premio antes de completar contacto. | Formulario de `SorteoRegistrationCard` | pending (Fase 5) |
| **Effort (Cómo compartir)** | Botón directo *"Compartir por WhatsApp"* con mensaje pre-armado + barra visual `0 / 10` chances. | Pantalla post-registro de `SorteoRegistrationCard` | implemented (refinar copy en Fase 7) |
| **Timing (Urgencia real)** | Contador regresivo real hacia el cierre de **Reyes 2027** (5 de enero de 2027 a las 23:59, sorteo 6 de enero de 2027). | Barra superior de `SorteoView` y header de `SorteoRegistrationCard` | pending (actualizar `src/lib/sorteo.ts`) |

## Audit Findings
| Issue | Severity (0-4) | Fix | Status |
|---|---|---|---|
| Fechas en `src/lib/sorteo.ts` apuntan a dic 2026 (`sorteo-goltex-2026`) en lugar de Reyes 2027 | 4 (Blocker) | Actualizar `campaignSlug`, `closeAtIso` (`2027-01-05T23:59:00-03:00`), `closeLabel` y `drawDateLabel` (6 de enero de 2027) | pending (EXP-002) |
| Enlaces salientes en `featuredProducts` (`/producto/[slug]`) y `Ver todo el catálogo →` sacan tráfico frío antes del registro | 3 (High) | Convertir tarjetas de muestra en vista previa sin navegación saliente antes de registrarse (o mover enlace al catálogo a la pantalla post-registro) | pending (EXP-001) |
| En mobile (`< lg`), el formulario queda debajo de las tarjetas de muestra | 2 (Medium) | Priorizar visibilidad del formulario o CTA inmediato arriba del pliegue en mobile | pending (EXP-001) |
| `baseParticipantsCount: 119` suma un número base fijo no verificado | 2 (Medium) | Mostrar solo registros reales de DB o ocultar el contador hasta alcanzar un número real significativo | pending (EXP-002) |
| Faltan reseñas reales / prueba de entregas junto al formulario | 2 (Medium) | Incorporar bloque breve de prueba social verificada en `/sorteo` | pending (Fase 5 / EXP-002) |

## Lead Capture
- **Mecanismo activo:** Sorteo viral Reyes 2027 (`Nombre`, `Email`, `WhatsApp`, `Equipo/camiseta favorita` opcional, `Consentimiento` opcional, `Mayor 18` obligatorio) + código de referido único (`?ref=CODIGO`, máx. 10 chances extra).
- **Diseño pantalla post-registro (Fase 7 `contagious`):**
  - Encabezado personalizado con `favorito` (si fue ingresado) y progreso claro `X de 11 chances posibles` para Reyes (`6/01/2027`).
  - Tip disparador encima del CTA: *"Tip rápido: mandalo al grupo del fútbol 5, básquet o amigos para sumar chances en 1 minuto."*
  - Botón principal *"Compartir por WhatsApp (+1 chance)"* con mensaje cercano uruguayo (`buildSorteoWhatsAppShareUrl`) + botón *"Copiar link"* para IG Stories/DM + enlace transicional a `/catalogo`.
- **Fase 2 (`scorecard-marketing`):** Omitida por diseño (el sorteo cumple el rol de captura de leads).
