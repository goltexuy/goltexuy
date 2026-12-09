import { WHATSAPP_DISPLAY } from './commerce';
import type { ExportedSourceFile, PageMigrationExport } from './migration-export';

export type StitchMigrationAgentId =
  | 'design-md'
  | 'enhance-prompt'
  | 'react-vite-dashboard'
  | 'remotion'
  | 'shadcn-ui'
  | 'site-md'
  | 'stitch-loop'
  | 'stitch::code-to-design'
  | 'stitch::extract-design-md'
  | 'stitch::extract-static-html'
  | 'stitch::generate-design'
  | 'stitch::manage-design-system'
  | 'stitch::react-components'
  | 'stitch::react-native'
  | 'stitch::upload-to-stitch'
  | 'taste-design';

export interface StitchMigrationAgentSpec {
  readonly id: StitchMigrationAgentId;
  readonly skillPath: string;
  readonly category: string;
  readonly role: string;
  readonly objective: string;
  readonly enhancePromptPairing: string;
  readonly stitchWorkflow: string;
}

export const STITCH_MIGRATION_AGENTS: readonly StitchMigrationAgentSpec[] = [
  {
    id: 'design-md',
    skillPath: '.agents/skills/design-md/SKILL.md',
    category: 'Design System & Tokens',
    role: 'Arquitecto de sistema de diseño semántico (DESIGN.md)',
    objective:
      'Analizar el código exportado en `docs/migracion/<slug>.json` y las pantallas clonadas en Stitch para sintetizar o validar `DESIGN.md` con descripciones visuales en lenguaje natural y códigos hex exactos de Celeste Night.',
    enhancePromptPairing:
      'Ejecuta `enhance-prompt` para inyectar el bloque `DESIGN SYSTEM (REQUIRED)` unificado antes de generar o refinar cualquier pantalla en Stitch.',
    stitchWorkflow:
      'Adjunta el archivo completo `docs/migracion/<slug>.json` en https://stitch.google.com/ junto con el HTML clonado para asegurar fidelidad cromática, tipográfica y de elevación entre las 15 rutas.',
  },
  {
    id: 'enhance-prompt',
    skillPath: '.agents/skills/enhance-prompt/SKILL.md',
    category: 'Prompt Engineering',
    role: 'Ingeniero principal de prompts para Google Stitch',
    objective:
      'Transformar la especificación de cada ruta en un prompt estructurado con `PLATFORM`, `DESIGN SYSTEM (REQUIRED)` y `PAGE STRUCTURE` numerada que produzca HTML clonado fiel a Goltex.uy.',
    enhancePromptPairing:
      'Actúa como paso obligatorio previo para los 16 agentes, garantizando que ningún agente envíe instrucciones ambiguas ni pierda los tokens Celeste Night.',
    stitchWorkflow:
      'Adjunta el archivo completo `docs/migracion/<slug>.json` en https://stitch.google.com/ y pega el prompt mejorado para generar el HTML clonado exacto de la página.',
  },
  {
    id: 'react-vite-dashboard',
    skillPath: '.agents/skills/react-vite-dashboard/SKILL.md',
    category: 'React + Vite Target',
    role: 'Ingeniero de conversión Stitch a React + Vite con TanStack Query',
    objective:
      'Convertir el HTML clonado obtenido en Stitch a vistas modulares React + Vite (`src/components/`, `src/pages/`, `src/hooks/`) preservando los tokens de `DESIGN.md` y accesibilidad WCAG AA.',
    enhancePromptPairing:
      'Invoca `enhance-prompt` para describir con precisión tablas, grillas, estados de carga y filtros antes de exportar o reconstruir la vista desde Stitch.',
    stitchWorkflow:
      'Parte del archivo completo `docs/migracion/<slug>.json` adjunto en https://stitch.google.com/, genera el HTML clonado y mapea cada bloque semántico a componentes tipados.',
  },
  {
    id: 'remotion',
    skillPath: '.agents/skills/remotion/SKILL.md',
    category: 'Motion & Video Walkthrough',
    role: 'Especialista en videos walkthrough programáticos con Remotion',
    objective:
      'Orquestar las pantallas clonadas y capturas generadas en Stitch en composiciones de video (`ScreenSlide.tsx`, `WalkthroughComposition.tsx`) con transiciones `@remotion/transitions`, zoom con `spring()` y overlays Celeste Night.',
    enhancePromptPairing:
      'Usa `enhance-prompt` para definir escenas, jerarquía de foco visual y textos breves en español uruguayo antes de capturar la pantalla clonada en Stitch.',
    stitchWorkflow:
      'Genera la pantalla clonada en https://stitch.google.com/ adjuntando `docs/migracion/<slug>.json` completo y utiliza sus capturas/HTML como frames clave del recorrido audiovisual.',
  },
  {
    id: 'shadcn-ui',
    skillPath: '.agents/skills/shadcn-ui/SKILL.md',
    category: 'UI Primitives & Accessibility',
    role: 'Especialista en primitivos accesibles shadcn/ui + Tailwind CSS',
    objective:
      'Mapear controles interactivos del HTML clonado (diálogos, selects, drawers, tabs, formularios con `:user-invalid` y focos `#8ac7eb`) a primitivos accesibles con áreas táctiles mínimas de `40x40px`.',
    enhancePromptPairing:
      'Ejecuta `enhance-prompt` especificando nombres exactos de componentes UI (toolbar, drawer, badge, dialog, card grid) sobre el JSON exportado.',
    stitchWorkflow:
      'Adjunta `docs/migracion/<slug>.json` completo en https://stitch.google.com/ para clonar el HTML manteniendo estados interactivos, bordes `rgba(245, 249, 255, 0.09)` y contraste AA.',
  },
  {
    id: 'site-md',
    skillPath: '.agents/skills/site-md/SKILL.md',
    category: 'Architecture & Sitemap',
    role: 'Product Owner y arquitecto de constitución `.stitch/SITE.md`',
    objective:
      'Consolidar la identidad de Goltex.uy, la voz en español uruguayo (`voseo`), el mapa de las 15 rutas públicas y el backlog de migración dentro de `.stitch/SITE.md`.',
    enhancePromptPairing:
      'Aplica `enhance-prompt` para alinear el objetivo de negocio (flujo WhatsApp-first, envíos a los 19 departamentos, cero cupones inventados) con la estructura de cada página.',
    stitchWorkflow:
      'Usa cada `docs/migracion/<slug>.json` completo en https://stitch.google.com/ para verificar que los enlaces entre rutas, el Header fijo y el Footer mantengan coherencia global.',
  },
  {
    id: 'stitch-loop',
    skillPath: '.agents/skills/stitch-loop/SKILL.md',
    category: 'Autonomous Build Loop',
    role: 'Constructor autónomo iterativo con patrón batón (`.stitch/next-prompt.md`)',
    objective:
      'Ejecutar iteraciones sucesivas página por página leyendo `DESIGN.md` y `SITE.md`, generando el HTML clonado en Stitch y actualizando el archivo batón para la siguiente ruta pública.',
    enhancePromptPairing:
      'Emplea `enhance-prompt` para redactar cada `.stitch/next-prompt.md` con frontmatter `page: <slug>`, diseño requerido y estructura numerada sin perder continuidad.',
    stitchWorkflow:
      'Adjunta el archivo completo `docs/migracion/<slug>.json` correspondiente en https://stitch.google.com/ en cada iteración del loop para clonar e integrar la pantalla HTML.',
  },
  {
    id: 'stitch::code-to-design',
    skillPath: '.agents/skills/stitch-code-to-design/SKILL.md',
    category: 'Stitch MCP Pipeline',
    role: 'Orquestador integral código fuente → proyecto Stitch editable',
    objective:
      'Encadenar `extract-static-html`, `extract-design-md` y `upload-to-stitch` usando el árbol autocontenido de `docs/migracion/<slug>.json` para convertir componentes React/Next.js en pantallas Stitch editables.',
    enhancePromptPairing:
      'Invoca `enhance-prompt` antes de cualquier iteración visual posterior sobre la pantalla importada, preservando estructura, assets `public/` y copy real.',
    stitchWorkflow:
      'Adjunta `docs/migracion/<slug>.json` completo en https://stitch.google.com/ para generar o contrastar el HTML clonado y registrarlo bajo la ruta pública exacta.',
  },
  {
    id: 'stitch::extract-design-md',
    skillPath: '.agents/skills/stitch-extract-design-md/SKILL.md',
    category: 'Source Token Extraction',
    role: 'Extractor de sistema de diseño directamente desde código fuente',
    objective:
      'Leer `src/app/globals.css`, `src/app/layout.tsx` y componentes incluidos en `docs/migracion/<slug>.json` (`role !== "generated"`) para extraer tokens `@theme`, fuentes y reglas responsivas sin requerir servidor activo.',
    enhancePromptPairing:
      'Alimenta directamente a `enhance-prompt` con los valores reales extraídos (`#081423`, `#070e18`, `#0f1f33`, `#3ba3de`, `#8ac7eb`, `Barlow Condensed`, `Plus Jakarta Sans`, `JetBrains Mono`).',
    stitchWorkflow:
      'Provee el contexto exacto de tokens para acompañar el archivo completo `docs/migracion/<slug>.json` en https://stitch.google.com/ y lograr un clon HTML sin desviaciones.',
  },
  {
    id: 'stitch::extract-static-html',
    skillPath: '.agents/skills/stitch-extract-static-html/SKILL.md',
    category: 'Static HTML Snapshot',
    role: 'Extractor de HTML estático autocontenido con estilos inlineados',
    objective:
      'Capturar o reconstruir HTML estático con CSS computado e imágenes resueltas para compararlo o subirlo junto al HTML clonado generado en Stitch.',
    enhancePromptPairing:
      'Usa `enhance-prompt` para documentar viewport (`1280x800` desktop y `390x844` móvil), clases de tema `dark` y manejo de barras fijas (`Header` y `MobileBottomNav`).',
    stitchWorkflow:
      'Contrasta el HTML estático de referencia con el HTML clonado producido al adjuntar `docs/migracion/<slug>.json` completo en https://stitch.google.com/.',
  },
  {
    id: 'stitch::generate-design',
    skillPath: '.agents/skills/stitch-generate-design/SKILL.md',
    category: 'Stitch MCP Generation',
    role: 'Generador y editor de pantallas en Stitch MCP (V2/V1)',
    objective:
      'Ejecutar el pipeline de generación y edición de pantallas en Stitch (`conversation_send_message` en `/mcp/v2` o `generate_screen_from_text` en `/mcp/v1`) con estructura clara por secciones.',
    enhancePromptPairing:
      'Aplica `enhance-prompt` para reemplazar términos vagos por vocabulario UI/UX preciso y referenciar `DESIGN.md` como contexto cuando el proyecto Stitch ya lo tiene registrado.',
    stitchWorkflow:
      'Adjunta `docs/migracion/<slug>.json` completo en https://stitch.google.com/ y envía el prompt estructurado para obtener el HTML clonado y variantes responsive.',
  },
  {
    id: 'stitch::manage-design-system',
    skillPath: '.agents/skills/stitch-manage-design-system/SKILL.md',
    category: 'Stitch MCP Design System',
    role: 'Gestor del artefacto `DESIGN_SYSTEM` dentro del canvas de Stitch',
    objective:
      'Crear, actualizar y vincular `DESIGN.md` en Stitch (`file_save` + `canvas_add` con `source_type: "DESIGN_SYSTEM"` en `/mcp/v2` o `create_design_system_from_design_md` en `/mcp/v1`).',
    enhancePromptPairing:
      'Combina `enhance-prompt` con la gestión centralizada de tokens para asegurar que las 15 pantallas clonadas compartan paleta Celeste Night y las 3 fuentes.',
    stitchWorkflow:
      'Registra el sistema de diseño en Stitch antes o junto al adjunto de cada `docs/migracion/<slug>.json` completo en https://stitch.google.com/.',
  },
  {
    id: 'stitch::react-components',
    skillPath: '.agents/skills/stitch-react-components/SKILL.md',
    category: 'HTML to React Components',
    role: 'Ingeniero de refactorización de HTML Stitch a componentes React modulares',
    objective:
      'Transformar o sincronizar el HTML clonado por Stitch en componentes React desacoplados con interfaces `Readonly` `[ComponentName]Props`, hooks aislados y rutas reales en lugar de `href="#"`.',
    enhancePromptPairing:
      'Usa `enhance-prompt` para delimitar límites de componentes (`Header`, `ProductCard`, `Footer`, filtros, drawers) al inspeccionar el JSON de origen.',
    stitchWorkflow:
      'Genera el HTML clonado adjuntando `docs/migracion/<slug>.json` completo en https://stitch.google.com/ y valida que cada bloque resultante conserve paridad modular con `src/components/`.',
  },
  {
    id: 'stitch::react-native',
    skillPath: '.agents/skills/stitch-react-native/SKILL.md',
    category: 'HTML to React Native',
    role: 'Ingeniero móvil de traducción Stitch HTML a React Native',
    objective:
      'Traducir el HTML clonado de Stitch y la paleta Celeste Night a componentes `View`, `Text`, `Pressable`, `FlatList` y `StyleSheet.create()` con `src/theme.ts` y `accessibilityLabel`.',
    enhancePromptPairing:
      'Ejecuta `enhance-prompt` priorizando diseño mobile-first, targets táctiles >= 44px y jerarquía clara de tarjetas `4:5` y CTAs de WhatsApp.',
    stitchWorkflow:
      'Adjunta `docs/migracion/<slug>.json` completo en https://stitch.google.com/ para obtener el HTML clonado y derivar de allí la versión nativa fiel.',
  },
  {
    id: 'stitch::upload-to-stitch',
    skillPath: '.agents/skills/stitch-upload-to-stitch/SKILL.md',
    category: 'Stitch MCP Upload',
    role: 'Especialista de carga de HTML, Markdown y assets a proyectos Stitch',
    objective:
      'Subir el HTML clonado, `DESIGN.md` o documentación de respaldo a Stitch mediante `file_save` + `canvas_add` (`/mcp/v2`) o `upload_to_stitch.py` (`/mcp/v1` o archivos extensos) titulando cada pantalla con su ruta pública.',
    enhancePromptPairing:
      'Empareja con `enhance-prompt` para preparar descripciones y títulos de pantalla precisos (`/` hasta `/sorteo/bases`) antes de subir al canvas.',
    stitchWorkflow:
      'Una vez adjuntado `docs/migracion/<slug>.json` en https://stitch.google.com/ y generado el HTML clonado, publica y organiza la pantalla en el proyecto destino.',
  },
  {
    id: 'taste-design',
    skillPath: '.agents/skills/taste-design/SKILL.md',
    category: 'Anti-Slop Aesthetic QA',
    role: 'Director de calidad estética anti-slop para Google Stitch',
    objective:
      'Auditar los prompts y el HTML clonado para prohibir clichés de IA (fuente `Inter`, negro puro `#000000`, neones púrpuras, métricas inventadas, copy genérico o grillas forzadas), protegiendo la estética Celeste Night de Goltex.uy.',
    enhancePromptPairing:
      'Refuerza `enhance-prompt` añadiendo reglas explícitas de "NUNCA HACER" y exigiendo copy auténtico `es-UY` + métricas reales sin inventos.',
    stitchWorkflow:
      'Acompaña la carga de `docs/migracion/<slug>.json` completo en https://stitch.google.com/ para garantizar que el HTML clonado luzca diseñado artesanalmente y no genérico.',
  },
] as const;

