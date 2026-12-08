# Design System — Goltex.uy

## Design Direction

La dirección de diseño de **Goltex.uy** ("Celeste Night") integra jerarquía visual (`refactoring-ui`), legibilidad técnica (`web-typography`) y usabilidad centrada en la acción (`design-everyday-things`) sobre el modelo mental real del comprador uruguayo: **ver fotos reales → confirmar talle y stock por WhatsApp → coordinar pago y envío DAC/Mirtrans**.

1. **Elevación por luminosidad y foco sin ruido (Fase 3 — `refactoring-ui`):** Superficies escalonadas en dark mode (`#081423` → `#0f1f33` → `#162942` → `#1d3350`), bordes sutiles `1px`, eliminación de sombras pesadas en cards estáticas, escala estricta `4/8/16/24/32/48/64px`, máximo 1 badge sobre foto en `ProductCard` y jerarquía estricta de 3 niveles de botones con contraste AA verificado (`#031926` sobre `#3ba3de`, `6.3:1`).
2. **Tipografía modular legible y numérica tabular (Fase 4 — `web-typography`):** Pairing `Barlow Condensed` (`500–700`, sin faux-bold `800/900`) para títulos `H1–H3`, `Plus Jakarta Sans` (`16px` base, `65ch`, piso mínimo `12px` prohibiendo `9–11px`) para lectura y UI, y `JetBrains Mono` (`tabular-nums`) obligatorio en todos los precios, teléfonos y códigos de pedido, con resiliencia a zoom 200%.
3. **Signifiers honestos, prevención de errores y reversibilidad (Fase 8 — `design-everyday-things`):** Cero dark patterns o promesas rotas (sin timer ficticio `09:39` ni personalización inalcanzable); correspondencia 1:1 entre etiqueta y acción (`Agregar al carrito` vs `wa.me`); restricciones lógicas en calculador de envíos (19 departamentos) y medios de pago; feedback inline inmediato sin bloqueos silenciosos; y preservación del carrito (`clearCart()` diferido tras handoff real a WhatsApp + `Undo` al eliminar ítems).

## Typography

*Score `web-typography` (Fase 4): **2 / 10** (auditoría inicial; objetivo >= 9/10).*

### Font Pairing y Carga (`src/app/layout.tsx` + `src/app/globals.css`)
- **Display (`--font-display`):** `Barlow Condensed` — pesos `['500', '600', '700']`, `subsets: ['latin']`, `display: 'swap'`. Fallback: `"Barlow Condensed", "Arial Narrow", sans-serif`. Uso exclusivo: `H1`–`H3` y títulos de producto en cards/PDP.
- **Body / UI (`--font-sans`):** `Plus Jakarta Sans` — variable font (`400`–`700`, manteniendo payload total `< 200KB`), `subsets: ['latin']`, `display: 'swap'`. Fallback: `"Plus Jakarta Sans", system-ui, -apple-system, sans-serif`.
- **Mono / Datos (`--font-mono`):** `JetBrains Mono` — pesos `['400', '500', '600']`, `subsets: ['latin']`, `display: 'swap'`. Fallback: `"JetBrains Mono", ui-monospace, monospace`. Uso unificado para **todos los precios** (cards, PDP, `CartDrawer`, `CheckoutView`), subtotales, totales y números de WhatsApp con `tabular-nums`.
- **Regla anti-faux-bold:** Se incorpora el peso `700` real; queda prohibido `font-extrabold` (`800`) y `font-black` (`900`) en cualquier familia.
- **Presupuesto de carga:** <= `200KB` totales en WOFF2 (`latin` subset).

