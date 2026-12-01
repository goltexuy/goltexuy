# Goltex.uy — Tienda Oficial de Camisetas de Fútbol en Uruguay

Aplicación e-commerce full-stack para **Goltex.uy**, tienda uruguaya de camisetas de fútbol: La Celeste, clubes uruguayos (Peñarol, Nacional), ediciones retro históricas y potencias de Europa. Incluye personalización con estampado oficial, envíos a los 19 departamentos, panel de administración, tema global **Dark / Light** y un **Sistema de Diseño interactivo** sincronizado con Figma.

Construida con **Next.js 16 (App Router + Turbopack)**, **React 19**, **TypeScript 5**, **Tailwind CSS 4**, **Framer Motion**, **Prisma 7** y **PostgreSQL**.

---

## Características principales

### Tienda y experiencia de compra
- **Home (`/`)**: Hero interactivo con selector de camisetas destacadas, ticker de equipos, bento de categorías, catálogo destacado, comparador de versiones (`Match Pro` / `Fan Edition`), guía interactiva de talles, estudio de personalización y pruebas sociales.
- **Catálogo (`/catalogo`)**: Búsqueda en tiempo real, filtros por competición, club, edición, talle y precio máximo, con vista en grilla y lista horizontal y **Skeleton Loaders** de carga.
- **Detalle de producto (`/producto/[slug]`)**: Galería, selector de talle (`S`–`XXL`), personalización de dorsal con nombre/número (`+$450 UYU`) y parche de copa (`+$250 UYU`), y productos relacionados.
- **Carrito lateral y Checkout (`/checkout`)**: Persistencia en `localStorage`, barra de progreso hacia envío gratis (`$8.290 UYU`), selección de departamento/localidad y agencia (DAC, Mirtrans, Correo Uruguayo, Pick-Up Pocitos), cupones de descuento y confirmación asistida por WhatsApp.
- **Contacto (`/contacto`)**: Formulario validado con accesibilidad (`aria-invalid` / `aria-describedby`), acceso directo a WhatsApp/correo, copiado rápido y preguntas frecuentes.
- **Panel de Administración (`/admin`)**: Gestión CRUD de productos, galería de imágenes, autocompletado asistido con Gemini (`autofill`) y panel de pedidos.

### Sistema de Diseño y Modern Web (`/design-system`)
- **Living Styleguide interactivo** en `/design-system`, sincronizado 1:1 con la librería oficial en Figma:
  - **Figma Design System**: https://www.figma.com/design/b3UgHXsIcZNDy5YExR2sbo (`97` variables en 3 colecciones, `14` Text Styles, `7` Effect & Liquid Glass Styles, `13` componentes en 4 secciones).
  - **Explorador de Tokens**: Filtrado semántico con resaltado nativo vía **CSS Custom Highlight API** (`CSS.highlights` / `::highlight(token-match)`), visualización dual de valores **Dark / Light** y copiado de variables CSS / clases Tailwind v4.
  - **Workbench de Componentes**: Selector de estados (`Interactivo`, `Loading Skeleton`, `Empty State`, `Form & Error` con `:user-invalid`, `Liquid Glass`) y control de densidad reactiva mediante **Container Style Queries** (`@container style(--density)` con fallback `:where([data-density])`).
- **Tema global Dark / Light (`Floodlit Matchnight` ↔ `Daylight Matchday`)**:
  - Controlado por [`ThemeContext`](src/context/ThemeContext.tsx) usando `useSyncExternalStore` (sincronizado entre pestañas y persistido en `localStorage` bajo `goltex_uy_theme_v1`).
  - Selector Sol/Luna disponible globalmente en el [`Header`](src/components/Header.tsx) y en `/design-system`, con cambio automático de variantes oscuras/claras de [`GoltexLogo`](src/components/GoltexLogo.tsx), `color-scheme` nativo y scrollbar estilizado (`scrollbar-color`, `scrollbar-width: thin`, `prefers-contrast: more` y fallback WebKit).
