# Campaña Sorteo Reyes 2027 — Carrusel + Reel (Versión Mejorada)

Documentación creativa y operativa de la campaña **Sorteo Reyes 2027** (`sorteo-reyes-2027`) para **Instagram, Facebook y Meta Ads**, alineada 100% con `/sorteo`, `/sorteo/bases`, `.agents/brand.md` (*Celeste Night*) y `.agents/product-marketing.md`.

---

## 1. Diagnóstico y Mejoras Aplicadas

| Eje | Versión anterior | Mejora aplicada en esta versión |
| :--- | :--- | :--- |
| **Identidad de marca** | Ningún slide usaba los logos oficiales de `public/logos/`. | Integración explícita de `circular_celeste_blanco.webp` y `horizontal_celeste_blanco.webp` (los de mayor contraste sobre `#081423`). |
| **Realismo de producto** | Camisetas genéricas 3D sin vínculo con el catálogo real. | Referencias reales de `public/nuevas/` (`uruguay-2026`, `real-madrid-2026_valverde-8`, `penarol-1998_10`, `nacional-2026`), manteniendo la regla de **cero marcas comerciales de terceros** en redes. |
| **Precisión de mecánica** | Slide 4 mostraba `x10`, contradiciendo la suma real (`+1` por amigo). | Corregido a `+1 POR AMIGO · HASTA 11 CHANCES` (`1` base + hasta `+10` extra en `src/lib/sorteo.ts`). |
| **Formato y zona segura** | `3:4` con textos cerca de bordes superior e inferior. | **`4:5` nativo (`1088×1360` / `1080×1350`)** con lectura en `< 2 s` dentro de la zona segura central (84% vertical). |
| **Estructura y conversión** | 5 slides sin bloque dedicado de transparencia ni ajuste de bio. | **6 slides** (*open loop* en portada + slide de transparencia) + **checklist de perfil** basado en la exportación real (`8 sep – 6 dic 2026`: `12.309` cuentas alcanzadas, `950` visitas al perfil, `85` clics al link y `wa.me` actual en bio). |
| **Copy y hashtags** | 1 caption único con `ALL CAPS`, 8 emojis y "link en bio" para FB. | **3 captions diferenciados** (IG Orgánico, FB Orgánico, Meta Ads) con hook `< 125` chars, voseo UY natural, **1 sola ask** (Send por DM), sin `¡`/`¿` y 3–4 hashtags 2026. |
| **Video / Reel** | Solo carrusel estático. | Se suma **Pack Reel 4 × 6 s (24 s)** con **Triple Hook Method** en Clip 1 + regla de **Trial Reel** para distribución. |

### Checklist Pre-Lanzamiento en `@goltex.uy` (`ig-profile-optimizer`)
> En la exportación del `07/12/2026`, el enlace externo actual de la bio apunta a `https://wa.me/598092864559`. **Actualizarlo antes de publicar:**
- **Nombre del perfil:** `Goltex.uy | Camisetas Uruguay`
- **Bio sugerida:**
  ```text
  Camisetas de fútbol, básquet y retro 🇺🇾
  Envíos a los 19 departamentos
  Sorteo Reyes 2027 abierto hasta el 5/01 👇
  ```
- **Link en bio (principal):** `https://goltexuy.vercel.app/sorteo?utm_source=instagram&utm_medium=organic&utm_campaign=reyes-2027&utm_content=bio-link` *(mantener WhatsApp como segundo enlace o botón de contacto)*.
- **Post fijado:** Fijar este carrusel al publicar.

---

## 2. Activos Reales de Referencia (`public/`)

Para generar o regenerar las piezas en **Google Flow (Imagen / Nano Banana Pro)** o **GPT Image 2.5 Sunburst**, adjuntar estos archivos reales del repositorio:

- **Logo Circular (para badges, sellos y avatar UI sobre oscuro):**
  `public/logos/01_Circular/circular_celeste_blanco.webp`
- **Logo Horizontal (para firmas, caja de envío y headers sobre oscuro):**
  `public/logos/02_Horizontal/horizontal_celeste_blanco.webp`
- **Camiseta Portada — Uruguay 2026:**
  `public/nuevas/uruguay-2026_post1_01.webp`
