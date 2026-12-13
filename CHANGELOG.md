# Changelog

Todos los cambios relevantes de **Goltex.uy** se documentan en este archivo siguiendo el formato de [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).

## [Unreleased]

### Changed

- Actualizá tus referencias locales desde [README.md](README.md) y [AGENTS.md](AGENTS.md): se eliminaron menciones inexistentes a `/design-system` y se alinearon versiones (`Node.js 26.x`, `TypeScript 6`, `Motion 15`, `ESLint 10`), scripts, rutas de aplicación y endpoints reales de `src/app/api/`.
- Si configurás un entorno nuevo, usá la plantilla actualizada de [`.env.example`](.env.example), que ahora incluye `DATABASE_URL`, `AUTH_SECRET` y variables opcionales de OAuth, Vercel Blob y sorteo.

### Added

- Se agregó [CONTRIBUTING.md](CONTRIBUTING.md) con el flujo de contribución y la tabla de controles de calidad (`pnpm test:gates` y `pnpm test:e2e`).
- Se agregó este registro de cambios para documentar entregas y actualizaciones de forma consistente.

## [0.1.0] - 2026-12-13

### Added

- Tienda e-commerce en Next.js 16 (App Router) con portada (`/`), catálogo filtrable (`/catalogo`), detalle de producto con personalización de dorsal y parche (`/producto/[slug]`), checkout asistido por WhatsApp (`/checkout`) y contacto (`/contacto`).
- Sistema de cuentas de usuario (`/login`, `/registro`, `/cuenta`, `/recuperar-contrasena`, `/restablecer-contrasena`) con Auth.js (`next-auth`) y soporte de Google OAuth.
- Módulo de sorteos (`/sorteo`, `/sorteo/bases`) y suscripción de novedades (`/api/subscribers`).
- Panel de administración (`/admin`) para gestión de productos, imágenes, pedidos, sorteos, suscriptores y autocompletado con `@google/genai`.