- **Optimizaciones de plataforma web moderna**:
  - Barra de progreso de lectura en CSS puro (`animation-timeline: scroll(root block)`, 0 JS en scroll).
  - Renderizado diferido *below-the-fold* con `content-visibility: auto` + `contain-intrinsic-size` en Home, Footer y `/design-system`.
  - Alineación óptica en tipografía condensada (`text-box: trim-both / trim-start`, `text-wrap: balance / pretty`).
  - Región única `aria-live="polite"` para anuncios accesibles de validación y estado.
  - Precarga en segundo plano de `/api/products` despriorizada (`priority: 'low'`).

### Cupones de prueba
`GOLTEX10`, `CELESTE10` y `HINCHA` aplican un descuento de `$500 UYU` en el checkout.

---

## Arquitectura y estructura del proyecto

```text
prisma/
  schema.prisma                     # Modelos PostgreSQL: Product, ProductImage, Order
  seed.ts                           # Seed inicial del catálogo
  migrations/                       # Migraciones SQL de Prisma
src/
  app/
    globals.css                     # Tokens @theme (Dark + Light), Liquid Glass y utilidades Modern Web
    layout.tsx                      # Layout raíz: ThemeProvider, StoreProvider, Header, Footer, Scroll Progress
    page.tsx                        # Home (/)
    catalogo/page.tsx               # Catálogo (/catalogo) con CatalogLoadingSkeleton
    producto/[slug]/page.tsx        # Detalle de producto con ProductDetailSkeleton
    checkout/page.tsx               # Carrito y checkout (/checkout)
    contacto/page.tsx               # Atención y contacto (/contacto)
    design-system/page.tsx          # Living Styleguide interactivo (/design-system)
    admin/                          # Panel admin (/admin, /admin/productos/nuevo, /admin/productos/[uid])
    api/                            # Route Handlers REST (products, orders, images, admin/*)
  components/
    Header.tsx                      # Navegación fija, búsqueda expandible y toggle Dark/Light
    Footer.tsx                      # Garantías, enlaces, medios de pago y logo adaptativo
    HomeView.tsx                    # Orquestador de bandas de Home (con content-visibility below-the-fold)
    CatalogView.tsx                 # Filtros, ordenamiento y grilla/lista de catálogo
    ProductCard.tsx                 # Tarjeta de camiseta (variantes Home, Catalog Grid y Catalog List)
    ProductDetailView.tsx           # Ficha completa + personalizador de dorsal/parche
    CheckoutView.tsx                # Flujo de checkout y generación de pedido
    ContactView.tsx                 # Formulario accesible y FAQs
    CartDrawer.tsx                  # Carrito deslizable lateral
    GoltexLogo.tsx                  # Emblema circular/horizontal con variantes dark, light y mono
    nueva/                          # Secciones de portada (HeroStage, CategoryBento, SizeGuide, etc.)
    design-system/                  # DesignSystemThemeShell, MotionPrimitives, TokenExplorer, ComponentWorkbench
    admin/                          # AdminDashboard, AdminOrdersPanel, AdminProductForm, NuevasImagePicker
  context/
    ThemeContext.tsx                # Estado global Dark/Light (useSyncExternalStore) + aria-live polite
    StoreContext.tsx                # Carrito, favoritos, vistos recientemente, envío, cupones y totales
  data/
    design-system-manifest.ts       # Manifiesto tipado de tokens Dark/Light y nodos de Figma
  lib/
    catalog.ts, products.ts, orders.ts, prisma.ts, commerce.ts, cart.ts, motion.ts, ...
.stitch/
  DESIGN.md                         # Especificación de identidad visual Floodlit Matchnight
public/
  logos/                            # Activos WebP circulares y horizontales (dark, light, mono)
  nuevas/, portadas/, images/       # Fotografías y recursos gráficos de camisetas
```

---