interface RoutePromptProfile {
  readonly title: string;
  readonly pageType: string;
  readonly purpose: string;
  readonly keySections: readonly string[];
  readonly domainNotes: string;
}

const ROUTE_PROMPT_PROFILES: Readonly<Record<string, RoutePromptProfile>> = {
  home: {
    title: 'Portada principal de la tienda',
    pageType: 'Landing storefront e-commerce deportiva',
    purpose:
      'Presentar la propuesta de valor de Goltex.uy ("LA PASIÓN SE LLEVA PUESTA"), destacar camisetas en stock, explicar versiones y guiar hacia catálogo y WhatsApp.',
    keySections: [
      'Header fijo superior (`68px`) con logo circular/horizontal en `/logos/...`, buscador, acceso a cuenta, favoritos y carrito + barra móvil inferior (`MobileBottomNav`) en `< 640px`.',
      'Hero Stage con titular en `Barlow Condensed` uppercase, escenario 3D/elevado de camiseta destacada (`aspect-[4/5]`), CTAs `.btn-shop-glow` y `.btn-explore-glow`.',
      'Franja de garantías y ticker horizontal de cobertura a los 19 departamentos y envíos por DAC, Mirtrans y Correo Uruguayo.',
      'Grilla de categorías y productos destacados (`ProductCard` 4:5 sobre `#030f1d` y card `#0f1f33`), comparativa de Versiones (Jugador / Hincha / Retro), Guía de Talles interactiva (`S`, `M`, `L`, `XL`), Preguntas Frecuentes y Footer.',
    ],
    domainNotes:
      'Conservar copy en español uruguayo (`voseo`), enlaces reales a `/catalogo`, `/producto/[slug]`, `/sorteo`, `/contacto` y contacto directo por WhatsApp.',
  },
  catalogo: {
    title: 'Catálogo filtrable de camisetas',
    pageType: 'Página de catálogo y búsqueda e-commerce',
    purpose:
      'Permitir explorar, filtrar y buscar todas las camisetas activas por competencia, categoría, colección (`retro`, etc.) y ordenamiento en vista grilla o lista.',
    keySections: [
      'Header fijo + barra de búsqueda sincronizada con query params (`?q=`, `?comp=`).',
      'Panel/barra de filtros por competencia, categoría, talle y colección con chips accesibles (`min-h-10`) y selector de vista grilla/lista.',
      'Grilla responsive de `ProductCard` (`1` col móvil, `2` cols tablet, `3–4` cols desktop) con precios en UYU usando `JetBrains Mono` / `tabular-nums`, badge Gold Edition `#fbbf24` y favorito `#ff4d6d`.',
      'Estado vacío accionable con enlace de consulta por WhatsApp (`WHATSAPP_DISPLAY`) para pedidos por encargo + Footer.',
    ],
    domainNotes:
      'Mantener los filtros y tarjetas exactamente como en `CatalogView` y `ProductCard`, sin inventar cupones ni cuotas automáticas.',
  },
  checkout: {
    title: 'Checkout y coordinación de pedido por WhatsApp',
    pageType: 'Flujo checkout e-commerce en 4 pasos',
    purpose:
      'Guiar al comprador para revisar su carrito, elegir departamento/localidad y agencia de envío (`DAC`, `Mirtrans`, `Correo Uruguayo`), seleccionar medio de pago y enviar el pedido a WhatsApp.',
    keySections: [
      'Cabecera simplificada del flujo de compra (sin `MobileBottomNav`) y barra de progreso en 4 pasos.',
      'Columna principal (`lg:col-span-8`): resumen de ítems, datos de contacto/entrega por los 19 departamentos, selección de agencia y medios de pago (`Transferencia bancaria`, `Mercado Pago`, `Efectivo`).',
      'Columna lateral sticky (`lg:col-span-4`): resumen económico en `tabular-nums`, nota de flujo WhatsApp-first y botón principal de confirmación hacia WhatsApp (`WHATSAPP_DISPLAY`).',
    ],
    domainNotes:
      'Respetar estrictamente el flujo WhatsApp-first: primero se confirma stock y talle por WhatsApp, recién después se coordina el pago. Prohibido agregar inputs de cupones o calculadoras de cuotas.',
  },
  condiciones: {
    title: 'Condiciones de compra y envíos',
    pageType: 'Página informativa legal/comercial',
    purpose:
      'Detallar de forma clara y legible las condiciones de reserva, verificación por fotos reales, cambios de talle, personalizaciones y envíos a todo Uruguay.',
    keySections: [
      'Header fijo + encabezado editorial con título en `Barlow Condensed` y subtítulo en `Plus Jakarta Sans`.',
      'Bloques o tarjetas `.ds-card-surface` (`#0f1f33`) con reglas tipográficas de lectura cómoda (`#d7e3f8` y `#9bb2cb`, nunca texto ilegible) cubriendo stock, envíos y garantías.',
      'Bloque de contacto directo a WhatsApp (`WHATSAPP_DISPLAY`) para dudas previas a la compra + Footer.',
    ],
    domainNotes:
      'Priorizar legibilidad WCAG AA sobre fondo `#081423` y tarjetas `#0f1f33`, manteniendo el copy comercial real del repositorio.',
  },
  contacto: {
    title: 'Contacto directo y atención por WhatsApp',
    pageType: 'Página de contacto y soporte al cliente',
    purpose:
      'Facilitar la consulta rápida por WhatsApp (`WHATSAPP_DISPLAY`) o correo (`goltexuy@gmail.com`) según motivo y zona (`Montevideo` / `Interior`), junto a preguntas frecuentes.',
    keySections: [
      'Header fijo + bloque introductorio con canales directos de atención (WhatsApp y email) en tarjetas `#0f1f33`.',
      'Formulario accesible (`.ds-field-group`) con nombre, motivo (`Stock y talle`, `Pedido por encargo`, `Estampado / dorsal`, `Cambio de talle`, `Otro`), zona y mensaje (`text-base` en móvil).',
      'Acordeón o grilla de Preguntas Frecuentes (`FAQ_ITEMS`) y Footer completo.',
    ],
    domainNotes:
      'Conservar las opciones reales de `CONTACT_SUBJECTS` y el número `WHATSAPP_DISPLAY` desde `src/lib/commerce.ts`.',
  },
  cuenta: {
    title: 'Panel de cuenta del cliente',
    pageType: 'Área privada de usuario autenticado',
    purpose:
      'Permitir al cliente consultar sus datos de perfil, camisetas guardadas en favoritos y estado o historial de pedidos realizados.',
    keySections: [
      'Header fijo + navegación interna de secciones de cuenta (Perfil, Pedidos, Favoritos) con controles táctiles `min-h-10`.',
      'Tarjetas resumen en `#0f1f33` con códigos de pedido y montos UYU en `JetBrains Mono` `tabular-nums` y estados semánticos.',
      'Estados vacíos claros con CTA hacia `/catalogo` y enlace de asistencia por WhatsApp (`WHATSAPP_DISPLAY`) + Footer.',
    ],
    domainNotes:
      'Mantener la estructura exacta de `CuentaView` / componentes de cuenta incluidos en el JSON sin exponer datos internos.',
  },
  login: {
    title: 'Inicio de sesión de clientes',
    pageType: 'Página de autenticación (Login)',
    purpose:
      'Ofrecer acceso rápido y confiable a la cuenta del cliente mediante email y contraseña o proveedor configurado, con enlaces a registro y recuperación.',
    keySections: [
      'Header fijo (sin `MobileBottomNav` en esta ruta) + contenedor centrado de autenticación.',
      'Tarjeta `.ds-card-surface` (`#0f1f33`) con logo Goltex.uy (`/logos/...`), campos email y contraseña (`min-h-11`, `text-base` en móvil, foco `#8ac7eb`), toggle mostrar contraseña y botón `.btn-shop-glow`.',
      'Enlaces visibles a `/recuperar-contrasena` y `/registro` + Footer.',
    ],
    domainNotes:
      'Conservar validaciones accesibles y estados de error en `#ff385c` con contraste AA.',
  },
  'og-image': {
    title: 'Lienzo Open Graph (1200x630)',
    pageType: 'Vista gráfica Open Graph para previsualización social',
    purpose:
      'Renderizar la composición oficial `1200x630` de Goltex.uy con estética Celeste Night, isotipo local y propuesta de valor para compartir en redes y WhatsApp.',
    keySections: [
      'Lienzo fijo `1200x630` sobre fondo `#081423` / `#070e18` con resplandor celeste sutil.',
      'Logo horizontal/circular oficial desde `/logos/...`, titular de alto impacto en `Barlow Condensed` y detalle visual de indumentaria deportiva.',
      'Cintillo inferior con cobertura Uruguay (19 departamentos) y estética limpia libre de marcas de terceros.',
    ],
    domainNotes:
      'No incorporar logotipos de fabricantes terceros (Nike, Adidas, Puma, Umbro) ni métricas inventadas.',
  },
  privacidad: {
    title: 'Política de privacidad',
    pageType: 'Página informativa legal de privacidad',
    purpose:
      'Explicar de manera transparente cómo Goltex.uy recopila, resguarda y utiliza los datos necesarios para coordinar envíos, sorteos y atención al cliente.',
    keySections: [
      'Header fijo + cabecera de documento con título en `Barlow Condensed`.',
      'Secciones estructuradas sobre superficies `#0f1f33` con jerarquía de subtítulos, listas legibles (`#d7e3f8`) y fechas/canales de contacto reales.',
      'Enlace de contacto directo (`goltexuy@gmail.com` / WhatsApp `WHATSAPP_DISPLAY`) + Footer.',
    ],
    domainNotes:
      'Preservar el contenido legal exacto incluido en `src/app/privacidad/page.tsx`.',
  },
  'producto-slug': {
    title: 'Ficha de detalle de producto (`/producto/[slug]`)',
    pageType: 'Product Detail Page (PDP) e-commerce',
    purpose:
      'Mostrar fotos reales de la camiseta, seleccionar talle (`S`–`XL`), versión (`Jugador` / `Hincha` / `Retro`) y personalización opcional, agregar al carrito o consultar directo por WhatsApp.',
    keySections: [
      'Header fijo + breadcrumb hacia `/catalogo` y galería `4:5` sobre `#030f1d` con miniaturas seleccionables y zoom/vista limpia.',
      'Columna de compra: badges de categoría/edición (`#fbbf24` / `#3ba3de`), título en `Barlow Condensed`, precio UYU en `tabular-nums`, selector de talle (`min-h-10`), opciones de dorsal/parche y Guía de Talles.',
      'CTAs principales (`Agregar al carrito` y `Consultar por WhatsApp` hacia `WHATSAPP_DISPLAY`), barra sticky móvil/tablet sin solapar Footer + productos relacionados y Footer.',
    ],
    domainNotes:
      'No mostrar `MobileBottomNav` en `/producto/*`; asegurar que la barra sticky respete `safe-area-inset-bottom` y el padding del Footer.',
  },
  'recuperar-contrasena': {
    title: 'Recuperar contraseña',
    pageType: 'Formulario de solicitud de restablecimiento de clave',
    purpose:
      'Permitir al usuario solicitar un enlace de recuperación ingresando su correo electrónico registrado.',
    keySections: [
      'Header fijo + tarjeta centrada `.ds-card-surface` (`#0f1f33`) con instrucciones claras en español uruguayo.',
      'Campo email accesible (`text-base`, `min-h-11`), feedback de estado enviado y botón `.btn-shop-glow`.',
      'Enlace de retorno a `/login` y soporte por WhatsApp (`WHATSAPP_DISPLAY`) + Footer.',
    ],
    domainNotes:
      'Mantener mensajes claros sin filtrar información sensible sobre existencia de cuentas.',
  },
  registro: {
    title: 'Registro de nueva cuenta',
    pageType: 'Formulario de alta de cliente',
    purpose:
      'Permitir crear una cuenta en Goltex.uy con validación clara de requisitos de contraseña y acceso posterior a pedidos y favoritos.',
    keySections: [
      'Header fijo (sin `MobileBottomNav`) + tarjeta `.ds-card-surface` (`#0f1f33`) centrada.',
      'Campos de nombre, email y contraseña con reglas visibles (`.ds-password-rules`), estados `:user-invalid` (`#ff385c`) / `:user-valid` (`#4cc38a`) y botón `.btn-shop-glow`.',
      'Enlace hacia `/login` y textos de condiciones/privacidad + Footer.',
    ],
    domainNotes:
      'Conservar las reglas de validación y textos de consentimiento reales del componente de registro.',
  },
  'restablecer-contrasena': {
    title: 'Restablecer contraseña',
    pageType: 'Formulario de confirmación de nueva contraseña',
    purpose:
      'Permitir definir una nueva contraseña válida a partir del token recibido por correo electrónico.',
    keySections: [
      'Header fijo + tarjeta centrada `.ds-card-surface` (`#0f1f33`).',
      'Campos de nueva contraseña y confirmación con validación en tiempo real, botón `.btn-shop-glow` y estado de éxito/token inválido.',
      'Enlace de acceso a `/login` + Footer.',
    ],
    domainNotes:
      'Preservar exactamente el manejo de token por query param y los estados visuales de error/éxito.',
  },
  sorteo: {
    title: 'Landing de campaña Sorteo Goltex.uy',
    pageType: 'Landing promocional y formulario de participación',
    purpose:
      'Presentar el sorteo oficial de Goltex.uy, explicar cómo sumarse gratis y cómo obtener `+10 CHANCES EXTRA`, con formulario de inscripción y enlace a bases.',
    keySections: [
      'Header fijo + hero de campaña (`max-w-[1160px]`) con badge Gold Edition `#fbbf24` (`+10 CHANCES EXTRA`), premio visual y CTA `ANOTARME GRATIS`.',
      'Bloque paso a paso de participación, contador o estado del sorteo con cifras en `tabular-nums` y formulario accesible de inscripción.',
      'Enlace visible a `/sorteo/bases`, preguntas frecuentes del sorteo y Footer.',
    ],
    domainNotes:
      'Usar únicamente las reglas, premios y plazos verificados dentro del archivo fuente de `/sorteo` en el JSON.',
  },
  'sorteo-bases': {
    title: 'Bases y condiciones del sorteo',
    pageType: 'Página legal de bases de sorteo',
    purpose:
      'Documentar de forma transparente los requisitos de participación, vigencia, selección de ganadores y entrega de premios del sorteo Goltex.uy.',
    keySections: [
      'Header fijo + encabezado editorial con enlace de retorno a `/sorteo`.',
      'Cláusulas numeradas sobre superficie `#0f1f33` con contraste AA (`#d7e3f8` / `#9bb2cb`) y fechas/reglas exactas del código fuente.',
      'Bloque de consultas por WhatsApp (`WHATSAPP_DISPLAY`) + Footer.',
    ],
    domainNotes:
      'No inventar ni modificar cláusulas legales ni fechas respecto al contenido exportado en el JSON.',
  },
};

