# Goltex.uy Storefront Hallmark Restyle Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the public Goltex.uy storefront (`/`, `/catalogo`, `/producto/[slug]`, `/checkout`, `/contacto`), shared chrome, mobile bottom nav, and cart/checkout overlays to eliminate Hallmark Floor/Reflex/Warn findings and improve visual polish and rendering performance without altering routes, business logic, or admin/account pages.

**Architecture:** Consolidate all colors, shadows, and glass tokens inside `src/app/globals.css` (`@theme` / `:root` / `html[data-theme="light"]`), reduce `src/app/layout.tsx` from 6 Google Fonts to 3 (`Barlow Condensed`, `Plus Jakarta Sans`, `JetBrains Mono`), and then systematically clean components wave-by-wave (chrome/overlays → `ProductCard` → `nueva/*` Home sections → `CatalogView`/`ProductDetailView`/`CheckoutView`/`ContactView`). Every wave ends with TypeScript + ESLint verification, and the final task validates `sloplint.mjs --kept` against `.hallmark/before.json` plus a full `next build`.

**Tech Stack:** Next.js 16.4.6 (App Router), React 19.3.1, TypeScript 5.9.3, Tailwind CSS v4 (`@tailwindcss/postcss`), `motion` 12.43.0, `lucide-react`, Hallmark `sloplint.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-02-hallmark-storefront-restyle-design.md`

## Global Constraints

- **Preserve wiring (`--kept`):** Keep all 26 links, 3 fields, and 115 handlers recorded in `.hallmark/before.json` intact (`href`, `id`, `name`, `type`, `onClick`, `onSubmit`).
- **Out-of-scope isolation:** Do NOT modify `/admin/*`, `/cuenta`, `/login`, `/registro`, `/recuperar-contrasena`, `/restablecer-contrasena`, `/privacidad`, `/condiciones`, `/og-image`, `StoreContext`, Prisma, or `src/lib/commerce.ts`.
- **Typography Option A:** Load only `Barlow_Condensed` (`--font-display`), `Plus_Jakarta_Sans` (`--font-sans`), and `JetBrains_Mono` (`--font-mono`, for prices/SKUs/metrics) in `src/app/layout.tsx`. Map `.font-space`, `.font-condensed`, and `.font-brush` utility aliases in `globals.css` to `var(--font-display)` so non-storefront routes never break.
- **React 19 & ESLint:** Zero synchronous `setState` inside `useEffect`; keep `JerseyImage` + `classifyImageSrc` for all product images; `eslint .` must pass with 0 errors and 0 warnings.
- **Mobile & A11y:** Maintain `>= 44×44px` (`min-h-11` / `w-11 h-11`) touch targets, `MobileBottomNav` bottom clearance, `prefers-reduced-motion`, and WCAG AA contrast (`text-text-secondary` over `text-text-muted` for readable dark-surface copy).
- **Business source of truth:** Keep WhatsApp `+598 92 864 559` (`WHATSAPP_PHONE`) and `src/lib/commerce.ts` untouched.

## Review Focus

- **Light theme (`html[data-theme="light"]`) contrast & token parity:** Replacing `#ffffff` and raw `rgba(...)` literals in `globals.css` must keep light-mode cards, buttons, and `.ds-liquid-glass` borders readable without washed-out text. Verify both dark and light tokens in `Task 1`.
- **Non-storefront font compatibility (`/admin`, `/cuenta`, `/og-image`):** Removing `Space Grotesk`, `Bebas Neue`, and `Permanent Marker` from `layout.tsx` must not cause undefined CSS font variables anywhere. Alias `--font-space`, `--font-condensed`, and `--font-brush` to `var(--font-barlow-condensed)` in `Task 1`.
- **Gate 67 vs Display uppercase headings:** Removing `uppercase` + `tracking-*` from `<= 15px` labels/badges/buttons must not accidentally strip intentional `>= 18px` display `<h1>`/`<h2>` hierarchy, while catching every `text-[8px]`–`text-sm` (`<= 14px`) uppercase or `tracking-[...]` element. Verify with `sloplint.mjs` in `Task 6`.
- **Card hover & containment (`ProductCard.tsx`):** Removing nested card borders/backgrounds (`Gate 4`) and multi-element `hover:scale-*` (`Gate 11`) must preserve image aspect ratio (`aspect-[4/5]`), quick-add/favorite buttons, and `grid`/`list` layout variants. Verify in `Task 3`.
- **Dynamic class/transition replacements (`transition-all` → explicit properties):** Replacing `transition-all` on progress bars (`CheckoutView.tsx:438`) or hover bars (`NuevaCategoryBento.tsx:54`) with `transition-transform` or `transition-colors` must keep smooth visual feedback without animating `width`/`height`. Verify in `Task 4` and `Task 5`.

