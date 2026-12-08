# Marketing

## Target Market & Avatar
- **Nicho PVP:** Hinchas y aficionados al fútbol y básquet en **Uruguay (Montevideo y los 19 departamentos)**, 18–40 años, que valoran camisetas de buena terminación (Jugador, Hincha o Retro) pero no quieren pagar precios de tienda oficial ni arriesgarse a transferir a ciegas por redes.
- **Avatar (1 párrafo):** Mateo, 26 años, juega fútbol 5 entre semana y sigue el campeonato uruguayo e internacional. Quiere estrenar o regalar una camiseta con buen escudo y calce justo, pero desconfía de cuentas de Instagram que solo muestran fotos genéricas de catálogo y cobran envío aparte al Interior. Busca transparencia (ver la prenda real antes de pagar), un talle que le quede bien y atención directa por WhatsApp.

## Before / During / After Grid
*Score `one-page-marketing`: **9 / 10** (9 de 9 cuadrados definidos con acciones medibles).*

| Phase | Square | Current state | Plan |
|---|---|---|---|
| **BEFORE** | **1. Target Market** | Definido (Uruguay, 18–40, Fútbol/Básquet/Retro) | Segmentar Meta Ads por intereses Fútbol/Básquet/Retro en todo Uruguay (Montevideo + Interior) |
| **BEFORE** | **2. Message** | Definido en `POSITIONING.md` (SB7 + SUCCESs) | Repetir One-Liner Reyes 2027: *"Mirá nuestro catálogo desde cualquier lugar de Uruguay, elegí la tuya para Reyes (6/01/2027) y sumá hasta +10 chances"* |
| **BEFORE** | **3. Media** | Carrusel IG/FB (5 slides) + Meta Ads | Lanzar carrusel orgánico + pauta con UTM (`utm_source`, `utm_campaign=reyes-2027`) apuntando directo a `/sorteo` |
| **DURING** | **4. Capture Leads** | `/sorteo` operativo (ajustando fechas y CRO) | Capturar `Nombre + WhatsApp + Email + favorito` con fricción mínima y `baseParticipantsCount: 0` |
| **DURING** | **5. Nurture** | Sin secuencia documentada | Secuencia 3:1 valor/venta entre registro y 5/01/2027 + anuncio transparente el 6/01 (solo `consentimiento = true`) |
| **DURING** | **6. Convert** | Flujo WhatsApp-first + `OFFER.md` | Activar incentivo 5%/10%/15% OFF en compras > $3.000 UYU el 6–9/01/2027 con fotos reales antes de pagar |
| **AFTER** | **7. Experience** | Envío 19 deptos + fotos reales antes de pagar | Confirmar talle en cm por WhatsApp, enviar foto/video de la prenda despachada y tracking DAC/Mirtrans/Correo |
| **AFTER** | **8. Lifetime Value** | Compra única sin flujo post-venta | Invitar a dejar reseña real (foto/texto) tras recibir el paquete + ofrecer personalización/segunda camiseta para amigos |
| **AFTER** | **9. Referrals** | Link personal `?ref=` en `/sorteo` (+10 chances) | Mantener el loop durante el sorteo y pedir recomendación en grupos de fútbol 5 tras cada entrega exitosa |

## Channels
| Channel | Approach | Owner | Status |
|---|---|---|---|
| **Instagram / Facebook (Carrusel Orgánico + Meta Ads)** | Carrusel de 5 slides orientado a descubrir el catálogo desde cualquier punto de Uruguay y registrarse en `/sorteo` para Reyes (6/01/2027) | Goltex.uy | planned |
| **WhatsApp (Loop Viral + Cierre)** | Botón pre-armado post-registro para compartir link personal en grupos de fútbol 5/amigos + seguimiento y ventas post-sorteo | Goltex.uy | active (optimizando copy) |
| **Email** | Confirmación/aviso de ganador y secuencia de oferta post-sorteo para leads con `consentimiento = true` | Goltex.uy | planned |

## Word-of-Mouth (STEPPS)
*Score STEPPS objetivo: **9 / 10** (subiendo desde 4 / 12 raw → 4 / 10).*