function getRouteProfile(pageExport: PageMigrationExport): RoutePromptProfile {
  const existing = ROUTE_PROMPT_PROFILES[pageExport.slug];
  if (existing) {
    return existing;
  }
  return {
    title: `Página pública ${pageExport.route}`,
    pageType: 'Vista pública del storefront Goltex.uy',
    purpose: `Clonar fielmente la estructura, jerarquía visual y funcionalidad de la ruta ${pageExport.route} definida en ${pageExport.entryFile}.`,
    keySections: [
      'Header fijo superior (`68px`) y navegación móvil (`MobileBottomNav` cuando corresponda según `layoutFiles`).',
      `Contenido principal definido en ${pageExport.entryFile} y sus componentes importados dentro de ${pageExport.outputFile}.`,
      'Footer completo con medios de pago y cobertura a todo Uruguay.',
    ],
    domainNotes:
      'Respetar el español uruguayo (`voseo`), el flujo WhatsApp-first y los assets locales bajo `public/`.',
  };
}

function formatByteSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  if (bytes >= 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${bytes} B`;
}

function summarizeKeyAppFiles(files: readonly ExportedSourceFile[]): string[] {
  return files
    .filter((file) => file.role !== 'generated')
    .slice(0, 10)
    .map((file) => `${file.path} (${file.role})`);
}

function renderDesignSystemGroundingBlock(): string {
  return [
    '### Contexto fijo de diseño y negocio (Goltex.uy — Celeste Night)',
    '',
    '- **Paleta de color (`src/app/globals.css` / `DESIGN.md`):**',
    '  - Fondo principal (`--color-background` / `--color-surface`): `#081423`',
    '  - Superficie profunda (`--color-pitch-deep`, header y drawers): `#070e18`',
    '  - Superficie de tarjetas y modales (`--color-pitch-card`): `#0f1f33` (hover `#142842`, pozo de imagen `#030f1d`, bordes `rgba(245, 249, 255, 0.09)`)',
    '  - Acento celeste primario (`--color-primary-container` para CTAs): `#3ba3de` y acento celeste claro (`--color-primary` para links y foco): `#8ac7eb`',
    '  - Texto primario (`--color-text-primary`): `#f5f9ff`, cuerpo (`--color-on-surface`): `#d7e3f8`, texto secundario WCAG AA (`--color-text-secondary`): `#9bb2cb` (prohibido usar texto apagado de bajo contraste para etiquetas legibles)',
    '  - Semánticos: Gold Edition (`--color-gold-edition`) `#fbbf24`, urgencia/venta (`--color-sale-badge`) `#ff385c` y favorito (`--color-favorite-accent`) `#ff4d6d`',
    '- **Las 3 familias tipográficas obligatorias (`src/app/layout.tsx` y `src/app/globals.css`):**',
    '  1. `Barlow Condensed` (`--font-barlow-condensed` / `--font-display`): titulares, precios destacados, badges deportivos y CTAs uppercase.',
    '  2. `Plus Jakarta Sans` (`--font-plus-jakarta` / `--font-sans`): cuerpo de texto, formularios, navegación y descripciones.',
    '  3. `JetBrains Mono` (`--font-jetbrains-mono` / `--font-mono` + `tabular-nums`): cifras numéricas, precios UYU, códigos de pedido, contadores y teléfonos.',
    '- **Assets estáticos locales (`public/`):** conservar exactamente las rutas relativas referenciadas en el código (`/logos/...`, `/images/...`, `/iconos/...`, `/nuevas/...`), sin sustituirlas por URLs de relleno externas.',
    `- **Flujo de negocio (WhatsApp-first, \`src/lib/commerce.ts\`):** atención directa por WhatsApp en \`${WHATSAPP_DISPLAY}\`, confirmación previa de stock y talle antes de coordinar pago (Transferencia bancaria, Mercado Pago o Efectivo), envíos a los 19 departamentos (DAC, Mirtrans, Correo Uruguayo), español uruguayo natural (\`voseo\`), sin cupones ni calculadoras de cuotas inventadas.`,
    '- **Estrategia de lectura del JSON (`role !== "generated"` vs `role === "generated"`):** extraer toda la UI, estilos, layout, rutas y copy desde las entradas de aplicación donde `role !== "generated"` (`stats.appBytes` / `stats.appFilesCount`). Tratar las entradas finales con `role: "generated"` (`src/generated/prisma/**`, `stats.generatedBytes`) únicamente como contexto de completitud de tipos/esquema Prisma sin renderizarlas como UI.',
  ].join('\n');
}