## Endpoints de API

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/products` | Lista los productos activos del catálogo. |
| `POST` | `/api/orders` | Crea un nuevo pedido / consulta desde el checkout. |
| `GET` | `/api/images/[id]` | Sirve imágenes binarias almacenadas en `ProductImage`. |
| `GET` / `POST` | `/api/admin/products` | Listado completo y alta de productos en administración. |
| `GET` / `PATCH` / `DELETE` | `/api/admin/products/[uid]` | Consulta, edición y baja de un producto por `uid`. |
| `POST` | `/api/admin/products/autofill` | Completa metadatos de producto usando `@google/genai`. |
| `GET` | `/api/admin/orders` | Listado de pedidos en el panel de administración. |
| `PATCH` / `DELETE` | `/api/admin/orders/[id]` | Actualiza estado o elimina un pedido. |
| `GET` / `POST` | `/api/admin/images` | Lista y sube recursos de imagen para el catálogo. |

---

## Requisitos

- **Node.js** `20.19+` (recomendado `22.12+` o `24+` para compatibilidad con Prisma 7)
- **pnpm** `10+` (gestor de paquetes configurado en [`pnpm-lock.yaml`](pnpm-lock.yaml))
- **PostgreSQL** (opcional si trabajás solo con rutas estáticas; requerido para catálogo persistente y `/admin`)

---

## Puesta en marcha

```bash
# 1. Instalar dependencias
pnpm install

# 2. Configurar variables de entorno
cp .env.example .env.local

# 3. (Opcional) Ejecutar migraciones y seed de Prisma si usás PostgreSQL local
pnpm exec prisma migrate dev
pnpm exec tsx prisma/seed.ts

# 4. Iniciar servidor de desarrollo
pnpm dev
```

La aplicación queda disponible en:
- **Tienda**: http://localhost:3000
- **Sistema de Diseño (Dark / Light)**: http://localhost:3000/design-system
- **Catálogo**: http://localhost:3000/catalogo
- **Contacto**: http://localhost:3000/contacto
- **Checkout**: http://localhost:3000/checkout
- **Admin**: http://localhost:3000/admin

### Scripts disponibles

| Comando | Descripción |
| :--- | :--- |
| `pnpm dev` | Inicia Next.js 16 en modo desarrollo (Turbopack). |
| `pnpm build` | Compila el build de producción. |
| `pnpm start` | Sirve el build de producción. |
| `pnpm lint` | Ejecuta ESLint 9 sobre el proyecto. |
| `pnpm exec tsc --noEmit` | Verifica tipado estricto con TypeScript. |
| `pnpm clean` | Limpia la carpeta `.next`. |

---

## Variables de entorno

Definidas en [`.env.example`](.env.example) y utilizadas en `src/lib/` / `prisma.config.ts`:

| Variable | Descripción |
| :--- | :--- |
| `DATABASE_URL` | Cadena de conexión a PostgreSQL para Prisma 7 (`@prisma/adapter-pg`). |
| `GEMINI_API_KEY` | Clave de Google Gemini API utilizada por `/api/admin/products/autofill`. |
| `APP_URL` | URL pública base de la aplicación para enlaces absolutos y callbacks. |

---

## Notas técnicas

- **Persistencia en cliente**:
  - Carrito, favoritos y preferencias de envío: `goltex_uy_store_v1` y `goltex_uy_recently_viewed_v1` (`localStorage`).
  - Esquema de color global (`dark` / `light`): `goltex_uy_theme_v1` (`localStorage`).
- **Tipografías**: Cargadas con `next/font/google` en [`src/app/layout.tsx`](src/app/layout.tsx) (`Barlow Condensed`, `Plus Jakarta Sans`, `Space Grotesk`, `Permanent Marker`, `Bebas Neue` y `JetBrains Mono`).
- **Precios**: Expresados en Pesos Uruguayos (`UYU`) con formato tabular (`tabular-nums`).
- **Imágenes remotas**: Configuradas en [`next.config.ts`](next.config.ts).
