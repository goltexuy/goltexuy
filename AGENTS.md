# AGENTS.md — Goltex.uy

Guía operativa y contexto base del repositorio para agentes de código, especificación y testing.

## 1. Stack Tecnológico y Dependencias Clave

- **Manejador de paquetes:** `pnpm` (`pnpm-lock.yaml`, `pnpm-workspace.yaml`).
- **Framework:** Next.js `16.4.6` (App Router, Turbopack, `output: 'standalone'`).
- **UI / Lenguaje:** React `19.3.1`, TypeScript `5.9.3` (`strict: true`, alias `@/*` → `./src/*`).
- **Estilos y Animación:** Tailwind CSS `v4` (`@tailwindcss/postcss`, tokens en `src/app/globals.css`), `motion` (`12.43.0`), `lucide-react`, `clsx`, `tailwind-merge`, `class-variance-authority`.
- **Base de datos y ORM:** PostgreSQL (`pg`) + Prisma `7.10.1` (`@prisma/client`, `@prisma/adapter-pg`). El cliente generado reside en `src/generated/prisma/` (excluido de ediciones manuales).
- **IA:** `@google/genai` (autocompletado de fichas en `src/app/api/admin/products/autofill/route.ts`).

## 2. Comandos de Desarrollo, Compilación y Verificación

| Acción | Comando | Notas |
| :--- | :--- | :--- |
| Desarrollo | `pnpm dev` | Inicia `next dev`. Reiniciar si cambia `next.config.ts`. |
| Build producción | `pnpm build` | Ejecuta `next build`. |
| Typecheck | `npx tsc --noEmit --incremental false` | Usar `--incremental false` en Windows/sandbox para evitar `EPERM` sobre `tsconfig.tsbuildinfo`. |
| Linter | `pnpm lint` (`eslint .`) | Usa `eslint.config.mjs` (`eslint-config-next` + reglas estrictas de React 19 como `react-hooks/set-state-in-effect`). |
| Formateo | *No configurado* | No hay script de Prettier/Biome en `package.json`; respetar formato existente. |
| Suite de pruebas | *No configurada* | No hay test runner (`vitest`, `jest`, `playwright`) instalado en `package.json`. |

## 3. Estructura de Carpetas y Patrones de Arquitectura

```text
prisma/
  schema.prisma          # Modelos Product y ProductImage (PostgreSQL)
  seed.ts                # Carga inicial de catálogo
public/
  logos/01_Circular/     # Emblemas circulares (.webp, 1600x1600)
  logos/02_Horizontal/   # Isotipos horizontales (.webp, 2512x816)
  images/                # Imágenes estáticas y placeholder
src/
  app/                   # Rutas App Router (Server Components por defecto) y API Route Handlers
    page.tsx             # Home principal (renderiza HomeView)
    nueva/page.tsx       # Home experimental / espejo modular (renderiza NuevaHomeView)
    catalogo/page.tsx    # Catálogo con filtros y búsqueda (?q=, ?comp=)
    producto/[slug]/     # Detalle de camiseta
    checkout/page.tsx    # Flujo de carrito, envío y coordinación WhatsApp
    contacto/page.tsx    # Canal directo WhatsApp/correo, formulario y FAQ
    admin/               # Gestión CRUD de productos e imágenes
    api/                 # Endpoints REST (/api/admin/*, /api/images/[id])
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
    nueva/               # Secciones modulares compartidas entre HomeView y NuevaHomeView
    admin/               # AdminDashboard y AdminProductForm
  context/
    StoreContext.tsx     # Estado cliente persistido en localStorage ('goltex_uy_store_v1')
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
   - `next.config.ts` define `images.localPatterns` (`/api/images/**`, `/db-uploads/**`, `/images/**`, `/logos/**`) y `remotePatterns` (`picsum.photos`, `lh3.googleusercontent.com`).
   - Toda imagen de producto debe pasar por `JerseyImage` / `NuevaJerseyImage` usando `classifyImageSrc` de `src/lib/image-utils.ts` para evitar crashes síncronos con hosts no configurados.
3. **Fuente única de verdad de negocio (`src/lib/commerce.ts`):**
   - **Sin cupones ni cuotas automáticas:** Las promociones vigentes se consultan por WhatsApp.
   - **Medios de pago aceptados:** `Transferencia bancaria`, `Mercado Pago`, `Efectivo` (a coordinar según entrega).
   - **Flujo WhatsApp-first:** Primero se confirma stock y talle por WhatsApp (`+598 99 450 202`); recién después se coordina el pago.
4. **Accesibilidad y Diseño:**
   - Contraste WCAG AA (evitar `text-text-muted` para texto legible sobre superficies oscuras; preferir `text-text-secondary`).
   - Áreas táctiles mínimas de `40x40px` (`min-h-10` / `w-10 h-10`), `prefers-reduced-motion` respetado, y `scroll-mt-[116px] sm:scroll-mt-[152px]` en secciones ancladas por el header fijo.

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
