# Project Context — Goltex.uy

- **Proyecto y propósito:** Goltex.uy, tienda online de camisetas de fútbol en Uruguay con flujo WhatsApp-first (`+598 99 450 202`) para confirmar stock/talle antes de coordinar pago y envío.
- **Stack tecnológico:** Next.js 16.4.6 (App Router, Turbopack), React 19.3.1, TypeScript 5.9.3 (`strict`), Tailwind CSS v4 (tokens `celeste-night` en `src/app/globals.css`), `lucide-react`, `motion`, PostgreSQL + Prisma 7.10.1, `@google/genai`, `pnpm`.
- **Fase actual:** Storefront y panel `/admin` funcionales; mejora modular y de UX/UI en vistas principales (como `/catalogo`).
- **Restricciones clave:** Prohibido `setState` síncrono en `useEffect` (`react-hooks/set-state-in-effect`); imágenes mediante `JerseyImage` (`classifyImageSrc`); lógica comercial centralizada en `src/lib/commerce.ts`; accesibilidad WCAG AA, áreas táctiles ≥ `40x40px` y soporte `prefers-reduced-motion`.
- **Criterio de "hecho":** Suites automatizadas (`pnpm test`, `pnpm test:e2e`) y gates (`pnpm typecheck`, `pnpm lint`, `pnpm build`) en verde, cumpliendo reglas React 19 y WCAG AA.