| Lever | Idea | Status |
|---|---|---|
| **Social Currency** | Progreso visible `X / 11 chances` + personalización recordando el equipo/camiseta favorita elegida (`favorito`) | approved (implementar en `SorteoRegistrationCard.tsx`) |
| **Triggers** | Disparador cotidiano sobre el botón de compartir: *"Tip rápido: mandalo al grupo del fútbol 5, básquet o amigos para sumar chances en 1 minuto."* | approved (implementar en `SorteoRegistrationCard.tsx`) |
| **Emotion** | Entusiasmo positivo de arrancar Reyes (6/01/2027) estrenando camiseta elegida del catálogo sin vueltas ni sorteos truchos | approved |
| **Public** | Botón de copiar link listo para pegar en Instagram Stories / DM + aviso claro en Slide 4 del carrusel | approved |
| **Practical Value** | Mensaje pre-armado de WhatsApp en tono cercano uruguayo destacando "sin etiquetar a nadie" y beneficio mutuo (+1 chance al amigo si comparte) | approved (actualizar `buildSorteoWhatsAppShareUrl` en `src/lib/sorteo.ts`) |
| **Stories** | Micro-historia del hincha que manda el link al grupo de amigos y multiplica chances antes del 5/01 | approved |

## Outbound Process
*No aplica (modelo inbound / tráfico IG-FB + cierre por WhatsApp).*

## Referral & Invite Mechanics
- **Mecánica base:** Cada inscripción válida (`Nombre + WhatsApp + Email + Mayor 18`) genera un `referralCode` único (`/sorteo?ref=CODIGO`) y otorga **1 chance base**.
- **Chances extra:** Por cada persona distinta que se registre válidamente usando ese link (`WhatsApp` único y `Email` único, validado contra abusos), quien invitó suma **+1 chance extra** hasta un tope de **10 extras** (**11 chances máximas**).
- **Mensaje pre-armado de WhatsApp (`buildSorteoWhatsAppShareUrl`):**
  > "Mirá este sorteo de Goltex.uy para Reyes (6/01): elegís la camiseta que quieras (Fútbol, Básquet o Retro) y te la mandan gratis a todo Uruguay. Te anotás en 30 seg sin etiquetar a nadie. Anotate con mi link y participamos los dos: [URL]"
- **Acciones post-registro en pantalla:**
  1. Botón primario: *"Compartir por WhatsApp (+1 chance)"*.
  2. Botón secundario: *"Copiar mi link personal"* (para IG Stories / DM).
  3. CTA transicional post-registro: *"Explorar todo el catálogo"* (`/catalogo`).

## Nurture Sequences
*Proporción 3:1 valor/entretenimiento vs. venta, enviada únicamente a participantes con `consentimiento = true` (opción de baja inmediata respondiendo "BAJA").*

1. **Inmediato (Pantalla post-registro en `/sorteo`):** Confirmación + barra `X/11` + botón de WhatsApp para sumar chances en el grupo de fútbol 5/amigos.
2. **Día 3–4 post-registro (Valor — Guía rápida de versiones y talles):** Comparativa simple entre Versión Jugador (calce al cuerpo), Hincha (calce clásico) y Retro + invitación a elegir su favorita en `/catalogo` *(sin presión de compra)*.
3. **48 hs antes del cierre (3–4 de enero 2027 — Recordatorio real):** *"Faltan 48 hs para cerrar el Sorteo de Reyes (5/01 23:59). Si querés sumar más chances antes del 6/01, todavía podés compartir tu link personal."*
4. **Día de Reyes (6 de enero de 2027 — Anuncio + Conversión):** Comunicación pública del ganador en `@goltex.uy` + mensaje directo a no-ganadores agradeciendo la participación y activando su beneficio real (**5% / 10% / 15% OFF** en compras > $3.000 UYU válido por 72 hs, con fotos reales antes de pagar).
5. **Post-entrega (Clientes que compran):** Seguimiento de llegada del paquete + solicitud honesta de reseña/foto real para futuras campañas.