---

### Task 1: Token, Theme & Font Consolidation (`globals.css`, `layout.tsx`)

**Files:**
- Modify: `src/app/layout.tsx:1-60`
- Modify: `src/app/globals.css:1-559`

**Interfaces:**
- Produces: Semantic `@theme` & `:root` tokens (`--color-mercado-pago`, `--color-mercado-pago-tint`, `--color-status-valid`, `--color-glow-celeste`, `--color-glow-celeste-strong`, `--ds-btn-glow-shadow`, `--ds-btn-glow-shadow-hover`, `--ds-highlight-bg`, `--ds-highlight-fg`, `--color-pitch-card` tinted `#f8fbff`, `--color-text-primary` tinted `#f5f9ff`).
- Produces: 3-font CSS variable system (`--font-barlow-condensed`, `--font-plus-jakarta`, `--font-jetbrains-mono`) with `--font-space`, `--font-condensed`, and `--font-brush` aliased to `var(--font-barlow-condensed)` for backward compatibility.

- [ ] **Step 1: Consolidate Google Fonts in `src/app/layout.tsx`**
Remove `Bebas_Neue`, `Space_Grotesk`, and `Permanent_Marker` imports, instantiations, and `<html>` CSS variable classes, leaving only `Barlow_Condensed`, `Plus_Jakarta_Sans`, and `JetBrains_Mono`.

- [ ] **Step 2: Consolidate tokens & eliminate color literals in `src/app/globals.css`**
1. Update `@theme` font variables: `--font-display`, `--font-condensed`, `--font-space`, `--font-brush` → `var(--font-barlow-condensed), "Barlow Condensed", sans-serif`.
2. Tint pure `#ffffff` (`Gate 7b`): set `--color-text-primary: #f5f9ff` in `@theme`, and in `html[data-theme="light"]` use `#f8fbff` / `#f5f9ff` for `--color-pitch-card`, `--color-surface-bright`, `--color-on-primary`, `--color-on-primary-container`, `--color-on-secondary`, and `--ds-glass-highlight`.
3. Move all outside-token color literals (`Gate 48`: lines 153–158 keyframes, 179–191 `.btn-shop-glow`, 352–354 `:root` glass vars, 412–417 light-mode glass/scrollbar, 482–489 `::highlight(token-match)`, 545 `#22c55e`) into `@theme` / `:root` / `html[data-theme="light"]` as CSS custom properties, and reference `var(--...)` in rules.
4. Add `@theme` tokens for component-used brand/state values: `--color-mercado-pago: #009ee3;`, `--color-mercado-pago-surface: rgba(0, 158, 227, 0.15);`, and elevation shadows (`--shadow-card-elevated`, `--shadow-hero-cutout`) so components never use hex/rgba literals in Tailwind arbitrary classes.
5. Fix `.ds-liquid-glass` (`WARN F24`, line 426): commit to a crisp defined edge (`border: 1px solid var(--ds-glass-border)` + `inset 0 1px 0 var(--ds-glass-highlight)`) without a wide outer `0 20px 40px` blur shadow.

- [ ] **Step 3: Verify TypeScript and ESLint**
Run: `.\node_modules\.bin\tsc.cmd --noEmit --incremental false`
Run: `.\node_modules\.bin\eslint.cmd src/app/layout.tsx`
Expected: Exit 0, 0 errors, 0 warnings.

---

### Task 2: Chrome, Mobile Nav & Store Overlays (`Header.tsx`, `Footer.tsx`, `MobileBottomNav.tsx`, `CartDrawer.tsx`, `StoreModals.tsx`)

**Files:**
- Modify: `src/components/Header.tsx`
- Modify: `src/components/Footer.tsx`
- Modify: `src/components/MobileBottomNav.tsx`
- Modify: `src/components/CartDrawer.tsx`
- Modify: `src/components/StoreModals.tsx`

**Interfaces:**
- Consumes: Task 1 tokens (`--font-display`, `--font-sans`, `--color-border-subtle`, `--color-primary-container`).
- Preserves: All header nav links, search form, cart/favorites triggers, theme toggle, `UserAccountMenu`, `MobileBottomNav` route rules, `CartDrawer` item actions, and `StoreModals` wishlist/newsletter/order modals.

