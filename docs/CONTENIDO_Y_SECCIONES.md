# Contenido y Secciones de la Web — GOLTEX.UY (`src/`)

Documentación descriptiva de todo lo que ve e interactúa el usuario al ingresar a **Goltex.uy**, basada en los componentes de `src/app/` y `src/components/`.

---

## 1. Shell Global (presente en toda la navegación)

Definido en `src/app/layout.tsx`:

1. **Barra superior fija (`src/components/Header.tsx`):**
   - **Logo y marca:** Emblema circular de Goltex + texto `GOLTEX.UY` (enlace a `/`).
   - **Menú principal (desktop):** `Inicio` (`/`), `Catálogo` (`/catalogo`), `La Celeste` (`/catalogo?comp=seleccion-uruguaya`), `Clubes` (`/catalogo?comp=auf-clausura`), `Retros` (`/catalogo?comp=retro-clasicas`), `Talles` (`/#guia-talles`), `Contacto` (`/contacto`).
   - **Acciones:** Buscador expandible (redirige a `/catalogo?q=...`), selector de tema **Dark / Light** (*Celeste Night* / *Daylight*), botón de Favoritos (`StoreModals`), botón de Carrito con contador (`CartDrawer`) y menú de usuario (`UserAccountMenu`: `Ingresar` o acceso a `/cuenta`).
   - **Menú hamburguesa (móvil):** Desplegable con scroll interno (`100dvh`), enlaces táctiles (`min-h-11`) y buscador integrado.
2. **Barra de progreso de scroll:** Indicador superior en CSS puro (`ds-scroll-progress`).
3. **Overlays globales (`src/components/StoreOverlays.tsx`):**
   - **Carrito lateral (`CartDrawer.tsx`):** Lista de ítems agregados, barra de progreso hacia envío gratis (`$ 8.290 UYU`), resumen y acceso directo a `/checkout`.
   - **Modales de tienda (`StoreModals.tsx`):** Modal de Favoritos y notificaciones toast.
4. **Barra de navegación inferior móvil (`src/components/MobileBottomNav.tsx`):**
   - Visible solo en móvil (`< sm`) en las vistas principales (se oculta en `/producto/*`, `/checkout`, `/admin`, `/login`, `/registro`, `/recuperar-contrasena`, `/restablecer-contrasena`).
   - 4 accesos: `Inicio`, `Catálogo`, `Carrito` (con badge de cantidad) y `Cuenta` / `Ingresar`.
5. **Pie de página (`src/components/Footer.tsx`):**
   - **Franja de garantías (3 bloques):** Cobertura *Montevideo e Interior* (DAC, Mirtrans, Correo Uruguayo), medios de pago (*Transferencia bancaria*, *Mercado Pago*, *Efectivo a coordinar*) y atención directa por WhatsApp.
   - **Columnas de enlaces:** *Catálogo*, *Cómo comprar*, *Mi Cuenta* y *Atención* (`+598 92 864 559`).
   - **Redes sociales:** WhatsApp (enlace directo), Instagram y Facebook (actualmente enlazan a `/contacto`).
   - **Enlaces legales:** *Política de Privacidad* (`/privacidad`), *Condiciones del Servicio* (`/condiciones`), *Contacto* (`/contacto`) y copyright `© 2026 GOLTEX.uy, Pasión por la Camiseta`.

---

## 2. Página Principal (`/`) — Orden exacto de secciones

Renderizada por `src/app/page.tsx` → `src/components/HomeView.tsx`, en el siguiente orden de arriba hacia abajo:

### 2.1 Hero Principal (`#home` — `NuevaHeroStage.tsx`)
- **Columna izquierda (Copy & CTAs):**
  - Título principal (`<h1>`): **"La pasión se lleva puesta"**.
  - Subtítulo: *"Camisetas de La Celeste, clubes uruguayos, ligas europeas y retros históricas."*
  - **Botones de acción:**
    - Primario: `Explorar colección` (scroll a `#destacados`).
    - Secundario: `Consultar WhatsApp` (abre WhatsApp con consulta de stock y talles).
  - **Prueba social rápida:** Stack de badges (`UY`, `PE`, `NA`, `EU`, `+`) + contador dinámico de modelos con entrega inmediata y total de modelos del catálogo.
- **Columna derecha (Escenario 3D interactivo):**
  - Badge flotante (desktop/tablet): *"Envíos a todo el país — 19 Departamentos — Retros y colección actual"*.
  - Tarjeta con efecto tilt 3D (respetando `prefers-reduced-motion`) que muestra hasta **3 camisetas destacadas**, con píldora de club/edición, imagen central, botón de agregado rápido al carrito y selector entre las 3 destacadas.

### 2.2 Carrusel de Equipos (`NuevaTeamsTicker.tsx`)
- Ticker horizontal continuo con hasta **12 camisetas** que tienen imagen real (club, nombre corto y precio en UYU).
- Cada tarjeta enlaza a `/producto/[slug]` y registra el producto en *Vistos recientemente*.

### 2.3 Bento de Categorías (`#categorias` — `NuevaCategoryBento.tsx`)
- **Columna izquierda (Manifiesto editorial):**
  - Título: **"NO SON SOLO CAMISETAS / ES IDENTIDAD"**.
  - Descripción breve sobre Maracaná, Sudáfrica, Peñarol, Nacional, selecciones y ligas de Europa.
  - Enlace `Ver colección completa` (`/catalogo`) + chips rápidos para categorías secundarias (`Ediciones Retro`, `Shorts & Conjuntos`).
- **Columna derecha (Grilla asimétrica):**
  - Tarjetas visuales para `Selección Uruguaya` (destacada a ancho completo), `Clubes Uruguayos` y `Ligas Europeas`, enlazadas a `/catalogo?comp=...`.