function renderBasePageClonePrompt(pageExport: PageMigrationExport): string {
  const profile = getRouteProfile(pageExport);
  const keyFiles = summarizeKeyAppFiles(pageExport.files);
  const generatedNote =
    pageExport.stats.generatedFilesCount > 0
      ? `Ignorá para el diseño visual los ${pageExport.stats.generatedFilesCount} archivos finales con \`role: "generated"\` (${formatByteSize(pageExport.stats.generatedBytes)} de cliente Prisma), usándolos solo como contexto de tipos/esquema, y concentrá la extracción de UI en los ${pageExport.stats.appFilesCount} archivos de aplicación (${formatByteSize(pageExport.stats.appBytes)}, \`role !== "generated"\`).`
      : `Extraé toda la UI desde los ${pageExport.stats.appFilesCount} archivos de aplicación (\`role !== "generated"\`, ${formatByteSize(pageExport.stats.appBytes)}).`;

  return [
    `Actuá como especialista en Google Stitch ejecutando la skill \`enhance-prompt\` (\`.agents/skills/enhance-prompt/SKILL.md\`) sobre la ruta pública \`${pageExport.route}\` (${profile.title}) de Goltex.uy.`,
    '',
    `1. **Adjunto obligatorio en \`https://stitch.google.com/\`:** adjuntá el archivo JSON completo \`${pageExport.outputFile}\` (no fragmentos aislados) junto con este prompt mejorado para generar el HTML clonado fiel de \`${pageExport.route}\`.`,
    `2. **Lectura del JSON:** ${generatedNote} Archivos clave de UI/lógica incluidos: ${keyFiles.join(', ')}.`,
    '3. **Sistema de diseño obligatorio (Celeste Night):**',
    '   - Plataforma: Web responsive (`390px` móvil + `768px` tablet + `1280px+` desktop), tema oscuro por defecto (`[data-theme="dark"]`).',
    '   - Colores exactos: fondo `#081423`, superficie profunda `#070e18`, tarjetas `#0f1f33`, acento primario CTA `#3ba3de`, acento links/foco `#8ac7eb`, texto `#f5f9ff` y secundario `#9bb2cb`, edición especial `#fbbf24`, alertas/favoritos `#ff385c` / `#ff4d6d`.',
    '   - Tipografías obligatorias (las 3): `Barlow Condensed` (headings/display/precios), `Plus Jakarta Sans` (body/UI/forms) y `JetBrains Mono` con `tabular-nums` (números, precios UYU, códigos y teléfonos).',
    `   - Assets y dominio: respetá todas las rutas bajo \`public/\` (\`/logos/...\`, \`/images/...\`, \`/iconos/...\`, \`/nuevas/...\`), el idioma \`es-UY\` (\`voseo\`) y el flujo WhatsApp-first hacia \`${WHATSAPP_DISPLAY}\` sin inventar cupones, cuotas ni métricas falsas.`,
    `4. **Estructura requerida de la página (\`${pageExport.entryFile}\` — ${profile.pageType}):**`,
    `   - Objetivo: ${profile.purpose}`,
    ...profile.keySections.map((section, idx) => `   - Sección ${idx + 1}: ${section}`),
    `   - Regla de dominio: ${profile.domainNotes}`,
    '5. **Entregable:** ejecutá primero `enhance-prompt` para producir el prompt refinado en formato `PLATFORM` + `DESIGN SYSTEM (REQUIRED)` + `PAGE STRUCTURE` y luego generá en `https://stitch.google.com/` el HTML clonado completo de `' +
      pageExport.route +
      '` manteniendo áreas táctiles `>= 40x40px`, `prefers-reduced-motion` y fidelidad visual total.',
  ].join('\n');
}