- [ ] **Step 1: Clean `src/components/Header.tsx`**
1. Replace `font-space` with `font-display` on the wordmark.
2. Remove `Gate 29` / `Gate 48` neon glow shadows (`shadow-[0_0_12px_rgba(...)]`, `shadow-[0_0_8px_#38b6ff]`, `shadow-[0_0_8px_rgba(...)]`) and replace with clean solid borders/surfaces.
3. Reduce `hover:scale-110` (`WARN 11`) to at most 1 subtle hover signal (prefer `hover:text-primary` / `hover:bg-surface-container`).
4. Fix `Gate 67`: drop `uppercase` and `tracking-[0.16em]` / `tracking-[0.12em]` / `tracking-wider` on nav links, search button (`<= 15px`), and mobile menu action buttons (`FAVORITOS`, `MODO CLARO` → sentence case `"Favoritos"`, `"Modo claro"`).

- [ ] **Step 2: Clean `src/components/Footer.tsx`**
1. Fix `Gate 19` (line 281): replace em-dash `"—"` in copy with a comma or colon.
2. Fix `Gate 67` (line 243): replace `uppercase tracking-wider` on `text-sm` (`14px`) column `<h3>` headings with sentence-case `font-semibold text-text-primary`.

- [ ] **Step 3: Clean `src/components/MobileBottomNav.tsx`, `CartDrawer.tsx`, and `StoreModals.tsx`**
1. Remove any raw `#hex` / `rgba(...)` arbitrary shadows (`Gate 48`), glow shadows (`Gate 29`), and `transition-all` (`Gate 10a` → `transition-colors` / `transition-transform`).
2. Convert `<= 15px` tracked uppercase badges, micro-labels, and buttons to clean sentence-case `font-sans` (`Gate 67`).
3. Ensure all `>= 44×44px` (`min-h-11` / `w-11 h-11`) mobile tap targets remain intact.

- [ ] **Step 4: Verify TypeScript and ESLint**
Run: `.\node_modules\.bin\tsc.cmd --noEmit --incremental false`
Run: `.\node_modules\.bin\eslint.cmd src/components/Header.tsx src/components/Footer.tsx src/components/MobileBottomNav.tsx src/components/CartDrawer.tsx src/components/StoreModals.tsx`
Expected: Exit 0, 0 errors, 0 warnings.

---

### Task 3: Core Product Card (`ProductCard.tsx`)

**Files:**
- Modify: `src/components/ProductCard.tsx`

**Interfaces:**
- Consumes: Task 1 tokens (`--color-pitch-card`, `--color-surface-container-low`, `--color-border-subtle`, `--font-display`, `--font-sans`).
- Preserves: `ProductCardProps` (`product`, `variant`, `viewMode`), `grid` and `list` layouts, favorite toggle, quick-add cart button, and `<Link href={/producto/${product.slug}}>`.

- [ ] **Step 1: Flatten nested card containment (`Gate 4`)**
Remove inner card wrapper border/rounded card chrome at lines ~210 and ~258 so the outer card is the single containment surface and the `aspect-[4/5]` image area sits flush inside it.

- [ ] **Step 2: Remove eyebrows, tracked-caps, extra hover scales & long button text (`Gates 54, 67, 11, 49`)**
1. Remove the `uppercase tracking-wider` eyebrow above `<h2>` (lines ~102, ~260) and render league/edition metadata as clean sentence-case `text-xs text-text-secondary`.
2. Keep a single `group-hover:scale-[1.02]` on the jersey image (`Gate 11`), removing duplicate `hover:scale-*` from secondary buttons.
3. Shorten/nowrap the quick-add button label (`"Agregar"` / `"Agregada"` with `whitespace-nowrap`) to resolve `WARN 49`.
4. Replace any `transition-all` with `transition-colors` or `transition-transform`.

- [ ] **Step 3: Verify TypeScript and ESLint**
Run: `.\node_modules\.bin\tsc.cmd --noEmit --incremental false`
Run: `.\node_modules\.bin\eslint.cmd src/components/ProductCard.tsx`
Expected: Exit 0, 0 errors, 0 warnings.

---

### Task 4: Home Sections (`HomeView.tsx`, `src/components/nueva/*`)

**Files:**
- Modify: `src/components/nueva/NuevaHeroStage.tsx`
- Modify: `src/components/nueva/NuevaCategoryBento.tsx`
- Modify: `src/components/nueva/NuevaFeaturedCatalog.tsx`
- Modify: `src/components/nueva/NuevaTeamsTicker.tsx`
- Modify: `src/components/nueva/NuevaSizeGuide.tsx`
- Modify: `src/components/nueva/NuevaWhatsAppOrderSection.tsx`
- Modify: `src/components/nueva/NuevaSocialProof.tsx`
- Modify: `src/components/nueva/NuevaCustomizerStudio.tsx`
- Modify: `src/components/nueva/NuevaVersionComparison.tsx`

