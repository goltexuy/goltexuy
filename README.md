# Goltex.uy

Aplicación e-commerce full-stack para la tienda uruguaya de camisetas de fútbol **Goltex.uy**. Esta guía está dirigida a desarrolladores que configuran, mantienen, prueban o despliegan el proyecto; te ayuda a levantar el entorno local, ejecutar los controles de calidad y ubicar cada módulo del código. Para consultar definiciones comerciales y logísticas, consultá [GLOSSARY.md](GLOSSARY.md); para convenciones específicas de agentes de IA, consultá [AGENTS.md](AGENTS.md).

La plataforma funciona con Next.js 16 (App Router y Turbopack), React 19, TypeScript 6, Tailwind CSS 4, Motion 15, Prisma 7, PostgreSQL, Auth.js (`next-auth` v5 beta) y `@google/genai`.

## Requisitos

Antes de instalar el proyecto, verificá que contás con las siguientes herramientas:

- **Node.js `26.x`**: versión configurada en `engines` dentro de [`package.json`](package.json).
- **pnpm**: gestor de paquetes definido en [`pnpm-lock.yaml`](pnpm-lock.yaml).
- **PostgreSQL**: base de datos requerida para el catálogo persistente, autenticación, pedidos, suscriptores, sorteos y `/admin`.

## Puesta en marcha

Para configurar e iniciar el entorno local de desarrollo, seguí estos pasos:

1. Instalá las dependencias del proyecto:

   ```bash
   pnpm install
   ```

2. Copiá la plantilla de variables de entorno a un archivo local `.env` o `.env.local` y completá tus credenciales (consultá la sección de variables de entorno más abajo):

   ```bash
   cp .env.example .env.local
   ```

3. Aplicá las migraciones de Prisma y cargá el catálogo inicial en PostgreSQL:

   ```bash
   pnpm exec prisma migrate dev
   pnpm exec tsx prisma/seed.ts
   ```

4. Iniciá el servidor de desarrollo:

   ```bash
   pnpm dev
   ```

5. Confirmá que la aplicación responde abriendo `http://localhost:3000` en tu navegador y verificando que la portada y `/catalogo` cargan sin errores.

## Rutas principales de la aplicación

La aplicación organiza sus vistas públicas, de cuenta, legales y de administración bajo `src/app/`. Las rutas principales son las siguientes:

| Ruta | Propósito |
| :--- | :--- |
| `/` | Portada con selector de camisetas destacadas, categorías, comparador de versiones (`Match Pro` y `Fan Edition`), guía de talles y pruebas sociales. |
| `/catalogo` | Catálogo con búsqueda en tiempo real y filtros por competición, club, edición, talle y precio máximo. |
| `/producto/[slug]` | Detalle de producto con galería, selector de talle (`S`–`XXL`), personalización de dorsal (`+$450 UYU`) y parche (`+$250 UYU`). |
| `/checkout` | Flujo de carrito, selección de departamento/agencia (DAC, Mirtrans, Correo Uruguayo o retiro) y coordinación de pedido por WhatsApp. |
| `/contacto` | Formulario accesible, accesos directos a WhatsApp y correo, y preguntas frecuentes. |
| `/sorteo` y `/sorteo/bases` | Registro al sorteo vigente y bases legales de participación. |
| `/login`, `/registro`, `/recuperar-contrasena`, `/restablecer-contrasena` | Flujo de autenticación con credenciales o Google OAuth y recuperación de contraseña. |
| `/cuenta` | Panel del cliente autenticado para consultar datos de cuenta y pedidos. |
| `/admin`, `/admin/productos/nuevo`, `/admin/productos/[uid]` | Panel de administración para gestión CRUD de productos, imágenes, pedidos, sorteos y suscriptores. |
| `/condiciones` y `/privacidad` | Términos de uso y política de privacidad. |

## Estructura del proyecto

El código fuente, los esquemas de datos y los activos públicos se distribuyen en los siguientes directorios:

```text
prisma/
  schema.prisma          # Modelos: Product, ProductImage, Order, User, Account, Session,
                         # VerificationToken, PasswordResetToken, Subscriber, GiveawayEntry
  seed.ts                # Carga inicial del catálogo
  migrations/            # Migraciones SQL de Prisma
public/
  logos/                 # Emblemas circulares (01_Circular) y horizontales (02_Horizontal)
  nuevas/, portadas/, images/  # Fotografías y recursos gráficos
src/
  app/                   # Rutas App Router, Server Components y Route Handlers (/api/*)
  components/            # Vistas principales y subdirectorios (admin, auth, catalog, checkout, nueva, sorteo)
  context/               # StoreContext (carrito/favoritos en localStorage) y ThemeContext
  lib/                   # Lógica de dominio, Prisma, catálogo, comercio, imágenes y utilidades
  generated/prisma/      # Cliente generado por Prisma (no editar manualmente)
```

## Endpoints de API