function renderAgentPagePrompt(
  agent: StitchMigrationAgentSpec,
  pageExport: PageMigrationExport,
): string {
  const profile = getRouteProfile(pageExport);

  const lines: string[] = [
    `Ejecutá \`enhance-prompt\` (\`.agents/skills/enhance-prompt/SKILL.md\`) actuando como el agente \`${agent.id}\` (\`${agent.skillPath}\`) para la ruta \`${pageExport.route}\` (${profile.title}) de Goltex.uy.`,
    '',
    `- **Archivo fuente único a adjuntar en \`https://stitch.google.com/\`:** adjuntá el archivo completo \`${pageExport.outputFile}\` (${pageExport.stats.totalFiles} archivos totales: ${pageExport.stats.appFilesCount} de aplicación y ${pageExport.stats.generatedFilesCount} generados de Prisma).`,
    `- **Estrategia de lectura del JSON:** analizá primero los archivos donde \`role !== "generated"\` (${formatByteSize(pageExport.stats.appBytes)}) para extraer JSX, layouts (${pageExport.layoutFiles.join(', ') || 'sin layout'}), estilos (\`src/app/globals.css\`), textos y rutas; tratá las entradas finales \`role: "generated"\` (${formatByteSize(pageExport.stats.generatedBytes)}) únicamente como contexto de completitud de tipos Prisma.`,
    `- **Objetivo específico de \`${agent.id}\`:** ${agent.objective}`,
    `- **Emparejamiento con \`enhance-prompt\`:** ${agent.enhancePromptPairing}`,
    `- **Flujo en \`https://stitch.google.com/\`:** ${agent.stitchWorkflow.replace('<slug>', pageExport.slug)}`,
    `- **Restricciones obligatorias de diseño y negocio:** mantené la paleta Celeste Night (\`#081423\`, \`#070e18\`, \`#0f1f33\`, \`#3ba3de\`, \`#8ac7eb\`, \`#f5f9ff\`, \`#9bb2cb\`, \`#fbbf24\`, \`#ff385c\`/\`#ff4d6d\`), las 3 fuentes (\`Barlow Condensed\`, \`Plus Jakarta Sans\`, \`JetBrains Mono\` con \`tabular-nums\`), los assets locales en \`public/\` (\`/logos/...\`, \`/images/...\`, \`/iconos/...\`, \`/nuevas/...\`), y el flujo WhatsApp-first con \`${WHATSAPP_DISPLAY}\` en español uruguayo (\`voseo\`), sin inventar cupones, cuotas ni estadísticas ficticias.`,
  ];

  return lines.join('\n');
}