**Interfaces:**
- Consumes: Task 1 tokens and Task 3 `ProductCard`.
- Preserves: `HomeView` props and section order, `NuevaHeroStage` 3D tilt showcase & WhatsApp/scroll CTAs, `NuevaFeaturedCatalog` filter tabs, `NuevaWhatsAppOrderSection` form, and `NuevaSocialProof` recently-viewed/club sections.

- [ ] **Step 1: Restyle `NuevaHeroStage.tsx`**
1. Remove ambient blurred orbs (`blur-[140px]`, `blur-[90px]`, `blur-[80px]`, `Gate 29`) and replace `from-[#070e18]` / `shadow-[0_0_20px_...]` / `drop-shadow-[0_28px_36px_...]` with token classes (`from-pitch-deep`, `--shadow-hero-cutout`).
2. Remove the `MONTEVIDEO E INTERIOR · 19 DEPARTAMENTOS` tracked-caps eyebrow (`Gate 54` / `Gate 67`) and middle-dot string (`Gate 63`); replace the meta strip with clean grid/flex items without `·`.
3. Unify `<h1>` to `font-display leading-[1.04]` (fixing `Gate 55a` `< 1.0` and removing `font-brush -rotate-1`).
4. Tighten hero lead paragraph to `<= 12` words (`Gate 58`) and convert all `<= 15px` `uppercase tracking-*` buttons, badges, and trust items to crisp sentence case (`Gate 67`), keeping at most 1 hover signal (`Gate 11`).

- [ ] **Step 2: Restyle remaining `src/components/nueva/*` sections**
1. Replace `font-space` / `font-brush` with `font-display` across `NuevaCategoryBento.tsx`, `NuevaFeaturedCatalog.tsx`, `NuevaTeamsTicker.tsx`, `NuevaSizeGuide.tsx`, `NuevaWhatsAppOrderSection.tsx`, `NuevaSocialProof.tsx`, `NuevaCustomizerStudio.tsx`, `NuevaVersionComparison.tsx`.
2. In `NuevaCategoryBento.tsx`: replace `transition-[width]` (`Gate 10a`) with `scale-x-0 group-hover:scale-x-100 origin-left transition-transform`, and replace `hover:shadow-[0_15px_30px_rgba(...)]` (`Gate 48`) with token border/surface elevation.
3. In `NuevaWhatsAppOrderSection.tsx` & `NuevaSocialProof.tsx`: replace `text-[#ff4d6d]` / `hover:text-[#ff4d6d]` (`Gate 48`) with `text-favorite-accent` / `hover:text-favorite-accent`, add `whitespace-nowrap` on the WhatsApp submit button (`WARN 49`), and remove `Gate 67` tracked-caps on `<= 15px` links/buttons.
4. In `NuevaCustomizerStudio.tsx` & `NuevaVersionComparison.tsx`: clean `Gate 48`, `Gate 67`, and `F24` so the entire `src/components/nueva` directory passes `sloplint` cleanly.

- [ ] **Step 3: Verify TypeScript and ESLint**
Run: `.\node_modules\.bin\tsc.cmd --noEmit --incremental false`
Run: `.\node_modules\.bin\eslint.cmd src/components/HomeView.tsx src/components/nueva`
Expected: Exit 0, 0 errors, 0 warnings.

---

### Task 5: Storefront Flows & Contact (`CatalogView.tsx`, `ProductDetailView.tsx`, `CheckoutView.tsx`, `CheckoutEditModal.tsx`, `CheckoutSuccessView.tsx`, `ContactView.tsx`)

**Files:**
- Modify: `src/components/CatalogView.tsx`
- Modify: `src/components/ProductDetailView.tsx`
- Modify: `src/components/CheckoutView.tsx`
- Modify: `src/components/checkout/CheckoutEditModal.tsx`
- Modify: `src/components/checkout/CheckoutSuccessView.tsx`
- Modify: `src/components/ContactView.tsx`

**Interfaces:**
- Consumes: Task 1 tokens (`--color-mercado-pago`, `--color-favorite-accent`, `--font-display`, `--font-sans`) and Task 3 `ProductCard`.
- Preserves: All URL sync (`CatalogViewInner` `key={searchKey}`), variant/size selection, Mercado Pago / WhatsApp checkout steps, edit modal, success screen, and contact form validation.

