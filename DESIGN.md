# Design System: Goltex.uy

## 1. Visual Theme & Atmosphere
Un storefront atlético nocturno (**Celeste Night**) con estética editorial uruguaya: sobrio, técnico y enfocado en el producto. La atmósfera combina superficies azul-pizarra profundas de estadio nocturno con tipografía condensada de dorsal y una única familia de acento celeste calibrada.
- **Density:** 5/10 (equilibrado para escaneo rápido de catálogo y compra directa por WhatsApp)
- **Variance:** 7/10 (layouts asimétricos y editoriales en Home; grillas estructuradas en Catálogo)
- **Motion:** 6/10 (física spring contenida, transiciones exclusivas en `transform` y `opacity`, respeto estricto a `prefers-reduced-motion`)

## 2. Color Palette & Roles
- **Deep Stadium Navy (`#081423`)** — Fondo principal (`--color-background`, `--color-surface`). Nunca usar negro puro (`#000000`).
- **Pitch Deep (`#070e18`)** — Superficie de contraste para bandas editoriales y footer (`--color-pitch-deep`).
- **Pitch Card (`#0f1f33`)** — Contenedor de tarjetas de producto y módulos (`--color-pitch-card`).
- **Container High (`#1f2b3a`)** — Superficie elevada para controles activos y modales (`--color-surface-container-high`).
- **Frost Primary Text (`#f5f9ff`)** — Texto principal de alto contraste sobre fondos oscuros (`--color-text-primary`).
- **Slate Secondary (`#9bb2cb`)** — Texto secundario y descripciones legibles WCAG AA (`--color-text-secondary`). Evitar `--color-text-muted` para cuerpo legible.
- **Subtle Pitch Border (`#1e3550`)** — Líneas estructurales de 1px y divisores (`--color-border-subtle`).
- **Celeste Goltex (`#3BA3DE`)** — **Único acento primario** (`--color-primary-container`, `--color-border-active`), calibrado con saturación HSL < 80% (`~72%`) para evitar brillos neón y garantizar contraste AA con `#00283f` / `#f5f9ff`.
- **Soft Sky Highlight (`#8ac7eb`)** — Texto/enlaces de acento sobre superficies oscuras (`--color-primary`).

## 3. Typography Rules
- **Display:** `Barlow Condensed` (`--font-display`) — Títulos en mayúsculas, `tracking-tight`, jerarquía por peso (`700–800`) y escala `clamp()`.
- **Body:** `Plus Jakarta Sans` (`--font-sans`) — Interlineado relajado, máximo `65ch` en bloques de lectura, tamaño mínimo `14px`/`1rem`.
- **Mono:** `JetBrains Mono` (`--font-mono`) — Precios en UYU, códigos de talle, métricas y metadatos técnicos.
- **Banned:** `Inter`, `Roboto`, fuentes genéricas de sistema como display y serifs tradicionales (`Times New Roman`, `Georgia`, `Garamond`).

## 4. Component Stylings
- **Buttons:** Superficie plana o gradiente sutil sin glows neón exteriores. Respuesta táctil al presionar (`active:translate-y-[1px]`). Área táctil mínima de `44px` (`min-h-11`).
- **Cards:** Esquinas moderadas/generosas según jerarquía, borde sutil de `1px` (`border-border-subtle`), sombra teñida al azul profundo (`rgba(3, 15, 29, 0.35)`). Sin bordes neón difusos.
- **Inputs:** Etiqueta explícita arriba, texto de ayuda opcional, error inline debajo. Anillo de foco en acento celeste calibrado.
- **Loaders:** Esqueletos dimensionales con shimmer basado en `transform`/`opacity` que respetan la geometría de Hero, Catálogo y Ficha de Producto. Prohibidos spinners circulares genéricos para carga de página.
- **Empty & Error States:** Mensajes claros con acción de recuperación directa (limpiar filtros o consultar stock por WhatsApp).

## 5. Layout Principles
- CSS Grid como base estructural; prohibido usar cálculos porcentuales frágiles con `calc()`.
- Contenedor máximo `1440px` (`1360px` en bloques de lectura/footer).
- Secciones de altura completa usan `min-h-[100dvh]` — prohibido `h-screen` o `min-h-screen` para evitar saltos en Safari iOS.
- Hero asimétrico (`NuevaHeroStage`) con zonas espaciales limpias: texto y visual nunca se superponen; máximo un CTA primario dominante; sin flechas de scroll ni texto de relleno.
- Prohibidas las filas genéricas de 3 tarjetas iguales (`md:grid-cols-3`) en secciones editoriales: usar grillas asimétricas (2 columnas, bento `7/5` o zig-zag) que colapsan a 1 columna en `< 768px` sin scroll horizontal.

## 6. Motion & Interaction
- Único runtime: `motion/react` (`MotionConfig reducedMotion="user"` en `StoreContext.tsx`) + CSS puro. Prohibido `framer-motion` y `gsap`.
- Física spring por defecto: `stiffness: 100, damping: 20` para transiciones con peso natural.
- Animar exclusivamente `transform` y `opacity`. Nunca animar `top`, `left`, `width` o `height`.

## 7. Anti-Patterns (Banned)
- Cero emojis en la UI de tienda (usar `lucide-react` o tipografía limpia).
- Cero `#000000`, cero glows neón morados/azules, cero acentos con saturación `>= 80%`.
- Cero fuentes `Inter` o serifs genéricos.
- Cero métricas o estadísticas inventadas (`99.98%`, `LABEL // YEAR`).
- Cero clichés de copywriting AI ("Eleva tu estilo", "Sin fisuras", "Próxima generación").
- Cero `h-screen` / `min-h-screen`, cero spinners de página completa, cero filas editoriales de 3 tarjetas iguales.
- Intocable la lógica comercial de `src/lib/commerce.ts` (WhatsApp-first, sin cupones ni cuotas automáticas).