- **Camiseta Club Moderna — Real Madrid 2026 (Valverde #8):**
  `public/nuevas/real-madrid-2026_valverde-8_post1_01.webp`
- **Camiseta Retro — Peñarol 1998 (#10):**
  `public/nuevas/penarol-1998_10_post1_01.webp`
- **Camiseta dentro de caja de envío — Nacional 2026:**
  `public/nuevas/nacional-2026_post1_01.webp`
- **Referencias visuales de estilo (layout Cómic/Estadio Pop + Stickers Amarillos):**
  `imagenes/referencias/ref-01-portada.jpg` a `ref-05-urgencia.jpg` *(carpeta nucleada)* — definen la línea gráfica de la marca: alternancia entre **celeste halftone pop con rayos radiales** y **estadio nocturno `#081423`**, stickers amarillos (`#fbbf24` / `#facc15`) inclinados, perchero/grilla de camisetas reales y barra inferior fija `@goltex.uy · goltexuy.vercel.app/sorteo`.

> **Correcciones aplicadas respecto a las referencias anteriores (`20/12`):**
> 1. Fechas actualizadas a **Cierra 5/01 · Sorteo 6/01 (Reyes)** (en vez de `20/12` / `21/12`).
> 2. En Slide de pasos: **"LINK EN LA BIO"** (en vez de `"LINKS EN LA DESCRIPCIÓN"`, ya que Instagram no hace clicables los links del caption).
> 3. Voseo uniforme: **"1. ENTRÁ A LA WEB"** (en vez de `"INGRESA"`).
> 4. Limpieza de marcas: mantener todas las camisetas **sin logos de marcas deportivas de terceros** (ni swooshes ni 3 tiras).

> **Nota sobre formato:** En **Google Flow / Nano Banana Pro** generar en `4:5` (`image_size: "2K"` para final; `"0.5K"`/`"1K"` para pruebas). Si la interfaz solo permite `3:4`, mantener textos, badges y prendas dentro de la **zona segura central `4:5`** (~8% libre arriba y abajo). En **GPT Image 2.5 Sunburst** usar **`1088x1360`** (`4:5` exacto, múltiplo de 16) con `quality: high`.

---

## 3. Arquitectura del Carrusel (6 Slides · Lectura `< 2 s`)

| Slide | Rol en el embudo | Titular en pantalla | Bajada / Microcopy | Referencias adjuntas |
| :--- | :--- | :--- | :--- | :--- |
| **1. Portada** | Frenar scroll con perchero + estilo pop | `SORTEO OFICIAL REYES 6/01` | `GANATE 1 CAMISETA A ELECCIÓN · Sin etiquetar` | `ref-01-portada.jpg` + `circular_celeste_blanco.webp` + `uruguay-2026_post1_01.webp` |
| **2. ¿Qué ganás?** | Hacer tangible el premio (grilla 3×2) | `¿QUÉ GANÁS? 1 CAMISETA A ELECCIÓN` | `FÚTBOL · BÁSQUET · RETRO (+$2.500 UYU)` | `ref-03-premio-grilla.jpg` + `real-madrid-2026_valverde-8_post1_01.webp` + `penarol-1998_10_post1_01.webp` |
| **3. ¿Cómo participar?** | 3 pasos simples + envío gratis | `¿CÓMO PARTICIPAR? ¡MUY FÁCIL!` | `1. ENTRÁ A LA WEB · 2. COMPLETÁ TUS DATOS · 3. YA ESTÁS ADENTRO · LINK EN LA BIO` | `ref-02-como-participar.jpg` + `circular_celeste_blanco.webp` |
| **4. Chances extra** | Explicar multiplicador +1 por amigo | `LA PASIÓN SE LLEVA PUESTA` | `+1 CHANCE EXTRA POR AMIGO · Hasta +10 extra (11 en total)` | `ref-04-chance-extra.jpg` + `circular_celeste_blanco.webp` |
| **5. Envío + Transparencia** | Eliminar objeción Interior y desconfianza | `ENVÍO GRATIS A TODO URUGUAY` | `19 departamentos · Sin etiquetar · Anuncia solo @goltex.uy` | `nacional-2026_post1_01.webp` + ambos logos |
| **6. Urgencia / Cierre** | Empujar acción antes del 5/01 | `NO TE CUELGUES · CIERRA 5/01` | `Tenés tiempo hasta el 5/01 23:59 · goltexuy.vercel.app/sorteo` | `ref-05-urgencia.jpg` + `horizontal_celeste_blanco.webp` |

---

## 4. Prompts Listos para Generar los 6 Slides

### Slide 1 — Portada / Gancho (`public/images/sorteo-reyes-2027/slide-01-portada.jpg`)

#### Versión A — Google Flow / Nano Banana Pro
- **Model:** `nano-banana-pro` (o `NB2` para iteración rápida)
- **Quality:** `2K` (`0.5K`/`1K` para borradores)
- **Size-Ratio:** `4:5`
- **References:**
  - `[Image 1: imagenes/referencias/ref-01-portada.jpg]` — Layout pop-comic celeste con perchero y sticker amarillo
  - `[Image 2: public/logos/01_Circular/circular_celeste_blanco.webp]` — Emblema circular oficial Goltex.uy
  - `[Image 3: public/nuevas/uruguay-2026_post1_01.webp]` — Camiseta Uruguay 2026 para el perchero
- **Prompt:**
```text
Create a vertical 4:5 promotional giveaway cover graphic matching the vibrant sky-blue comic halftone pop-art aesthetic, radial burst lines, stadium floodlights in the upper corners, ink splatter accents, and metal hanging rack layout of Image 1. At the top center inside an 8% safe margin, place the circular Goltex.uy emblem from Image 2 beside bold dark-navy (#081423) text reading "GOLTEX.uy · Hasta el 5/01". Below it, render huge bold 3D comic-outlined typography reading "SORTEO" in ice-white (#f5f9ff) and "OFICIAL" in sky-blue (#3ba3de) with dark-navy drop shadows, followed by a slightly tilted bright yellow (#fbbf24) banner badge with a crisp black outline reading "GANATE 1 CAMISETA A ELECCIÓN" and small subtext "REYES 6/01 · SIN ETIQUETAR".

Along the lower half, render a sleek chrome clothing rack with 5–6 diverse football and basketball jerseys hanging neatly on dark hangers (including the sky-blue Uruguay jersey from Image 3, white club, black-and-gold striped, green long-sleeve, and sleeveless basketball jerseys). CRITICAL: Keep chest, shoulders, and sleeves of every jersey completely free of third-party sportswear manufacturer logos, swooshes, or trademarked stripes. At the very bottom inside the safe zone, include a clean sky-blue footer strip reading "@goltex.uy · goltexuy.vercel.app/sorteo" in dark-navy (#081423) bold sans-serif.
```

#### Versión B — GPT Image 2.5 Sunburst
- **Model:** `gpt-image-2.5-sunburst`
- **Quality:** `high`
- **Size-Ratio:** `1088x1360` (`4:5`)
- **References:** `[Image 1: imagenes/referencias/ref-01-portada.jpg]`, `[Image 2: public/logos/01_Circular/circular_celeste_blanco.webp]`, `[Image 3: public/nuevas/uruguay-2026_post1_01.webp]`
- **Prompt:**
```text
Scene: Vibrant electric sky-blue (#3ba3de to #8ac7eb) comic halftone radial burst background matching Image 1, with stadium floodlights in upper corners and subtle dark-navy (#081423) ink splatters.
Subject: A chrome clothing rack in the lower third holding 6 unbranded football, retro, and basketball jerseys (featuring Image 3 prominently).
Important Details: Top center displays the exact circular emblem from Image 2 beside EXACT TEXT "GOLTEX.uy · Hasta el 5/01". Center-top displays bold 3D comic display text "SORTEO" in #f5f9ff and "OFICIAL" in #3ba3de, followed by a tilted #fbbf24 yellow sticker banner with black border reading EXACT TEXT "GANATE 1 CAMISETA A ELECCIÓN" and "REYES 6/01 · SIN ETIQUETAR". Bottom bar displays EXACT TEXT "@goltex.uy · goltexuy.vercel.app/sorteo" in #081423. Preserve all jersey weaves while keeping chest and sleeves 100% free of third-party sportswear logos.
Use Case: Instagram and Facebook 4:5 giveaway cover graphic for Goltex.uy.
Constraints: Keep all text inside the central 84% vertical safe zone; no third-party brand logos on jerseys; render each text string once.
```

---

### Slide 2 — ¿Qué ganás? Catálogo 3×2 (`public/images/sorteo-reyes-2027/slide-02-catalogo.jpg`)

#### Versión A — Google Flow / Nano Banana Pro
- **Model:** `nano-banana-pro`
- **Quality:** `2K`
- **Size-Ratio:** `4:5`
- **References:**
  - `[Image 1: imagenes/referencias/ref-03-premio-grilla.jpg]` — Layout grilla 3×2 sobre estadio nocturno
  - `[Image 2: public/nuevas/real-madrid-2026_valverde-8_post1_01.webp]` — Camiseta club moderna
  - `[Image 3: public/nuevas/penarol-1998_10_post1_01.webp]` — Camiseta retro clásica
  - `[Image 4: public/logos/01_Circular/circular_celeste_blanco.webp]` — Logo circular Goltex.uy
- **Prompt:**
```text
Create a vertical 4:5 prize showcase graphic matching the nocturnal stadium backdrop (#081423), sky-blue (#3ba3de) comic light rays, stadium floodlights, golden light sparks (#fbbf24), and clean 3x2 jersey grid layout of Image 1. At the top center inside the safe margin, place the circular emblem from Image 4 beside white text "GOLTEX.uy · EL PREMIO", followed by bold 3D ice-white and sky-blue display text reading "¿QUÉ GANÁS?" and a tilted yellow (#fbbf24) ribbon banner reading "1 CAMISETA A ELECCIÓN".

In the center, render a rounded light-gray (#e2e8f0) showcase card displaying a neat 3x2 grid of 6 flat-lay sports jerseys including Image 2 and Image 3 alongside modern football, retro long-sleeve, and sleeveless basketball jerseys. Keep every jersey chest and sleeve clean and free of third-party sportswear trademarks. Below the card, display bold ice-white (#f5f9ff) text reading "FÚTBOL · BÁSQUET · RETRO" and a clean footer "@goltex.uy · goltexuy.vercel.app/sorteo".
```

#### Versión B — GPT Image 2.5 Sunburst
- **Model:** `gpt-image-2.5-sunburst`
- **Quality:** `high`
- **Size-Ratio:** `1088x1360` (`4:5`)
- **References:** `[Image 1: imagenes/referencias/ref-03-premio-grilla.jpg]`, `[Image 2: public/nuevas/real-madrid-2026_valverde-8_post1_01.webp]`, `[Image 3: public/nuevas/penarol-1998_10_post1_01.webp]`, `[Image 4: public/logos/01_Circular/circular_celeste_blanco.webp]`
- **Prompt:**
```text
Scene: Deep navy (#081423) nocturnal stadium backdrop with #3ba3de floodlight rays and warm #fbbf24 sparks matching Image 1.
Subject: A centered rounded light-gray (#e2e8f0) card holding a crisp 3x2 grid of 6 unbranded sports jerseys (featuring Image 2 and Image 3).
Important Details: Top header shows Image 4 beside EXACT TEXT "GOLTEX.uy · EL PREMIO", bold headline "¿QUÉ GANÁS?", and tilted #fbbf24 banner reading "1 CAMISETA A ELECCIÓN". Below the card, render EXACT TEXT "FÚTBOL · BÁSQUET · RETRO" in bold #f5f9ff and footer "@goltex.uy · goltexuy.vercel.app/sorteo". All 6 jerseys are free of third-party sportswear logos or swooshes.
Use Case: Instagram 4:5 carousel prize showcase for Goltex.uy.
Constraints: Keep all elements inside the 84% vertical safe zone; no third-party trademarks; no duplicate text.
```

---

### Slide 3 — ¿Cómo participar? (`public/images/sorteo-reyes-2027/slide-03-como-participar.jpg`)

#### Versión A — Google Flow / Nano Banana Pro
- **Model:** `nano-banana-pro`
- **Quality:** `2K`
- **Size-Ratio:** `4:5`
- **References:**
  - `[Image 1: imagenes/referencias/ref-02-como-participar.jpg]` — Layout de 3 píldoras blancas + icono celular + etiqueta amarilla
  - `[Image 2: public/logos/01_Circular/circular_celeste_blanco.webp]` — Logo circular Goltex.uy
- **Prompt:**
```text
Create a vertical 4:5 step-by-step instruction graphic matching the vibrant sky-blue (#3ba3de to #8ac7eb) halftone dot gradient and clean bold layout of Image 1. At the top center inside the safe zone, place the circular Goltex.uy emblem from Image 2 beside dark-navy (#081423) text reading "GOLTEX.uy · Hasta el 5/01". Below, render bold dark-navy sans-serif text reading "CÓMO PARTICIPAR" and a tilted yellow (#fbbf24) banner reading "MUY FÁCIL · 30 SEGUNDOS".

In the middle, stack three clean white (#f5f9ff) pill bars with dark-navy numbered circles (1, 2, 3) and bold dark-navy text reading: "1. ENTRÁ A LA WEB", "2. COMPLETÁ TUS DATOS", and "3. YA ESTÁS ADENTRO". Below the pills, show a clean flat smartphone UI icon on the left and a tilted yellow (#fbbf24) badge on the right reading "LINK EN LA BIO", with the footer "@goltex.uy · goltexuy.vercel.app/sorteo" at the bottom.
```

#### Versión B — GPT Image 2.5 Sunburst
- **Model:** `gpt-image-2.5-sunburst`
- **Quality:** `high`
- **Size-Ratio:** `1088x1360` (`4:5`)
- **References:** `[Image 1: imagenes/referencias/ref-02-como-participar.jpg]`, `[Image 2: public/logos/01_Circular/circular_celeste_blanco.webp]`
- **Prompt:**
```text
Scene: Clean sky-blue (#3ba3de) halftone dot gradient background matching Image 1.
Subject: Three stacked white pill cards with numbered #081423 badges.
Important Details: Top header displays Image 2 beside EXACT TEXT "GOLTEX.uy · Hasta el 5/01", bold headline "CÓMO PARTICIPAR", and tilted #fbbf24 banner "MUY FÁCIL · 30 SEGUNDOS". The three white pills display EXACT TEXT "1. ENTRÁ A LA WEB", "2. COMPLETÁ TUS DATOS", and "3. YA ESTÁS ADENTRO". Bottom area shows a minimal dark smartphone icon beside a tilted #fbbf24 badge reading EXACT TEXT "LINK EN LA BIO", and footer "@goltex.uy · goltexuy.vercel.app/sorteo".
Use Case: Instagram 4:5 how-to-enter slide for Goltex.uy.
Constraints: Exact Uruguayan Spanish spelling with accents; no third-party phone logos; keep inside 84% vertical safe zone.
```

---

### Slide 4 — Multiplicá tus chances (`public/images/sorteo-reyes-2027/slide-04-chances.jpg`)

#### Versión A — Google Flow / Nano Banana Pro
- **Model:** `nano-banana-pro` (`thinking_level: high`)
- **Quality:** `2K`
- **Size-Ratio:** `4:5`
- **References:**
  - `[Image 1: imagenes/referencias/ref-04-chance-extra.jpg]` — Layout oscuro diagonal celeste + sticker amarillo doblado
  - `[Image 2: public/logos/01_Circular/circular_celeste_blanco.webp]` — Logo circular Goltex.uy
- **Prompt:**
```text
Create a vertical 4:5 bold sports referral graphic matching the dark-navy (#081423) diagonal electric sky-blue (#3ba3de) halftone stripe layout and peeled yellow (#fbbf24) sticker card of Image 1. At the top center inside the safe zone, place the circular Goltex.uy emblem from Image 2. Below it, render massive bold italic ice-white (#f5f9ff) sans-serif text reading "LA PASIÓN" over light-sky-blue (#8ac7eb) text reading "SE LLEVA PUESTA".

Across the lower middle, place a vibrant tilted bright yellow (#fbbf24) sticker card with a subtle curled bottom-right corner and bold dark-navy (#081423) condensed typography reading: "SUMÁS +1 CHANCE POR AMIGO · hasta 10 extra (11 en total) con tu link". At the bottom, render a clean dark-navy footer bar reading "@goltex.uy · goltexuy.vercel.app/sorteo" in ice-white.
```

#### Versión B — GPT Image 2.5 Sunburst
- **Model:** `gpt-image-2.5-sunburst`
- **Quality:** `high`
- **Size-Ratio:** `1088x1360` (`4:5`)
- **References:** `[Image 1: imagenes/referencias/ref-04-chance-extra.jpg]`, `[Image 2: public/logos/01_Circular/circular_celeste_blanco.webp]`
- **Prompt:**
```text
Scene: Deep navy (#081423) nocturnal sports backdrop framed by diagonal #3ba3de halftone stripes matching Image 1.
Subject: Large bold italic headline above a tilted peeled-corner #fbbf24 yellow sticker card.
Important Details: Exact circular emblem from Image 2 centered at top. Headline displays EXACT TEXT "LA PASIÓN" in #f5f9ff and "SE LLEVA PUESTA" in #8ac7eb. The yellow sticker displays EXACT TEXT "SUMÁS +1 CHANCE POR AMIGO" and "hasta 10 extra (11 en total) con tu link" in bold #081423 sans-serif. Bottom bar shows EXACT TEXT "@goltex.uy · goltexuy.vercel.app/sorteo" in #f5f9ff.
Use Case: Instagram 4:5 referral multiplier slide for Goltex.uy.
Constraints: Preserve Image 2 logo; keep inside 84% vertical safe zone; no duplicate text.
```

---

### Slide 5 — Envío gratis y transparencia (`public/images/sorteo-reyes-2027/slide-05-envio.jpg`)

#### Versión A — Google Flow / Nano Banana Pro
- **Model:** `nano-banana-pro`
- **Quality:** `2K`
- **Size-Ratio:** `4:5`
- **References:**
  - `[Image 1: public/logos/01_Circular/circular_celeste_blanco.webp]` — Sello circular sobre la caja
  - `[Image 2: public/logos/02_Horizontal/horizontal_celeste_blanco.webp]` — Logo impreso en el frente de la caja
  - `[Image 3: public/nuevas/nacional-2026_post1_01.webp]` — Camiseta doblada dentro de la caja
- **Prompt:**
```text
Create a vertical 4:5 shipping and trust visual on a deep navy (#081423) studio background with subtle #3ba3de radial comic rays matching the campaign's dark-navy slides. In the lower foreground, place a matte dark-navy (#0f1f33) shipping box slightly open at the top, revealing the folded white jersey from Image 3 inside with clean fabric free of third-party manufacturer marks. Seal the box with sky-blue (#3ba3de) tape, a metallic gold (#fbbf24) seal bearing Image 1, and the horizontal logo from Image 2 printed on the front panel.

Behind the box, render a glowing #3ba3de wireframe map of Uruguay with 19 golden (#fbbf24) department pins. At the top inside the safe zone, display a bold white headline "ENVÍO GRATIS A TODO URUGUAY", a tilted yellow (#fbbf24) sticker reading "19 DEPARTAMENTOS · SIN ETIQUETAR", and clean subtext "ANUNCIA SOLO @GOLTEX.UY · CERO PAGOS RAROS".
```

#### Versión B — GPT Image 2.5 Sunburst
- **Model:** `gpt-image-2.5-sunburst`
- **Quality:** `high`
- **Size-Ratio:** `1088x1360` (`4:5`)
- **References:** `[Image 1: public/logos/01_Circular/circular_celeste_blanco.webp]`, `[Image 2: public/logos/02_Horizontal/horizontal_celeste_blanco.webp]`, `[Image 3: public/nuevas/nacional-2026_post1_01.webp]`
- **Prompt:**
```text
Scene: Deep navy (#081423) studio backdrop with subtle #3ba3de comic burst rays and glossy dark tabletop.
Subject: Matte #0f1f33 shipping box revealing the folded unbranded white jersey from Image 3, backed by a #3ba3de wireframe map of Uruguay with 19 #fbbf24 pins.
Important Details: Box features Image 1 as a gold seal and Image 2 printed on the front. Top safe zone displays EXACT TEXT "ENVÍO GRATIS A TODO URUGUAY" in #f5f9ff, a tilted #fbbf24 sticker reading "19 DEPARTAMENTOS · SIN ETIQUETAR", and "ANUNCIA SOLO @GOLTEX.UY" below. Bottom bar shows "@goltex.uy · goltexuy.vercel.app/sorteo".
Use Case: Nationwide free shipping and anti-scam trust slide for Goltex.uy.
Constraints: Preserve Image 1 and Image 2 logos; keep jersey free of third-party marks; no courier logos.
```

---

### Slide 6 — Urgencia y Cierre (`public/images/sorteo-reyes-2027/slide-06-cierre.jpg`)

#### Versión A — Google Flow / Nano Banana Pro
- **Model:** `nano-banana-pro`
- **Quality:** `2K`
- **Size-Ratio:** `4:5`
- **References:**
  - `[Image 1: imagenes/referencias/ref-05-urgencia.jpg]` — Layout cómic celeste halftone "¡NO TE CUELGUES!"
  - `[Image 2: public/logos/01_Circular/circular_celeste_blanco.webp]` — Logo circular Goltex.uy
  - `[Image 3: public/logos/02_Horizontal/horizontal_celeste_blanco.webp]` — Logo horizontal Goltex.uy
- **Prompt:**
```text
Create a vertical 4:5 high-urgency closing graphic matching the electric sky-blue (#3ba3de to #8ac7eb) comic-book halftone dot and black radial action-line aesthetic of Image 1. At the top center inside the safe margin, display the circular emblem from Image 2 beside the horizontal Goltex.uy logo from Image 3, followed by bold dark-navy (#081423) text reading "Goltex.uy · Sorteo Reyes 6/01".

In the center, render huge bold italic dark-navy (#081423) comic typography with crisp white outlines and sparkle accents reading "NO TE CUELGUES" above a slightly tilted torn-paper bright yellow (#fbbf24) banner reading "Tenés tiempo hasta el 5 de enero 23:59". At the bottom inside the safe zone, display a clean footer bar reading "@goltex.uy · goltexuy.vercel.app/sorteo".
```

#### Versión B — GPT Image 2.5 Sunburst
- **Model:** `gpt-image-2.5-sunburst`
- **Quality:** `high`
- **Size-Ratio:** `1088x1360` (`4:5`)
- **References:** `[Image 1: imagenes/referencias/ref-05-urgencia.jpg]`, `[Image 2: public/logos/01_Circular/circular_celeste_blanco.webp]`, `[Image 3: public/logos/02_Horizontal/horizontal_celeste_blanco.webp]`
- **Prompt:**
```text
Scene: Bright sky-blue (#3ba3de) comic-book halftone dot and radial black action-line background matching Image 1.
Subject: Bold central comic typography above a tilted torn-edge #fbbf24 yellow banner.
Important Details: Top header displays Image 2 and Image 3 beside EXACT TEXT "Goltex.uy · Sorteo Reyes 6/01". Center displays bold italic #081423 text "NO TE CUELGUES", followed by the yellow banner reading EXACT TEXT "Tenés tiempo hasta el 5 de enero 23:59". Bottom bar reads EXACT TEXT "@goltex.uy · goltexuy.vercel.app/sorteo".
Use Case: Closing CTA slide for Goltex.uy Sorteo Reyes 2027 carousel.
Constraints: Keep inside 84% vertical safe zone; preserve Image 2 and Image 3 logos; no duplicate text.
```

---

## 5. Captions Listos por Canal (con UTMs)

### Variante A — Instagram Orgánico (Carrusel)
- **Link en Bio (UTM):** `https://goltexuy.vercel.app/sorteo?utm_source=instagram&utm_medium=organic&utm_campaign=reyes-2027&utm_content=carrusel-sorteo`

```text
Sorteamos 1 camiseta a elección gratis para Reyes en todo Uruguay, sin etiquetar a nadie.

Podés elegir Fútbol, Básquet o Retro del catálogo de Goltex.uy (valor de referencia +$2.500 UYU, sujeta a stock y talle).
El envío va sin costo a cualquiera de los 19 departamentos.

Cómo te anotás en 30 segundos:
1. Entrá al link de nuestra bio (goltexuy.vercel.app/sorteo).
2. Dejá tu nombre, WhatsApp, email y tu camiseta favorita (+18 años, sin obligación de compra).
3. Compartí tu link personal: cada amigo que se sume te da +1 chance extra, hasta 11 en total.

Tenés tiempo hasta el 5/01/2027 a las 23:59.
Sorteamos el miércoles 6/01 y anunciamos al ganador únicamente desde @goltex.uy (nunca pedimos tarjetas ni transferencias).

Mandale este post por DM al amigo con el que vas a sumar chances.
.
#GoltexUY #SorteoUruguay #FutbolUruguayo #CamisetasRetro
```

### Variante B — Facebook Orgánico
```text
Elegís tu camiseta gratis para Reyes y te la mandamos sin costo a cualquier departamento.

En Goltex.uy arrancamos el Sorteo Reyes 2027: 1 camiseta a elección de nuestro catálogo (Fútbol, Básquet o Retro, versión Jugador, Hincha o Retro según stock y talle). No tenés que etiquetar a nadie ni comprar nada ⚽

Anotate gratis en 30 segundos acá:
https://goltexuy.vercel.app/sorteo?utm_source=facebook&utm_medium=organic&utm_campaign=reyes-2027&utm_content=carrusel-sorteo

Completás nombre, WhatsApp, email y tu camiseta favorita (+18 años). Cuando terminás, recibís tu link personal para invitar amigos: cada uno que se registre suma +1 chance extra (hasta 10 extra = 11 chances máximas).

Cierra el 5 de enero de 2027 a las 23:59 y sorteamos el miércoles 6 de enero (Reyes). Comunicamos al ganador solo por @goltex.uy, WhatsApp y email, sin pedirte nunca datos de tarjeta ni transferencias 🏆

#GoltexUY #SorteoUruguay #CamisetasUruguay
```

### Variante C — Meta Ads (Tráfico a `/sorteo`)
- **URL destino:** `https://goltexuy.vercel.app/sorteo?utm_source=meta_ads&utm_medium=paid_social&utm_campaign=reyes-2027&utm_content=carrusel-sorteo`
- **Headline:** `Sorteo Reyes 2027 · Elegí tu camiseta`
- **Descripción:** `Gratis, sin etiquetar y con envío a los 19 departamentos.`
- **CTA:** `Registrarte` o `Más información`

```text
Anotate gratis en 30 segundos y elegí la camiseta que quieras para Reyes.

Participás por 1 camiseta de Fútbol, Básquet o Retro del catálogo de Goltex.uy (sujeta a stock y talle disponible), con envío sin costo a los 19 departamentos de Uruguay 🇺🇾

- 100% gratis, sin obligación de compra (+18 años)
- Sin etiquetar gente ni subir historias
- Hasta 11 chances invitando amigos con tu link personal

Inscripciones abiertas hasta el 5/01/2027 a las 23:59. Sorteamos el miércoles 6/01/2027 (Reyes) y anunciamos al ganador únicamente desde @goltex.uy.

Tocá el botón de abajo y dejá tus datos en menos de un minuto.
```

---

## 6. Pack Complementario de Video / Reel (Google Flow / Veo 3.1 · 4 × 6 s = 24 s)

Permite animar los mismos slides generados usándolos como **First Frame / Ingredients** en `flow.google.com` (`9:16`).
- **Flujo `veo-3` (iterar barato → finalizar):** probar primero los 4 clips en **Veo 3.1 Fast** para validar movimiento de cámara, física de tela y ritmo; renderizar en alta calidad solo los clips aprobados.
- **Audio como pista guía + verificación:** Veo 3.1 genera voz, SFX y música sincronizada en una sola pasada; úsalo como pista guía o verifica pronunciación rioplatense antes de publicar (si hace falta, reemplaza la voz por locución grabada en edición).
- **Transparencia IA (SynthID / Meta):** todo clip de Veo lleva marca **SynthID**; al publicar en Instagram/Publora activar `aiGenerated: true` si el resultado es fotorrealista.
- **UTM para Reel:** `https://goltexuy.vercel.app/sorteo?utm_source=instagram&utm_medium=organic&utm_campaign=reyes-2027&utm_content=reel-sorteo-reyes`

### Guion (4 × 6 s)

| Tiempo | Beat | First Frame adjunto | Locución UY | Texto en pantalla (`9:16`) |
| :--- | :--- | :--- | :--- | :--- |
| **0:00 – 0:06** | Hook (Triple Hook) | `slide-01-portada.jpg` | *"Sorteo de Reyes en Goltex.uy: te llevás la camiseta que elijas gratis a todo Uruguay, y sin etiquetar a nadie."* | `ELEGÍS TU CAMISETA GRATIS` / `Reyes 6/01 · Sin etiquetar` |
| **0:06 – 0:12** | Catálogo + Envío | `slide-02-catalogo.jpg` | *"Elegís del catálogo de Goltex.uy: fútbol, básquet o retro, y te la mandamos gratis a todo Uruguay."* | `FÚTBOL · BÁSQUET · RETRO` / `Envío gratis · 19 deptos` |
| **0:12 – 0:18** | Chances | `slide-04-chances.jpg` | *"Te anotás en treinta segundos y con tu link personal sumás una chance extra por cada amigo, hasta once."* | `ANOTATE EN 30 SEG` / `+1 chance por amigo (máx. 11)` |
| **0:18 – 0:24** | Cierre + CTA | `slide-06-cierre.jpg` | *"Tenés hasta el cinco de enero. Entrá al link de la bio en Goltex.uy y participá gratis."* | `GOLTEXUY.VERCEL.APP/SORTEO` / `Cierra 5/01 23:59` |

### Prompts Veo 3.1 listos para `flow.google.com` (`9:16`)

#### Clip 1 (0:00 – 0:06 · Hook)
```text
9:16 vertical sports commercial shot starting from the attached slide-01-portada image as First Frame. 50mm lens at eye-level, single smooth slow push-in toward the floating sky-blue football jersey while soft nocturnal stadium mist and warm golden dust particles (#fbbf24) drift naturally around the fabric. Keep the jersey chest and sleeves 100% clean and free of any third-party sportswear manufacturer logos. Deep navy backdrop (#081423) with crisp electric sky-blue (#3ba3de) rim lighting. Audio: stadium night ambience, subtle sub-bass whoosh on the push-in, upbeat modern electronic beat building up, and a natural Uruguayan male voiceover saying: "Sorteo de Reyes en Goltex.uy: te llevás la camiseta que elijas gratis a todo Uruguay, y sin etiquetar a nadie."
```

#### Clip 2 (0:06 – 0:12 · Catálogo + Envío)
```text
9:16 vertical studio product motion shot starting from the attached slide-02-catalogo image as First Frame. 35mm lens, single gentle lateral parallax orbit from left to right revealing the knit and mesh weave of the three jerseys (modern white football jersey, retro black-and-gold striped jersey, and sleeveless navy-and-sky-blue basketball jersey). Keep all three jerseys 100% clean and free of third-party sportswear logos or swooshes. Deep navy studio (#081423) with electric sky-blue (#3ba3de) and warm gold (#fbbf24) edge reflections. Audio: crisp fabric shimmer SFX, rhythmic electronic beat continuing, and the same confident Uruguayan male voiceover saying: "Elegís del catálogo de Goltex.uy: fútbol, básquet o retro, y te la mandamos gratis a todo Uruguay."
```

#### Clip 3 (0:12 – 0:18 · Chances)
```text
9:16 vertical tech-sports motion graphic shot starting from the attached slide-04-chances image as First Frame. 50mm lens, single smooth upward tilt and slight push-in as the progress arc illuminates sequentially from electric sky-blue (#3ba3de) to gold (#fbbf24), pulsing cleanly at the "+10" badge while the dark smartphone UI glows softly over the deep navy grid (#081423). No third-party phone or brand marks. Audio: crisp digital UI progress chimes rising in pitch, steady upbeat beat, and Uruguayan male voiceover saying: "Te anotás en treinta segundos y con tu link personal sumás una chance extra por cada amigo, hasta once."
```

#### Clip 4 (0:18 – 0:24 · Cierre + CTA)
```text
9:16 vertical stadium closing shot starting from the attached slide-06-cierre image as First Frame. 35mm wide lens, single slow crane pull-back over the nocturnal football stadium as electric sky-blue (#3ba3de) floodlight beams sweep through light mist and warm gold (#fbbf24) celebratory flares shimmer behind the frosted dark-navy card (#0f1f33) showing the attached Goltex.uy logo. Audio: triumphant stadium crowd swell blended with clean electronic beat drop, subtle golden shimmer SFX, and clear Uruguayan male voiceover saying: "Tenés hasta el cinco de enero. Entrá al link de la bio en Goltex.uy y participá gratis."
```

### Caption corto para el Reel (sin `¡`/`¿`, una sola ask)
```text
Te anotás en 30 segundos y elegís la camiseta que quieras para Reyes, con envío gratis a los 19 departamentos.

Fútbol, Básquet o Retro del catálogo de Goltex.uy, sin etiquetar a nadie y sin obligación de compra (+18 años).
Con tu link personal sumás +1 chance por cada amigo que se registre, hasta 11 chances.

Cierra el 5/01/2027 a las 23:59 y sorteamos el 6/01 únicamente desde @goltex.uy.
Mandale este reel por DM al amigo con el que vas a sumar chances.
.
#GoltexUY #SorteoUruguay #FutbolUruguayo #Reyes2027
```

---

## 7. Cadencia y Distribución (`content-calendar` + `trial-reel-distribution` + `manychat-ig-lead-magnet`)

1. **Día 1 (Lanzamiento):** Actualizar bio + link en bio a `/sorteo`, publicar el **Carrusel de 6 slides** en el feed, fijar el post y subir 2 Stories con sticker de link.
2. **Día 3 (Repurposing a Video):** Publicar el **Reel de 24 s** reutilizando los frames del carrusel.
3. **Día 5–7 (Trial Reel):** Si el Reel supera la mediana de alcance tras 48–72 h, re-exportar el video limpio (sin reeditar) con caption nuevo y subirlo como **Trial Reel** para captar no seguidores.
4. **Automatización opcional en DM:** Si activan palabra clave **`REYES`** en comentarios/DM, responder automáticamente con `https://goltexuy.vercel.app/sorteo?utm_source=instagram&utm_medium=dm&utm_campaign=reyes-2027`.
5. **Cierre (4/01 y 5/01):** Recordatorio en Stories + publicación de últimas 24 h en Instagram, Facebook y WhatsApp.