### Escala Tipográfica Modular
| Rol | Familia | Tamaño (Mobile → Desktop) | Peso | Line-height | Tracking / Reglas |
|---|---|---|---|---|---|
| **H1 (Hero / Página)** | `--font-display` | `clamp(2.25rem, 1.5rem + 3vw, 4rem)` (`36px → 64px`) | `700` | `1.1` | `-0.02em`, `text-wrap: balance` |
| **H2 (Sección)** | `--font-display` | `clamp(1.75rem, 1.35rem + 1.5vw, 2.25rem)` (`28px → 36px`) | `600` | `1.15` | `-0.01em`, `text-wrap: balance` |
| **H3 (Card / Subsección)** | `--font-display` | `1.25rem` (`20px`) – `1.5rem` (`24px`) | `600` | `1.2` | `text-wrap: balance` |
| **H4 (Grupo UI)** | `--font-sans` | `1rem` (`16px`) | `600` | `1.35` | `text-wrap: balance` |
| **Body (Lectura)** | `--font-sans` | `1rem` (`16px`, `1.125rem`/`18px` en intro Hero/Sorteo) | `400` | `1.6` | `max-w-prose` (`65ch`), `text-wrap: pretty` |
| **UI / Secondary** | `--font-sans` | `0.875rem` (`14px`) | `400`–`500` | `1.5` | Controles, listas densas y metadata secundaria |
| **Small / Label (Piso mínimo)** | `--font-sans` | `0.75rem` (`12px`) | `500`–`600` | `1.4` | **Prohibido `< 12px` (`9px/10px/11px`) en todo el storefront** |
| **Price / Teléfono / SKU** | `--font-mono` | `1.125rem`–`1.75rem` (`18px–28px` precio) / `0.875rem` (`14px` tel) | `500`–`600` | `1.2` | `font-variant-numeric: tabular-nums` obligatorio |

### Reglas Globales de Legibilidad y Resiliencia
- **`@layer base` en `globals.css`:** `h1, h2, h3, h4 { text-wrap: balance; }` y `p { text-wrap: pretty; }`; eliminar `line-height: 0.88` de `.font-condensed`.
- **Zoom 200%:** Reemplazar `h-16` fija en `Header` por `min-h-16`, eliminar `truncate` en nombres de producto (`ProductCard`/`NuevaHeroStage`) y permitir salto de línea en botones/tabs en viewports estrechos.
- **Links:** Todo enlace en texto o acción terciaria debe distinguirse por `text-primary` y `underline underline-offset-4`.

## Tokens

*Score `refactoring-ui` (Fase 3): **1 / 10** (1 de 8 checks satisfecho en Quick Diagnostic).*

### Superficies Dark Mode ("Celeste Night" — elevación por luminosidad)
- `--color-bg-base`: `#081423` (lienzo principal; unificar divergencia con `#070e18`)
- `--color-surface-sunken`: `#040d18` (inputs y recessed image stages)
- `--color-surface-card`: `#0f1f33` (cards de producto y paneles base)
- `--color-surface-elevated`: `#162942` (hover de cards, tabs activos, controles agrupados)
- `--color-surface-floating`: `#1d3350` (dropdowns, modales, `CartDrawer`)

### Texto y Contraste WCAG AA
- `--color-text-primary`: `#f5f9ff` (~96% blanco, evita halación)
- `--color-text-secondary`: `#9bb2cb` (cuerpo secundario y labels de-enfatizados)
- `--color-text-muted`: `#7b93ad` (actualizado desde `#5f7894` para superar `5.0:1` sobre `#0f1f33` en precios tachados y metadata `12px`)

### Acentos y Semánticos
- **Primario (CTA y foco):** `--color-primary-container: #3ba3de` con texto `--color-on-primary-container: #031926` (~`6.3:1` WCAG AA, reemplaza `#003b57` de ~`4.24:1`); hover `--color-primary: #8ac7eb` con `#031926`.
- **Secundario (Edición / Rating exclusivamente):** `--color-gold-edition: #fbbf24` (solo estrellas y badge de edición especial; prohibido en nombres de liga o barras generales).
- **Semánticos:** `--color-status-valid: #4cc38a`, `--color-status-warning: #f59e0b`, `--color-status-error: #ff5c77` (unifica `sale-badge` y `favorite-accent` en formularios).