function renderAgentCatalogPrompt(
  agent: StitchMigrationAgentSpec,
  exports: readonly PageMigrationExport[],
): string {
  const jsonPathsList = exports.map((item) => `\`${item.outputFile}\` (\`${item.route}\`)`).join(', ');
  const representative = exports[0];
  const exampleJsonPath = representative ? representative.outputFile : 'docs/migracion/home.json';

  return [
    `Actuá como el agente \`${agent.id}\` (\`${agent.skillPath}\`) trabajando en conjunto con \`enhance-prompt\` (\`.agents/skills/enhance-prompt/SKILL.md\`) para migrar el storefront público de Goltex.uy hacia \`https://stitch.google.com/\` y generar el HTML clonado de cada ruta.`,
    '',
    `1. **Entrada completa por página:** tomá como fuente autocontenida los archivos exportados en \`docs/migracion/\`: ${jsonPathsList}.`,
    `2. **Adjunto completo en \`https://stitch.google.com/\`:** por cada página objetivo (por ejemplo adjuntando \`${exampleJsonPath}\` completo), subí o adjuntá el archivo \`.json\` íntegro en \`https://stitch.google.com/\` para que Stitch disponga del \`page.tsx\`, el layout shell (\`src/app/layout.tsx\`), los estilos (\`src/app/globals.css\`) y todos sus módulos locales sin recorrer carpetas manualmente.`,
    `3. **Regla de lectura del JSON:** extraé la UI, jerarquía y copy únicamente desde las entradas con \`role !== "generated"\` (\`stats.appBytes\`) y tratá los archivos finales con \`role: "generated"\` (cliente Prisma) exclusivamente como referencia de tipos/esquema.`,
    `4. **Responsabilidad de \`${agent.id}\` + \`enhance-prompt\`:** ${agent.objective} ${agent.enhancePromptPairing}`,
    `5. **Tokens y marca innegociables:** preservá Celeste Night (\`#081423\`, \`#070e18\`, \`#0f1f33\`, \`#3ba3de\`, \`#8ac7eb\`, \`#f5f9ff\`, \`#9bb2cb\`, \`#fbbf24\`, \`#ff385c\`/\`#ff4d6d\`), las 3 fuentes (\`Barlow Condensed\`, \`Plus Jakarta Sans\`, \`JetBrains Mono\` con \`tabular-nums\`), las rutas locales bajo \`public/\` (\`/logos/...\`, \`/images/...\`, \`/iconos/...\`, \`/nuevas/...\`), y el flujo WhatsApp-first de Goltex.uy (\`${WHATSAPP_DISPLAY}\`, español \`es-UY\`, sin cupones ni cuotas inventadas).`,
  ].join('\n');
}

