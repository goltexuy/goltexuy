# AGENTS.md — Goltex.uy

Guía operativa y contexto base del repositorio para agentes de código, especificación y testing.

## 1. Stack Tecnológico y Dependencias Clave

- **Manejador de paquetes:** `pnpm` (`pnpm-lock.yaml`, `pnpm-workspace.yaml`).
- **Framework:** Next.js `16.5.0` (App Router, Turbopack, `output: 'standalone'`).
- **UI / Lenguaje:** React `19.3.1`, TypeScript `6.0.3` (`strict: true`, alias `@/*` → `./src/*`).
- **Estilos y Animación:** Tailwind CSS `v4` (`@tailwindcss/postcss`, tokens en `src/app/globals.css`), `motion` (`15.0.1`), `lucide-react`, `clsx`, `tailwind-merge`, `class-variance-authority`.
- **Base de datos y ORM:** PostgreSQL (`pg`) + Prisma `7.10.1` (`@prisma/client`, `@prisma/adapter-pg`). El cliente generado reside en `src/generated/prisma/` (excluido de ediciones manuales).
- **IA y almacenamiento:** `@google/genai` (autocompletado de fichas en `src/app/api/admin/products/autofill/route.ts`), `next-auth` (`5.0.0-beta.32` + `@auth/prisma-adapter`) y `@vercel/blob` (`2.9.0`).

## 2. Comandos de Desarrollo, Compilación y Verificación

| Acción | Comando | Notas |
| :--- | :--- | :--- |
| Desarrollo | `pnpm dev` | Inicia `next dev`. Reiniciar si cambia `next.config.ts`. |
| Build producción | `pnpm build` | Ejecuta `next build`. **No correr mientras `pnpm dev` esté activo.** |
| Typecheck | `pnpm typecheck` | Ejecuta `tsc --noEmit --incremental false` (evita `EPERM` en Windows). |
| Linter | `pnpm lint` | Usa `eslint.config.mjs` (flat config + reglas estrictas de React 19). |
| Tests unitarios | `pnpm test` | Ejecuta Vitest (`vitest run`). |
| Tests E2E | `pnpm test:e2e` | Ejecuta Playwright (`playwright test`, `workers: 1` contra `pnpm start`). |
| Gates completos | `pnpm test:gates` | Corre en secuencia `typecheck`, `test`, `lint` y `build`. |
| Validar Prisma | `pnpm exec prisma validate` | Valida `prisma/schema.prisma` antes de generar/migrar. |

## 3. Estructura de Carpetas y Patrones de Arquitectura

```text
prisma/
  schema.prisma          # Modelos: Product, ProductImage, Order, User, Account, Session,
                         # VerificationToken, PasswordResetToken, Subscriber, GiveawayEntry
  seed.ts                # Carga inicial de catálogo
public/
  logos/01_Circular/     # Emblemas circulares (.webp, 1600x1600)
  logos/02_Horizontal/   # Isotipos horizontales (.webp, 2512x816)
  images/                # Imágenes estáticas y placeholder
src/
  app/                   # Rutas App Router (Server Components por defecto) y API Route Handlers
    page.tsx             # Home principal (renderiza HomeView)
    catalogo/page.tsx    # Catálogo con filtros y búsqueda (?q=, ?comp=)
    producto/[slug]/     # Detalle de camiseta
    checkout/page.tsx    # Flujo de carrito, envío y coordinación WhatsApp
    contacto/page.tsx    # Canal directo WhatsApp/correo, formulario y FAQ
    sorteo/              # Registro al sorteo y bases (/sorteo, /sorteo/bases)
    cuenta/page.tsx      # Panel de cuenta del cliente autenticado
    login/, registro/, recuperar-contrasena/, restablecer-contrasena/  # Flujo de autenticación
    condiciones/, privacidad/  # Páginas legales
    admin/               # Gestión CRUD de productos e imágenes
    api/                 # Endpoints REST (/api/products, /api/orders, /api/auth/*, /api/admin/*, /api/images/[id], /api/blob/[...path], /api/sorteo, /api/subscribers, /api/account)
  components/
    HomeView.tsx         # Orquestador de Home (compone módulos de components/nueva/)
    CatalogView.tsx      # Catálogo (usa patrón key={searchKey} en CatalogViewInner para URL sync)
    ProductCard.tsx      # Tarjeta con variantes home | catalog y grid | list
    JerseyImage.tsx      # Imagen resiliente (usa classifyImageSrc)
    GoltexLogo.tsx       # Fuente única de verdad para logos circular/horizontal
    Header.tsx           # Usa useSyncExternalStore para evitar hydration mismatch con localStorage
    Footer.tsx           # Pie de página con medios de pago y cobertura real
    CartDrawer.tsx       # Carrito lateral
    CheckoutView.tsx     # Checkout en 4 pasos con handoff a WhatsApp
    ContactView.tsx      # Vista cliente de /contacto
    admin/               # AdminDashboard, AdminOrdersPanel, AdminProductForm, NuevasImagePicker
    auth/                # Formularios de acceso, registro, recuperación y AccountDashboard
    catalog/             # Filtros, chips activos, toolbar y paginación de catálogo
    checkout/            # Modales y vista de éxito del checkout
    nueva/               # Secciones modulares compartidas de Home
    sorteo/              # SorteoView, SorteoRegistrationCard y HomeSorteoModal
  context/
    StoreContext.tsx     # Estado cliente persistido en localStorage ('goltex_uy_store_v1')
    ThemeContext.tsx     # Estado de tema cliente
  lib/
    products.ts          # Consultas Prisma para productos activos
    catalog.ts           # Tipos (Product, JerseySize, CompetitionId), formato UYU y datos base
    commerce.ts          # Fuente única de verdad: pagos, agencias, talles, versiones y URLs WhatsApp
    image-utils.ts       # Clasificador compartido classifyImageSrc para next/image
    admin-products.ts    # DTOs y helpers de administración
    prisma.ts            # Instancia PrismaPg
  generated/prisma/      # Código generado por Prisma (no editar)
```