### Escala de Espaciado, Bordes y Elevación
- **Escala estricta:** `4px` (`1`), `8px` (`2`), `16px` (`4`), `24px` (`6`), `32px` (`8`), `48px` (`12`), `64px` (`16`). Prohibidos valores intermedios (`6/10/12/14/20/40px`).
- **Cards estáticas:** `shadow-none` + `1px solid rgba(245, 249, 255, 0.09)` + elevación por luminosidad (`#0f1f33` → `#162942`).
- **Flotantes (`CartDrawer`, modales, dropdowns):** `border-subtle` + `shadow-xl` (`0 20px 25px rgba(3, 15, 29, 0.55)`).

## Components

- **Jerarquía de Botones (3 niveles):**
  1. **Primary (Filled):** `bg-primary-container text-on-primary-container hover:bg-primary` — máximo 1 por card o pantalla (`Agregar al carrito`, `Ir al checkout`, `Ver catálogo`).
  2. **Secondary (Surface + Border):** `bg-surface-elevated border border-border-subtle text-text-primary hover:border-primary-container/60` (`Consultar por WhatsApp`, `Calcular`).
  3. **Tertiary (Text-only):** `text-primary hover:text-primary-container` sin fondo ni borde (`Seguir comprando`, `Guía de medidas`, `Editar`).
- **`ProductCard` (poda visual):** máximo **1 badge** sobre la foto (descuento > edición especial), eliminar `<Eye />` redundante en `/catalogo`, mover la línea repetida de medios de pago fuera de cada card; usar `p-4` (`16px`), `gap-4` (`16px`) entre bloques y `gap-2` (`8px`) dentro de bloques.
- **`ProductDetailView` y `CheckoutView`:** labels de formulario y grupo en `text-xs font-medium text-text-secondary` (sin `uppercase` ni `bold`), valores en `text-base font-semibold text-text-primary`, `gap-6` (`24px`) entre secciones, `gap-2` (`8px`) dentro de controles y sin `shadow-md/xl` en cajas estáticas.

## UX Audit Findings

*Score UX Heuristics (Fase 2): **4.0 / 10**. Trunk Test: `/contacto` 6/6, `/catalogo` 5.5/6, `/producto/[slug]` 5/6, `/checkout` 4.5/6, `/sorteo` 4/6.*