- [ ] **Step 1: Clean `CatalogView.tsx`**
1. Replace all `transition-all` (`Gate 10a`) with `transition-colors` or `transition-transform`.
2. Convert all `<= 15px` `uppercase tracking-*` badges, filter labels, sort labels, and banners to clean sentence case (`Gate 67`).
3. Shorten or add `whitespace-nowrap` to `"¿Buscás una específica?"` CTA (`WARN 49`).

- [ ] **Step 2: Clean `ProductDetailView.tsx`**
1. Replace all 10 `transition-all` occurrences (`Gate 10a`) with `transition-colors` / `transition-opacity` / `transition-transform`.
2. Remove `drop-shadow-[0_20px_35px_rgba(...)]` (`Gate 48`), `eyebrow` (`Gate 54`), `font-mono` on `"SKU:"` label (`REFLEX 64` → `font-sans` label + `font-mono` only for the SKU code value), and `F24` border+shadow-xl conflict.
3. Convert all `<= 15px` `uppercase tracking-*` badges, section numbers (`"1. Selección de versión"`), table headers, and buttons to sentence case (`Gate 67`), keep 1 hover signal (`Gate 11`), and shorten/nowrap accordion & CTA labels (`WARN 49`).

- [ ] **Step 3: Clean `CheckoutView.tsx`, `CheckoutEditModal.tsx`, `CheckoutSuccessView.tsx`, and `ContactView.tsx`**
1. Replace `accent-[#38b6ff]`, `bg-[#009EE3]/15`, `text-[#009EE3]`, and `text-[#ff4d6d]` (`Gate 48`) with `accent-primary-container`, `bg-mercado-pago-surface`, `text-mercado-pago`, and `text-favorite-accent`.
2. Replace all `transition-all` (`Gate 10a`) with `transition-colors` / `transition-transform` (use `scaleX` on the progress bar instead of animating `width`).
3. Remove `Gate 54` eyebrows, shorten `CheckoutView.tsx` `<h1>` to `<= 7` words (`WARN 58`), tighten `ContactView.tsx` hero paragraph to `<= 12` words (`WARN 58`), and convert all `<= 15px` `uppercase tracking-*` form labels, step pills, and action links to sentence case (`Gate 67`).

- [ ] **Step 4: Verify TypeScript and ESLint**
Run: `.\node_modules\.bin\tsc.cmd --noEmit --incremental false`
Run: `.\node_modules\.bin\eslint.cmd src/components/CatalogView.tsx src/components/ProductDetailView.tsx src/components/CheckoutView.tsx src/components/checkout src/components/ContactView.tsx`
Expected: Exit 0, 0 errors, 0 warnings.

---

### Task 6: Full Hallmark `--kept` Sweep & Final Build Verification

**Files:**
- Verify only (no new feature changes; fix any remaining `sloplint` finding inline if reported).

**Interfaces:**
- Consumes: `.hallmark/before.json` baseline (`26 links`, `3 fields`, `115 handlers`).

- [ ] **Step 1: Run Hallmark `--kept` sweep against live dev server (`http://localhost:3000`)**
Run (`BypassSandbox: true`):
```powershell
node "C:\Users\prest\.agents\skills\hallmark\scripts\sloplint.mjs" src/app/globals.css src/components/Header.tsx src/components/Footer.tsx src/components/MobileBottomNav.tsx src/components/CartDrawer.tsx src/components/StoreModals.tsx src/components/HomeView.tsx src/components/nueva src/components/CatalogView.tsx src/components/ProductCard.tsx src/components/ProductDetailView.tsx src/components/CheckoutView.tsx src/components/checkout src/components/ContactView.tsx --genre atmospheric --kept --url http://localhost:3000 --url http://localhost:3000/catalogo --url http://localhost:3000/producto/uruguay-titular-2024 --url http://localhost:3000/checkout --url http://localhost:3000/contacto
```
Expected: `0 FAIL` (including `0 FAIL kept`), `0 REFLEX` (or documented waivers if genuinely justified), and `0` regressions on links/fields/handlers.

- [ ] **Step 2: Run full project typecheck, ESLint, and production build**
Run: `.\node_modules\.bin\tsc.cmd --noEmit --incremental false`
Run: `.\node_modules\.bin\eslint.cmd .`
Run (`BypassSandbox: true`): `$env:NODE_OPTIONS="--max-old-space-size=2048"; .\node_modules\.bin\next.cmd build`
Expected: All 3 commands exit 0 with 0 errors and 0 warnings.