## 4. Convenciones Críticas del Proyecto

1. **Reglas de React 19 y ESLint:**
   - Prohibido llamar `setState` de forma síncrona dentro de `useEffect` (`react-hooks/set-state-in-effect`) o durante el render. Usar estado derivado (ej. `failedSrc === src`), `key` para reiniciar subárboles (`CatalogViewInner`), o `useSyncExternalStore` para lectura segura en cliente (`Header.tsx`).
2. **Resiliencia de `next/image`:**
   - `next.config.ts` define `images.localPatterns` (`/api/images/**`, `/api/blob/**`, `/db-uploads/**`, `/images/**`, `/logos/**`, `/nuevas/**`, `/iconos/**`) y `remotePatterns` (`picsum.photos`, `lh3.googleusercontent.com`, `*.public.blob.vercel-storage.com`).
   - Toda imagen de producto debe pasar por `JerseyImage` usando `classifyImageSrc` de `src/lib/image-utils.ts` para evitar crashes síncronos con hosts no configurados.
3. **Fuente única de verdad de negocio (`src/lib/commerce.ts`):**
   - **Sin cupones ni cuotas automáticas:** Las promociones vigentes se consultan por WhatsApp.
   - **Medios de pago aceptados:** `Transferencia bancaria`, `Mercado Pago`, `Efectivo` (a coordinar según entrega).
   - **Flujo WhatsApp-first:** Primero se confirma stock y talle por WhatsApp (`+598 99 450 202`); recién después se coordina el pago.
4. **Accesibilidad, Motion y Diseño:**
   - Contraste WCAG AA (evitar `text-text-muted` para texto legible sobre superficies oscuras; preferir `text-text-secondary`).
   - Áreas táctiles mínimas de `40x40px` (`min-h-10` / `w-10 h-10`), `scroll-mt-[116px] sm:scroll-mt-[152px]` en secciones ancladas por el header fijo.
   - Motion únicamente sobre `transform` y `opacity` (prohibido animar propiedades de layout), con soporte estricto de `prefers-reduced-motion` y efectos hover/tilt 3D restringidos a `(hover: hover) and (pointer: fine)` (`hover-fine:`).
5. **Límites Intocables y Seguridad:**
   - Prohibido editar archivos `.env*` reales o modificar migraciones ya aplicadas en `prisma/migrations/`.
   - Prohibido exponer PII, secretos o trazas/errores internos de base de datos en respuestas HTTP de `src/app/api/`.
   - Prohibido debilitar o eliminar aserciones en `e2e/` o deshabilitar reglas de ESLint / usar `any` para ocultar errores.

## Agent skills

### Issue tracker

GitHub Issues (`goltexuy/goltexuy_opcion1`) vía `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Spanish triage labels (`por-clasificar`, `falta-info`, `listo-para-agente`, `listo-para-humano`, `no-se-hara`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context (`GLOSSARY.md` + `docs/adr/` at repo root). See `docs/agents/domain.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