export function renderMigrationReadme(exports: readonly PageMigrationExport[]): string {
  const totalAppFiles = exports.reduce((sum, item) => sum + item.stats.appFilesCount, 0);
  const totalExports = exports.length;

  const routeRows = exports.map(
    (item) =>
      `| \`${item.route}\` | \`${item.slug}\` | \`${item.entryFile}\` | \`${item.outputFile}\` | ${item.stats.appFilesCount} | ${item.stats.totalFiles} |`,
  );

  const perPageLinks = exports.map(
    (item) => `- [\`${item.route}\` → \`prompts/${item.slug}.md\`](./prompts/${item.slug}.md) (referencia \`${item.outputFile}\`)`,
  );

  const agentsSummary = STITCH_MIGRATION_AGENTS.map(
    (agent, index) => `${index + 1}. **\`${agent.id}\`** (\`${agent.skillPath}\`) — ${agent.role}.`,
  );

  const sections = [
    '# Migración Goltex.uy → Google Stitch (`docs/migracion/`)',
    '',
    `Este directorio contiene la exportación autocontenida de las **${totalExports} páginas públicas** del storefront de Goltex.uy (excluyendo estrictamente \`/admin\` y \`/api\`), lista para adjuntar en [https://stitch.google.com/](https://stitch.google.com/) y ejecutar \`enhance-prompt\` con los 16 agentes configurados.`,
    '',
    '## Estructura del directorio',
    '',
    '- `docs/migracion/<slug>.json`: un único archivo JSON parseable por cada ruta pública `page.tsx` con su cierre transitivo completo (entry, `src/app/layout.tsx`, `src/app/globals.css`, componentes, context, hooks, lib, types y cliente Prisma generado).',
    '- `docs/migracion/README.md`: esta guía operativa, inventario de rutas y estrategia de consumo.',
    '- `docs/migracion/PROMPTS.md`: catálogo maestro con los prompts base por página y los prompts `enhance-prompt` para los 16 agentes.',
    '- `docs/migracion/prompts/<slug>.md`: paquete individual listo para copiar por cada ruta pública, con los 16 agentes pre-completados.',
    '',
    '## Cómo usar los archivos JSON en `https://stitch.google.com/`',
    '',
    '1. Elegí la página a migrar en la tabla inferior y abrí su paquete de prompts en `docs/migracion/prompts/<slug>.md` (o `docs/migracion/PROMPTS.md`).',
    '2. Ingresá a [https://stitch.google.com/](https://stitch.google.com/) y **adjuntá el archivo completo `docs/migracion/<slug>.json`** (sin recortar ni omitir módulos locales).',
    '3. Ejecutá `enhance-prompt` (`.agents/skills/enhance-prompt/SKILL.md`) con el prompt en lenguaje natural correspondiente para generar el HTML clonado fiel a la ruta.',
    '4. Aplicá el agente especializado deseado de la lista de 16 agentes según el paso del flujo (diseño, sistema `DESIGN.md`, loop Stitch, exportación React/Vite/Native, shadcn/ui, Remotion o QA anti-slop).',
    '',
    renderDesignSystemGroundingBlock(),
    '',
    '## Inventario de páginas públicas exportadas',
    '',
    `Total de rutas públicas exportadas: **${totalExports}** (${totalAppFiles} referencias de archivos de aplicación sumadas entre exports; \`/admin\` excluido).`,
    '',
    '| Ruta pública | Slug | Archivo entrada | Archivo JSON completo | Archivos App (`role !== "generated"`) | Total archivos en JSON |',
    '| :--- | :--- | :--- | :--- | ---: | ---: |',
    ...routeRows,
    '',
    '## Prompts individuales por página (`prompts/<slug>.md`)',
    '',
    '- [Catálogo maestro `PROMPTS.md`](./PROMPTS.md)',
    ...perPageLinks,
    '',
    '## Los 16 agentes cubiertos con `enhance-prompt`',
    '',
    ...agentsSummary,
    '',
    '## Regeneración y verificación determinista',
    '',
    '- Regenerar artefactos: `pnpm export:migracion`',
    '- Verificar paridad exacta sin cambios pendientes: `pnpm export:migracion -- --check`',
    '',
  ];

  return sections.join('\n').replace(/\r\n/g, '\n');
}