| Issue | Heuristic | Severity (0-4) | Fix | Status |
|---|---|---|---|---|
| Timer de reserva ficticio (`09:39` en `CheckoutView.tsx:122,174-180,488-508`) sin reserva real de stock | Dark Pattern / Nielsen #1 (Visibility of System Status) | 3 | Eliminar el countdown artificial y reemplazarlo por el estado real: validación de stock y talle por WhatsApp antes de pagar. | open |
| Personalización dorsal/parches prometida en PDP (`ProductDetailView.tsx:424-428`) pero inalcanzable (`customization: undefined` en `:177`, y `CheckoutView.tsx:654` oculta `Editar` si no viene `dorsalEnabled`) | Nielsen #4 (Consistency & Standards), #7 (Flexibility) | 3 | Habilitar selector de dorsal/parche en PDP o retirar la promesa hasta implementarlo; permitir editar personalización en `/checkout`. | open |
| CTAs duplicados en `CartDrawer.tsx:470-487` ("Finalizar compra ahora" y "Ver Carrito Detallado Completo" ejecutan ambos `goToCheckout()`) | Nielsen #2 (Match System/Real World) / Ley de Krug | 3 | Dejar un único CTA primario (`Ir al checkout`) y un enlace secundario real de cierre/seguir viendo catálogo. | open |
| Escasez y ahorros hardcodeados (`ProductDetailView.tsx:114-116` `savings=500`, `:241-246` stock Pocitos, `:262` `TEMPORADA 2024 / 2025`, `:592-599` "Quedan 4 unidades") | Dark Pattern / Nielsen #1 | 3 | Mostrar solo datos reales de `product` (stock real o confirmación por WhatsApp, temporada real, descuento calculado si existe). | open |
| Etiquetas contradictorias en CTAs (`ProductCard.tsx:182,345` "Comprar" vs `:485` "Agregar"; `ProductDetailView.tsx:643` "COMPRAR Y COORDINAR POR WHATSAPP" redirige a `/checkout`) | Nielsen #4 (Consistency & Standards) | 3 | Estandarizar verbos: "Ver camiseta" en catálogo, "Agregar al carrito" en PDP y "Enviar pedido por WhatsApp" solo cuando abre WhatsApp. | open |
| Falta de indicador "You Are Here" en `Header.tsx:96-105`, `/sorteo` y `/checkout` (Trunk Test falla en breadcrumb y nav activo) | Ley de Krug (Trunk Test) / Nielsen #6 | 2 | Resaltar ruta activa en `Header`, agregar breadcrumb en `/sorteo` y `/producto/[slug]`, e indicar paso actual claro en `/checkout`. | open |
| Iconografía ambigua ("mystery-meat"): `<Eye />` sin label claro e `<Info />`/`<HelpCircle />` decorativos sin tooltip ni acción | Nielsen #2, #6 (Recognition Rather than Recall) | 2 | Acompañar íconos con texto visible o tooltip accesible; remover íconos decorativos que simulan ayuda interactiva. | open |
| Validación silenciosa de envío/reseñas en `ProductDetailView.tsx:190,197` y ausencia de validación de formato CI/teléfono en `CheckoutView.tsx:225-233` | Nielsen #5 (Error Prevention), #9 (Recover from Errors) | 2 | Mostrar feedback inline inmediato junto al campo faltante o inválido (formato CI uruguaya y celular UY) y hacer scroll al primer error. | open |
| Copy técnico impreciso y matemática inconsistente ("Compra 100% Cifrada" en `CartDrawer.tsx:494` y suma de reseñas en `ProductDetailView.tsx:443`) | Nielsen #2, #4 | 2 | Reemplazar por copy honesto ("Pedido coordinado directo por WhatsApp" / "Pago al confirmar stock") y corregir cálculo real de reseñas. | open |
| Color de error inconsistente (`text-favorite-accent` en `ContactView.tsx:333,392`) y stepper deshabilitado en `CheckoutView.tsx:445` sin feedback | Nielsen #4, #9 | 2 | Unificar token semántico de error y explicar por qué un botón/stepper está deshabilitado o permitir volver al paso anterior. | open |
| Ruido verbal en copy ("mantos sagrados", "Armadura Celeste", "Subiendo datos...") que oculta la acción concreta | Ley de Krug (Omit needless words) | 2 | Usar lenguaje directo de tienda uruguaya enfocado en producto, talle, calidad y envío (ver reescrituras Before→After). | open |
| Áreas táctiles menores a `44x44px` (`min-h-9` / `min-h-10`) en botones secundarios e íconos de acción | Accesibilidad táctil / Nielsen #7 | 1 | Elevar objetivos táctiles interactivos a mínimo `44x44px` (`min-h-11` / `h-11 w-11`) especialmente en móvil. | open |

## Microinteraction Inventory

*Score `design-everyday-things` (Fase 8): **3 / 10** (banda `<= 3`; Discoverability `0/2`, Evaluation `1/2`, Error Recovery `0/2`, Mapping `1/2`, Constraints `1/2`).*