### 2.4 Catálogo Destacado (`#destacados` — `NuevaFeaturedCatalog.tsx`)
- **Encabezado:** **"Elegí la tuya"** con contador total de modelos disponibles.
- **Buscador en vivo:** Input para filtrar por club, jugador o modelo (ej. *"Buscar Peñarol, Valverde, 1950..."*).
- **Tabs de categoría:** `Todos`, `La Celeste`, `Fútbol Uruguayo`, `Internacionales`, `Retro Clásicos`.
- **Grilla de productos:** Muestra hasta **8 tarjetas** (`ProductCard`, variante `home`) con acceso a detalle, talle y carrito.

### 2.5 Guía Interactiva de Talles (`#guia-talles` — `NuevaSizeGuide.tsx`)
- **Calculadora por altura:** Slider interactivo (`1,55 m` a `2,00 m`) que recomienda en vivo el talle ideal (`S`, `M`, `L` o `XL`) y sugiere un talle más si se prefiere calce holgado.
- **Tabla/tarjetas de medidas:** Medidas aproximadas en plano (ancho × largo en cm y altura orientativa) para `S`, `M`, `L` y `XL`, con nota aclaratoria de que por encargo se hacen todos los talles.

### 2.6 Cómo Comprar por WhatsApp (`#como-comprar` — `NuevaWhatsAppOrderSection.tsx`)
- **Flujo en 3 pasos:**
  1. *Elegís modelo y talle*.
  2. *Confirmamos stock y precio* (fotos reales, medidas y medios de pago: transferencia, Mercado Pago o efectivo).
  3. *La recibís* (entrega/retiro en Montevideo o despacho al Interior por DAC, Mirtrans o Correo Uruguayo con seguimiento).
- **Garantía de cambio:** Aviso sobre cambios sin costo de envío ante fallas o errores de despacho.
- **Formulario rápido de consulta:** Permite escribir el modelo buscado, elegir talle (`S`–`XXL`) y zona (`Montevideo` / `Interior`) para abrir WhatsApp con el mensaje prearmado (dispara evento `Lead` en Zernio).

### 2.7 Prueba Social, Retros y Club Goltex (`NuevaSocialProof.tsx`)
Compuesta por cuatro bloques consecutivos:
1. **Colección histórica retro:** Hasta 3 reliquias retro destacadas (la primera a ancho completo) + enlace `Ver todas las retro` (`/catalogo?comp=retro-clasicas`).
2. **Vistos recientemente (`#vistos-recientemente`):** Grilla de hasta 4 camisetas exploradas por el usuario (con botón `Limpiar historial`), o estado vacío con botón `Explorar catálogo`.
3. **Opiniones de hinchas:** 3 reseñas verificadas (`HOME_REVIEWS` de `src/lib/catalog.ts`) con calificación de 5 estrellas, avatar y localidad (Paysandú, Pocitos/Montevideo, Las Piedras/Canelones).
4. **Sumate al Club Goltex:** Bloque de suscripción por correo electrónico (*"Suscribite para enterarte antes de nuevos ingresos, lanzamientos retro y promociones vigentes"*). *Nota técnica: actualmente muestra confirmación en pantalla sin persistir el correo en base de datos.*

---

## 3. Otras Rutas Públicas Accesibles desde la Entrada

| Ruta | Archivo principal | Qué ve el usuario |
| :--- | :--- | :--- |
| `/catalogo` | `src/app/catalogo/page.tsx` + `CatalogView.tsx` | Buscador completo, filtros por competición, club, edición, talle y precio máximo, chips de filtros activos, ordenamiento y vista en grilla o lista. |
| `/producto/[slug]` | `src/app/producto/[slug]/page.tsx` + `ProductDetailView.tsx` | Galería de fotos, selector de versión (*Match Pro* / *Fan Edition*), selector de talle, personalizador de dorsal (`+$ 450`) y parche (`+$ 250`), especificaciones técnicas, reseñas y barra sticky de compra en móvil. |
| `/checkout` | `src/app/checkout/page.tsx` + `CheckoutView.tsx` | Flujo en 4 pasos (*Carrito → Envío → Pago → Confirmación*), barra de envío gratis (`$ 8.290 UYU`), selección de departamento/agencia, registro de consulta (`POST /api/orders`) y botón final de envío a WhatsApp. |
| `/contacto` | `src/app/contacto/page.tsx` + `ContactView.tsx` | Tarjetas de contacto directo (WhatsApp `+598 92 864 559` y correo `goltexuy@gmail.com` con botón de copiado), formulario de consulta (abre WhatsApp o `mailto:`) y acordeón de preguntas frecuentes. |
| `/cuenta` | `src/app/cuenta/page.tsx` | Perfil del cliente autenticado, edición de datos de envío guardados e historial de pedidos recientes. |
| `/login` y `/registro` | `src/app/login/page.tsx`, `src/app/registro/page.tsx` | Inicio de sesión y alta de cuenta con correo/contraseña o Google OAuth 2.0. |
| `/recuperar-contrasena` y `/restablecer-contrasena` | `src/app/recuperar-contrasena/page.tsx` | Flujo de solicitud y restablecimiento de contraseña mediante token. |
| `/privacidad` y `/condiciones` | `src/app/privacidad/page.tsx`, `src/app/condiciones/page.tsx` | Política de Privacidad (referencia a Ley N.º 18.331) y Condiciones del Servicio. |
| `/admin` | `src/app/admin/page.tsx` | Panel interno de administración (productos, imágenes, autocompletado con Gemini y gestión de pedidos). |