export function renderPromptsCatalog(exports: readonly PageMigrationExport[]): string {
  const pageSections = exports.flatMap((pageExport, index) => [
    `### ${index + 1}. \`${pageExport.route}\` — \`${pageExport.outputFile}\``,
    '',
    `- **Archivo de entrada:** \`${pageExport.entryFile}\``,
    `- **Archivo JSON completo a adjuntar en \`https://stitch.google.com/\`:** \`${pageExport.outputFile}\``,
    `- **Composición del JSON:** ${pageExport.stats.appFilesCount} archivos de aplicación (${formatByteSize(pageExport.stats.appBytes)}, \`role !== "generated"\`) + ${pageExport.stats.generatedFilesCount} archivos Prisma generados (${formatByteSize(pageExport.stats.generatedBytes)}, \`role: "generated"\`).`,
    `- **Paquete completo de 16 agentes para esta ruta:** [\`prompts/${pageExport.slug}.md\`](./prompts/${pageExport.slug}.md)`,
    '',
    '```markdown',
    renderBasePageClonePrompt(pageExport),
    '```',
    '',
  ]);

  const agentSections = STITCH_MIGRATION_AGENTS.flatMap((agent, index) => [
    `### ${index + 1}. \`${agent.id}\``,
    '',
    `- **Skill:** \`${agent.skillPath}\` (${agent.category})`,
    `- **Rol:** ${agent.role}`,
    `- **Objetivo:** ${agent.objective}`,
    `- **Emparejamiento con \`enhance-prompt\`:** ${agent.enhancePromptPairing}`,
    `- **Flujo con \`https://stitch.google.com/\`:** ${agent.stitchWorkflow}`,
    '',
    '```markdown',
    renderAgentCatalogPrompt(agent, exports),
    '```',
    '',
  ]);

  const lines = [
    '# Catálogo Maestro de Prompts — Goltex.uy (`enhance-prompt` + `https://stitch.google.com/`)',
    '',
    'Este documento reúne los prompts en lenguaje natural listos para usar en [https://stitch.google.com/](https://stitch.google.com/) adjuntando el archivo completo `docs/migracion/<slug>.json` de cada página pública de Goltex.uy, junto con la cobertura `enhance-prompt` de los **16 agentes especificados**.',
    '',
    renderDesignSystemGroundingBlock(),
    '',
    '---',
    '',
    '## Parte 1 — Prompt base `enhance-prompt` + HTML clonado en Stitch por página',
    '',
    ...pageSections,
    '---',
    '',
    '## Parte 2 — Prompts `enhance-prompt` para los 16 agentes especificados',
    '',
    ...agentSections,
  ];

  return lines.join('\n').replace(/\r\n/g, '\n');
}

export function renderPerPagePromptFile(pageExport: PageMigrationExport): string {
  const profile = getRouteProfile(pageExport);
  const keyAppFiles = summarizeKeyAppFiles(pageExport.files);
  const externalDepsPreview =
    pageExport.externalDependencies.length > 0
      ? pageExport.externalDependencies.map((dep) => `\`${dep}\``).join(', ')
      : 'Ninguna';

  const agentSections = STITCH_MIGRATION_AGENTS.flatMap((agent, index) => [
    `### ${index + 1}. Agente \`${agent.id}\``,
    '',
    `- **Skill:** \`${agent.skillPath}\` — ${agent.role}`,
    '',
    '```markdown',
    renderAgentPagePrompt(agent, pageExport),
    '```',
    '',
  ]);

  const lines = [
    `# Prompts Stitch & \`enhance-prompt\` — \`${pageExport.route}\` (\`${pageExport.slug}\`)`,
    '',
    `> ${profile.title} · Paquete generado desde \`${pageExport.outputFile}\` para adjuntar completo en [https://stitch.google.com/](https://stitch.google.com/).`,
    '',
    '## Metadatos del archivo exportado',
    '',
    `- **Ruta pública:** \`${pageExport.route}\``,
    `- **Slug:** \`${pageExport.slug}\``,
    `- **Archivo de entrada:** \`${pageExport.entryFile}\``,
    `- **Archivo JSON completo:** \`${pageExport.outputFile}\``,
    `- **Layouts incluidos:** ${pageExport.layoutFiles.map((layout) => `\`${layout}\``).join(', ') || 'Ninguno'}`,
    `- **Archivos de aplicación (\`role !== "generated"\`):** ${pageExport.stats.appFilesCount} (${formatByteSize(pageExport.stats.appBytes)})`,
    `- **Archivos generados Prisma (\`role: "generated"\`):** ${pageExport.stats.generatedFilesCount} (${formatByteSize(pageExport.stats.generatedBytes)})`,
    `- **Totales en JSON:** ${pageExport.stats.totalFiles} archivos · ${pageExport.stats.totalLines} líneas · ${formatByteSize(pageExport.stats.totalBytes)}`,
    `- **Dependencias externas detectadas:** ${externalDepsPreview}`,
    `- **Archivos clave de UI/lógica en el JSON:** ${keyAppFiles.map((entry) => `\`${entry}\``).join(', ')}`,
    '',
    renderDesignSystemGroundingBlock(),
    '',
    '---',
    '',
    '## Prompt principal (`enhance-prompt` → HTML clonado en `https://stitch.google.com/`)',
    '',
    `Adjuntá el archivo completo \`${pageExport.outputFile}\` en [https://stitch.google.com/](https://stitch.google.com/) y usá este prompt:`,
    '',
    '```markdown',
    renderBasePageClonePrompt(pageExport),
    '```',
    '',
    '---',
    '',
    `## Prompts \`enhance-prompt\` por agente (16 agentes) para \`${pageExport.route}\``,
    '',
    ...agentSections,
  ];

  return lines.join('\n').replace(/\r\n/g, '\n');
}