| Trigger / Surface | Current Behavior & Flaw | Norman Principle Violated | Redesigned Interaction (Signifier + Feedback + Constraint) |
|---|---|---|---|
| **Selección de talle y vista rápida en Card / PDP** (`ProductCard.tsx:150-194,306-357,447-488`; `ProductDetailView.tsx:301-328,560-590`) | En `ProductCard`, todos los talles se muestran siempre activos (fallback sin estado agotado), botón dice `Comprar` en `/catalogo` y `Agregar` en Home (ambos abren `CartDrawer`), `<Eye />` sin label en `/catalogo`. En PDP, zoom `scale-150` fijo al centro. | **Affordances & Signifiers**, **Mapping**, **Constraints** | Unificar etiqueta (`Ver prenda` en card + `Agregar` explícito), mostrar talles agotados con `disabled` + tachado diagonal, eliminar `<Eye />` redundante y en PDP vincular zoom al puntero (`transform-origin` dinámico) o lightbox con `Esc`. |
| **Añadir al carrito + `CartDrawer`** (`ProductDetailView.tsx:171-185,627-644`; `CartDrawer.tsx:258-316,470-487`; `StoreContext.tsx:243-253`) | En PDP, `AGREGAR AL CARRITO` carece de feedback propio en el botón y `COMPRAR Y COORDINAR POR WHATSAPP` va a `/checkout`. En `CartDrawer`, dos botones ejecutan ambos `goToCheckout()`; `-` en `qty === 1` no está disabled y `<Trash2 />` borra sin `Deshacer`. | **Mapping**, **Feedback**, **Error Recovery** | Feedback inmediato en botón PDP (`Agregada ✓` 1.2s + apertura de `CartDrawer`), conectar CTA secundario real (`Consultar stock por WhatsApp` -> `wa.me`), dejar CTA primario único en `CartDrawer` (`Ir al checkout`) + `Seguir comprando`, deshabilitar `-` en `qty === 1` y toast `Deshacer` (5s) al eliminar ítems. |
| **Calculador de envío** (`ProductDetailView.tsx:187-193,654-689`; `CheckoutView.tsx:852-948`) | En PDP acepta texto libre vacío (falla en silencio en `:190`) o inválido (`"asdf"` -> `"Envíos a ASDF por DAC"`). En `CheckoutView`, permite `Pick-Up Pocitos` o `Efectivo` con departamento del interior. | **Constraints**, **Feedback**, **Conceptual Models** | Reemplazar input libre en PDP por `<select>` con 19 departamentos (`URUGUAY_DEPARTMENTS`) y respuesta inmediata; en `CheckoutView`, condicionar `Pick-Up Pocitos` y `Efectivo` a `department === 'montevideo'` (o explicar requisito previo). |
| **Validación CI/teléfono, timer y handoff WhatsApp** (`CheckoutView.tsx:122,225-233,356,445,488-508`; `CheckoutSuccessView.tsx:96-104`) | Timer ficticio `09:39`; stepper `disabled` sin explicar qué falta; `docCi` y `phone` solo validan `.trim()`; y `handleConfirmOrder()` llama a `clearCart()` (`:356`) **antes** de abrir `wa.me`. | **Error Prevention & Recovery**, **Conceptual Models**, **Feedback** | Eliminar timer `09:39`; validar CI uruguaya y celular UY inline `onBlur` con foco al primer error; explicar requisito al intentar saltar paso; y **diferir `clearCart()`** hasta el clic en `wa.me` / confirmación desde `CheckoutSuccessView` (con botón `Editar pedido`). |
| **Formulario `/sorteo` y modal entrada** (`SorteoRegistrationCard.tsx:113-119,258-266,568-598,708-733`; `HomeSorteoModal.tsx:67-71`) | `HomeSorteoModal` interrumpe `/` al entrar. En `/sorteo`, `suggestEmailTypo` frena submit en silencio (`:262`) sin foco ni `aria-live`, y opt-in comercial es obligatorio. | **Constraints**, **Feedback**, **Discoverability** | Reemplazar modal automático por banner/trigger explícito; dar foco y `aria-live` a sugerencia de typo de email; y hacer opcional el opt-in comercial. |
| **Header, búsqueda y menú móvil** (`Header.tsx:96-105,263-274,323-443`) | `isNavActive` no resalta `/sorteo`, `/checkout` ni `/producto/[slug]`; en móvil, `Por deporte` se mezcla sin jerarquía clara. | **Discoverability**, **Mapping** | Completar `isNavActive` para todas las rutas principales ("You Are Here") y agrupar `Por deporte` bajo subtítulo claro en móvil. |
