# Goltex.uy — Tienda de Camisetas de Fútbol

Frontend de e-commerce para **Goltex.uy**, una tienda uruguaya de camisetas de fútbol: La Celeste, clubes uruguayos (Peñarol, Nacional), ediciones retro y clubes de Europa. Las camisetas se pueden personalizar con estampado oficial y hay envíos a los 19 departamentos.

Está hecho con **Next.js 15 (App Router)**, **React 19**, **TypeScript** y **Tailwind CSS 4**.

> [!NOTE]
> Es una demo solo de frontend. El catálogo está en código ([`lib/catalog.ts`](lib/catalog.ts)) y el carrito se guarda en `localStorage`. No hay backend, pasarela de pago ni base de datos.

## Funcionalidades

- **Home** con categorías destacadas (La Celeste, Fútbol Uruguayo, Internacionales, Retro).
- **Catálogo** con búsqueda y filtros por competición, edición y talle.
- **Detalle de producto** (`/producto/[slug]`) con galería, especificaciones, reseñas y selector de talle y versión (Match Pro / Fan Edition).
- **Personalización**: dorsal con nombre y número (+$450 UYU) y parche de copa (+$250 UYU).
- **Carrito lateral**: cambiar cantidades, "guardar para después", editar el estampado y ver una barra de progreso hacia el envío gratis (desde $8.290 UYU).
- **Checkout**: departamento y localidad, método de envío (DAC Express, Pick-Up Pocitos, Correo Uruguayo), cupones de descuento y envoltorio de regalo.
- **Favoritos** y **vistos recientemente**, que se guardan entre sesiones.

### Cupones de prueba

`GOLTEX10`, `CELESTE10` y `HINCHA` restan $500 UYU.

## Requisitos

- Node.js 20 o superior
- npm (u otro gestor compatible)

## Puesta en marcha

```bash
npm install
cp .env.example .env.local   # opcional, ver más abajo
npm run dev
```

La app queda en http://localhost:3000.

### Scripts

| Comando         | Qué hace                                 |
| --------------- | ---------------------------------------- |
| `npm run dev`   | Servidor de desarrollo                   |
| `npm run build` | Build de producción (`output: standalone`) |
| `npm run start` | Sirve el build de producción             |
| `npm run lint`  | Corre ESLint                             |
| `npm run clean` | Borra los artefactos de build de Next    |

## Variables de entorno

Definidas en [`.env.example`](.env.example):

| Variable         | Descripción                                                                 |
| ---------------- | --------------------------------------------------------------------------- |
| `GEMINI_API_KEY` | Clave de la API de Gemini. Viene de la plantilla de AI Studio; hoy ningún código la usa. |
| `APP_URL`        | URL pública de la app, para links absolutos.                       |
| `DISABLE_HMR`    | Si vale `true`, apaga el file watching en desarrollo (lo usa AI Studio).          |

## Estructura del proyecto

```
app/
  layout.tsx              # Layout raíz + StoreProvider
  page.tsx                # Home
  catalogo/page.tsx       # Catálogo
  producto/[slug]/page.tsx# Detalle de producto
  checkout/page.tsx       # Carrito y checkout
components/               # Vistas y UI (Header, Footer, CartDrawer, ProductCard, ...)
context/StoreContext.tsx  # Estado global: carrito, favoritos, envío, cupones, totales
lib/catalog.ts            # Productos, departamentos, reseñas y tipos
lib/utils.ts              # Helpers (cn, etc.)
hooks/use-mobile.ts       # Hook de breakpoint móvil
design/                   # Mockups HTML de referencia y prompt de diseño
public/                   # Recursos estáticos (logo)
```

## Notas técnicas

- **Estado**: todo pasa por `StoreContext` (`useStore()`). Se guarda en `localStorage` bajo las claves `goltex_uy_store_v1` y `goltex_uy_recently_viewed_v1`.
- **Imágenes remotas**: están permitidos `lh3.googleusercontent.com` y `picsum.photos` (ver [`next.config.ts`](next.config.ts)).
- **Precios**: en pesos uruguayos (UYU). Las constantes de envío y personalización están en `StoreContext.tsx`.
- **Origen**: el proyecto se generó como applet de Google AI Studio (ver [`metadata.json`](metadata.json)).
