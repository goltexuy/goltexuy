# Guía de contribución para Goltex.uy

Esta guía describe el flujo de trabajo para desarrolladores que proponen cambios en el código o la documentación de **Goltex.uy**. Explica cómo preparar tu rama, validar los controles de calidad y abrir un pull request; no cubre la configuración inicial del entorno local (consultá [README.md](README.md)) ni las reglas detalladas de dominio comercial (consultá [GLOSSARY.md](GLOSSARY.md)).

## Antes de empezar

Verificá que cumplís con estos requisitos antes de abrir una rama de trabajo:

- Tenés el entorno local instalado y funcionando según [README.md](README.md).
- Conocés las convenciones de React 19, Prisma, accesibilidad y seguridad definidas en [AGENTS.md](AGENTS.md).
- Tenés `pnpm` disponible en tu terminal.

## Flujo para enviar un cambio

Para preparar y validar un cambio antes de integrarlo, seguí estos pasos:

1. Creá una rama descriptiva desde la rama principal actualizada.
2. Implementá los cambios manteniendo el alcance acotado y sin modificar archivos `.env*` reales ni migraciones ya aplicadas en `prisma/migrations/`.
3. Si modificaste `prisma/schema.prisma`, validá el esquema antes de generar o migrar:

   ```bash
   pnpm exec prisma validate
   ```

4. Detené `pnpm dev` si está corriendo y ejecutá la secuencia completa de verificación:

   ```bash
   pnpm test:gates
   ```

5. Si tu cambio afecta flujos de navegación, checkout, catálogo o administración, ejecutá también las pruebas end-to-end:

   ```bash
   pnpm test:e2e
   ```

6. Confirmá que todos los controles terminaron sin errores antes de hacer commit y abrir el pull request.

## Controles de calidad

El comando `pnpm test:gates` ejecuta las siguientes verificaciones en orden estricto:

| Control | Comando | Qué verifica |
| :--- | :--- | :--- |
| Tipado | `pnpm typecheck` | Compilación estricta de TypeScript (`tsc --noEmit --incremental false`). |
| Pruebas unitarias | `pnpm test` | Suite de Vitest en modo no interactivo. |
| Linter | `pnpm lint` | Reglas de ESLint 10 y React 19 definidas en [`eslint.config.mjs`](eslint.config.mjs). |
| Build de producción | `pnpm build` | Compilación completa de Next.js 16 (`next build`). |

## Qué sigue

- Revisá los términos del negocio en [GLOSSARY.md](GLOSSARY.md) si agregás textos orientados al cliente.
- Registrá cambios visibles para el equipo o para usuarios en [CHANGELOG.md](CHANGELOG.md) bajo la sección `Unreleased`.
