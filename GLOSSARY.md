# GLOSSARY.md — Glosario de Dominio (Goltex.uy)

Definición de términos de negocio, catálogo, logística y arquitectura usados en Goltex.uy.

## Negocio y Catálogo

- **Goltex.uy:** Tienda online uruguaya de indumentaria y camisetas de fútbol (selecciones, clubes locales, clubes internacionales y reliquias retro).
- **La Celeste:** Selección Uruguaya de Fútbol (`categoryTab: 'la-celeste'`, `competition: 'seleccion-uruguaya'`).
- **UYU:** Pesos Uruguayos. Todos los precios se muestran en UYU mediante `formatUYU` y `formatUYUShort` (`src/lib/catalog.ts`).
- **Versión Jugador (`Match Pro`):** Camiseta de corte entallado en pecho y cintura, tela técnica respirable y escudo termosellado. Recomendación habitual: pedir un talle más si se prefiere holgada.
- **Versión Fan (`Fan Edition`):** Camiseta de calce clásico (similar a una remera cotidiana), tela resistente y escudo bordado.
- **Edición Retro (`Retro Histórica`):** Camisetas históricas de época con cuellos, etiquetas y dorsales conmemorativos.
- **Dorsal / Estampado:** Personalización opcional de nombre y número en la espalda (`DORSAL_PRICE = 450` UYU) o parche de copa (`PATCH_PRICE = 250` UYU).
- **Entrega inmediata (`inStockImmediate`):** Modelos con stock físico disponible en Uruguay para despacho rápido, diferenciados de pedidos por encargo.

## Flujo Comercial, Pagos y Logística

- **Confirmación previa por WhatsApp:** Regla central de compra. Antes de abonar, el cliente confirma stock real, talle y promociones vigentes con Goltex.uy vía WhatsApp (`+598 99 450 202`).
- **Medios de pago aceptados (`PaymentMethodId`):**
  - `transferencia`: Transferencia bancaria (datos compartidos tras confirmar stock).
  - `mercadopago`: Mercado Pago (link enviado por WhatsApp tras confirmar stock y promociones).
  - `efectivo`: Efectivo a coordinar según modalidad de entrega (principalmente retiro o cadetería en Montevideo).
- **Cobertura Montevideo:** Entrega o retiro a coordinar; envíos por cadetería o agencia.
- **Cobertura Interior (19 departamentos):** Despachos a todo el país por **DAC**, **Mirtrans** o **Correo Uruguayo**, compartiendo número de seguimiento y comprobante al salir el paquete.
- **Seguimiento / Comprobante:** Código de rastreo emitido por la agencia de envío y enviado al comprador por WhatsApp.

## Términos Técnicos del Repositorio

- **`StoreContext` (`goltex_uy_store_v1`):** Contexto React cliente que gestiona carrito, guardados, favoritos, historial (`recentlyViewed`), método de envío y departamento/localidad en `localStorage`.
- **`classifyImageSrc`:** Función pura (`src/lib/image-utils.ts`) que determina si una URL es válida y si requiere `unoptimized` en `next/image` para evitar errores de `remotePatterns` o `localPatterns`.
- **`GoltexLogo`:** Componente único de marca (`src/components/GoltexLogo.tsx`) que selecciona la variante `circular` (`01_Circular`) u `horizontal` (`02_Horizontal`) según superficie (`dark` | `light` | `mono`).
- **`NuevaTeamsTicker`:** Carrusel horizontal infinito de productos debajo del Hero (`src/components/nueva/NuevaTeamsTicker.tsx` + `.goltex-ticker` en `globals.css`).