Los Route Handlers bajo `src/app/api/` y `src/app/db-uploads/` exponen los siguientes endpoints:

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/products` | Lista los productos activos del catálogo. |
| `POST` | `/api/orders` | Crea un pedido o consulta desde el checkout. |
| `GET` / `POST` | `/api/sorteo` | Consulta el estado del sorteo y registra participaciones. |
| `POST` | `/api/subscribers` | Registra suscriptores de novedades. |
| `GET` / `PATCH` | `/api/account` | Consulta y actualiza los datos de la cuenta autenticada. |
| `GET` / `POST` | `/api/auth/[...nextauth]` | Maneja sesiones y callbacks de Auth.js (con límite de tasa en credenciales). |
| `POST` | `/api/auth/register` | Registra una nueva cuenta con correo y contraseña. |
| `POST` | `/api/auth/forgot-password` | Genera un token de recuperación de contraseña. |
| `POST` | `/api/auth/reset-password` | Restablece la contraseña usando un token válido. |
| `GET` | `/api/images/[id]` | Sirve imágenes binarias almacenadas en `ProductImage`. |
| `GET` | `/api/blob/[...path]` | Sirve o redirige recursos almacenados en Vercel Blob. |
| `GET` | `/db-uploads/[...path]` | Sirve archivos locales subidos desde administración. |
| `GET` / `POST` | `/api/admin/products` | Lista todos los productos y crea nuevos registros desde `/admin`. |
| `GET` / `PATCH` / `DELETE` | `/api/admin/products/[uid]` | Consulta, edita o elimina un producto por `uid`. |
| `POST` | `/api/admin/products/autofill` | Completa metadatos de producto con `@google/genai`. |
| `POST` | `/api/admin/images` | Sube imágenes de producto con validación de tipo real. |
| `GET` | `/api/admin/orders` | Lista los pedidos en `/admin`. |
| `PATCH` | `/api/admin/orders/[id]` | Actualiza el estado de un pedido. |
| `GET` / `POST` | `/api/admin/sorteo` | Lista participaciones y gestiona el sorteo desde `/admin`. |
| `GET` | `/api/admin/subscribers` | Lista los suscriptores registrados desde `/admin`. |

## Scripts disponibles

Ejecutá los comandos definidos en [`package.json`](package.json) desde la raíz del repositorio:

| Comando | Descripción |
| :--- | :--- |
| `pnpm dev` | Inicia Next.js 16 en modo desarrollo con Turbopack. |
| `pnpm build` | Compila el build de producción (`next build`). No lo ejecutes mientras `pnpm dev` está activo. |
| `pnpm start` | Sirve el build de producción compilado. |
| `pnpm typecheck` | Ejecuta `tsc --noEmit --incremental false` para validar tipos sin errores `EPERM` en Windows. |
| `pnpm lint` | Ejecuta ESLint 10 con la configuración de [`eslint.config.mjs`](eslint.config.mjs). |
| `pnpm test` | Ejecuta las pruebas unitarias con Vitest. |
| `pnpm test:e2e` | Ejecuta las pruebas end-to-end con Playwright. |
| `pnpm test:gates` | Ejecuta en secuencia `typecheck`, `test`, `lint` y `build`. |
| `pnpm clean` | Limpia la carpeta `.next`. |
| `pnpm export:migracion` | Ejecuta `scripts/export-migration.ts` con `tsx`. |

## Variables de entorno

Definí tus variables locales tomando como base [`.env.example`](.env.example). La aplicación utiliza las siguientes variables:

| Variable | Uso |
| :--- | :--- |
| `DATABASE_URL` | Cadena de conexión PostgreSQL usada por Prisma 7 (`@prisma/adapter-pg`). |
| `APP_URL` | URL base pública de la aplicación para enlaces absolutos y metadatos. |
| `AUTH_SECRET` | Clave secreta para firmar sesiones de Auth.js. |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | Credenciales opcionales de Google OAuth (también acepta `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`). |
| `GEMINI_API_KEY` | Clave de Google Gemini API usada en `/api/admin/products/autofill`. |
| `BLOB_READ_WRITE_TOKEN` | Token de Vercel Blob para almacenamiento remoto de imágenes (también acepta `GOLTEX_CAMISETAS_READ_WRITE_TOKEN`). |
| `ENCRYPTION_KEY` | Clave de cifrado utilizada por módulos de servidor. |
| `SORTEO_IP_SALT` | Sal para anonimizar direcciones IP en registros del sorteo. |
| `NEXT_PUBLIC_SORTEO_CLOSE_AT` | Fecha/hora ISO de cierre del sorteo mostrada en el cliente. |
| `ZERNIO_API_KEY` / `ZERNIO_PROFILE_ID` | Credenciales opcionales de seguimiento Zernio. |

## Documentación adicional

Para profundizar en el dominio, la arquitectura o las guías operativas, consultá los siguientes documentos:

- [GLOSSARY.md](GLOSSARY.md): términos comerciales, logísticos y técnicos del proyecto.
- [AGENTS.md](AGENTS.md): reglas de arquitectura, seguridad y flujo de trabajo para agentes.
- [CONTRIBUTING.md](CONTRIBUTING.md): guía para contribuir, ejecutar gates y abrir pull requests.
- [CHANGELOG.md](CHANGELOG.md): registro de cambios por versión.
- [DESIGN.md](DESIGN.md): especificación del sistema visual.
- [STATUS.md](STATUS.md): estado operativo y notas del proyecto.
