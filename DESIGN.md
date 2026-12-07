# DESIGN.md — Goltex.uy (`Celeste Night`)

> Source of truth derived from `src/app/globals.css`, `src/app/layout.tsx`, `.agents/brand.md`, and `AGENTS.md`. Designed for AI UI/UX and coding agents (e.g., Google Stitch, Cursor, Claude Code) following the `awesome-design-md` specification.

---

## 1. Visual Theme & Atmosphere

**Goltex.uy** is a Uruguayan sports apparel storefront specializing in football (national teams, local & international clubs), basketball, and retro jerseys. The visual identity is **Celeste Night**: a nocturnal stadium-inspired dark-first aesthetic combining deep pitch-navy surfaces with electric Uruguayan celeste accents, crisp condensed athletic typography, and subtle liquid-glass highlights.

- **Mood:** Nocturnal stadium floodlights, authentic jersey showroom, high-trust Uruguayan e-commerce (WhatsApp-first).
- **Density:** Balanced, scannable athletic cards with generous breathing room (`16px` card padding default, `14px`–`24px` grid gaps) and `4:5` product photography stages.
- **Default Mode:** Dark Mode (`Celeste Night`). A secondary Light Mode (`[data-theme="light"]`) is supported for user toggle parity.

---

## 2. Color Palette & Roles

### Primary Theme: Dark Mode (`Celeste Night` — Default)

```yaml
colors:
  background:
    canvas: "#081423"              # --color-background / --color-surface
    pitch-deep: "#070e18"          # --color-pitch-deep (headers, drawers, deepest contrast)
    surface-lowest: "#030f1d"      # --color-surface-container-lowest (inputs, stage wells)
    surface-low: "#101c2b"         # --color-surface-container-low (guarantees strip, progress wells)
    card: "#0f1f33"                # --color-pitch-card (product cards, modals, panels)
    card-hover: "#142842"          # --color-pitch-card-hover
    surface-container: "#152030"   # --color-surface-container
    surface-high: "#1f2b3a"        # --color-surface-container-high
    surface-highest: "#2a3546"     # --color-surface-container-highest
  brand:
    primary: "#8ac7eb"             # --color-primary (text links, highlights)
    on-primary: "#002e47"          # --color-on-primary
    primary-container: "#3ba3de"   # --color-primary-container (primary CTAs, active tabs, celeste accent)
    on-primary-container: "#003b57" # --color-on-primary-container
    surface-tint: "#7ebee3"        # --color-surface-tint (CTA hover state)
    celeste-glow: "rgba(59, 163, 222, 0.14)"
  text:
    primary: "#f5f9ff"             # --color-text-primary (headings, primary copy)
    on-surface: "#d7e3f8"          # --color-on-surface (body prose)
    secondary: "#9bb2cb"           # --color-text-secondary (WCAG AA compliant secondary labels)
    muted: "#5f7894"               # --color-text-muted (decorative/non-essential only — DO NOT use for readable text)
  semantic:
    gold-edition: "#fbbf24"        # --color-gold-edition (Retro / Limited / +10 Chances badge)
    sale-badge: "#ff385c"          # --color-sale-badge (urgency, errors, favorite heart)
    sale-badge-strong: "#be123c"   # --color-sale-badge-strong
    status-valid: "#22c55e"        # --color-status-valid
    mercado-pago: "#009ee3"        # --color-mercado-pago
  borders:
    subtle: "#1e3550"              # --color-border-subtle
    active: "#3ba3de"              # --color-border-active
    glass-border: "rgba(255, 255, 255, 0.11)"
    glass-highlight: "rgba(255, 255, 255, 0.14)"
```

### Secondary Theme: Light Mode (`[data-theme="light"]`)

| Role | Token | Hex Value |
| :--- | :--- | :--- |
| Canvas / Background | `--light-background` | `#f4f7fb` |
| Deep Surface | `--light-pitch-deep` | `#eaf0f8` |
| Card Surface | `--light-pitch-card` | `#f8fbff` |
| Card Hover | `--light-pitch-card-hover` | `#f0f6fc` |
| Primary Accent | `--light-primary` | `#0369a1` |
| Primary Container (CTA) | `--light-primary-container` | `#0284c7` |
| Text Primary | `--light-text-primary` | `#081423` |
| Text Secondary | `--light-text-secondary` | `#47607c` |
| Subtle Border | `--light-border-subtle` | `#cbd8e8` |
| Gold Edition | `--light-gold-edition` | `#b45309` |
| Sale / Urgency | `--light-sale-badge` | `#e11d48` |

---

## 3. Typography Rules

Goltex.uy uses a **2-font athletic pairing** loaded via `next/font/google`:

- **Display & Condensed (`--font-display`, `--font-condensed`):** `Barlow Condensed` (weights `400, 600, 700, 800`) — uppercase, tight tracking, athletic scoreboard presence for headlines, prices, section titles, and primary CTA labels.
- **UI & Body (`--font-sans`, `--font-mono`):** `Plus Jakarta Sans` (weights `400, 500, 600, 700`) — clean geometric legibility for descriptions, forms, badges, and navigation.
- **Numeric Precision:** Always apply `tabular-nums` (`font-variant-numeric: tabular-nums`) on prices (UYU), countdown timers, quantities, and KPI counters.
- **Optical Alignment:** `.ds-trim-both` / `.ds-trim-start` (`text-box: trim-both cap alphabetic`) for crisp alignment inside badges and buttons.

| Level | Font | Size (Mobile → Desktop) | Weight | Case / Tracking |
| :--- | :--- | :--- | :--- | :--- |
| Hero `h1` | `Barlow Condensed` | `36px` (`text-4xl`) → `72px` (`xl:text-7xl`) | `700` | `uppercase`, `leading-[1.04]`, `tracking-tight` |
| Section `h2` | `Barlow Condensed` | `30px` (`text-3xl`) → `36px` (`sm:text-4xl`) | `700` | `uppercase`, `leading-none` |
| Card Title | `Barlow Condensed` | `19px`–`22px` | `600–700` | `uppercase`, `leading-tight` |
| Price (UYU) | `Barlow Condensed` | `20px`–`36px` | `700–800` | `tabular-nums`, `#3ba3de` |
| Body Copy | `Plus Jakarta Sans` | `14px`–`16px` | `400–500` | `leading-relaxed`, `#d7e3f8` / `#9bb2cb` |
| Micro Badge / Eyebrow | `Plus Jakarta Sans` | `11px`–`12px` | `600–700` | `tracking-wider` |

---

## 4. Component Stylings

### Buttons & Interactive Controls
- **Primary CTA (`.btn-shop-glow`):** Background `#3ba3de` (`bg-primary-container`), text `#002e47` (`text-on-primary`) or `#070e18` (`text-pitch-deep`), `min-h-12` (`48px`), `rounded-md` / `rounded-xl`, inner top specular highlight (`inset 0 1px 0 rgba(255,255,255,0.28)`), subtle `-1px` lift on fine pointer hover, `scale(0.97)` active press.
- **Secondary / Explore CTA (`.btn-explore-glow`):** Background `#0f1f33` (`bg-pitch-card`), `1px solid #1e3550`, text `#f5f9ff`, hover border `#3ba3de` and text `#8ac7eb`.
- **Touch Target Floor:** Every interactive button, link, chip close icon, and checkbox `<label>` **must** be at least `40×40px` (`min-h-10` / `w-10 h-10`).

### Cards (`.ds-card-surface`)
- Surface `#0f1f33` (`bg-pitch-card`) with `1px solid rgba(30, 53, 80, 0.65)`, `rounded-xl` (`12px`) or `rounded-2xl` (`16px`).
- Hover state transitions background to `#142842` and border to `#3ba3de` at 45% opacity.
- Product cards use a `4:5` image vessel (`aspect-[4/5]`) on `#030f1d` (`bg-surface-container-lowest`) with subtle drop shadow (`--drop-shadow-hero-cutout`) so jerseys pop off the dark pitch.

### Inputs & Forms
- Background `#030f1d` or `#070e18`, `1px solid #1e3550`, `min-h-11` (`44px`) or `min-h-12` (`48px`), `rounded-lg` / `rounded-xl`.
- **iOS Auto-Zoom Prevention:** Use `text-base` (`16px`) on mobile (`text-base sm:text-[13px]` or `text-base sm:text-[14px]`).
- Focus ring: `2px solid #8ac7eb` with `2px` offset (`focus-visible:outline-2`).
- Post-interaction validation via `.ds-field-group` (`:user-invalid` / `:user-valid` with `#ff385c` error and `#22c55e` valid states).

### Navigation Chrome
- **Fixed Header:** `68px` height (`fixed top-0 left-0 w-full z-50 bg-background/95 backdrop-blur-md border-b border-border-subtle`). Desktop nav links appear at `lg:` (`1024px+`); mobile & tablet (`< 1024px`) use the hamburger drawer to avoid horizontal crowding at `768px`.
- **Mobile Bottom Nav:** `sm:hidden` (`< 640px`), fixed `bottom-0`, `h-16` + `pb-[env(safe-area-inset-bottom)]`, 4 equal columns (`Inicio`, `Catálogo`, `Carrito`, `Cuenta`), suppressed on `/admin`, `/producto/*`, `/checkout`, `/login`, `/registro`.

---

## 5. Layout Principles

- **Max-Width Containers:** `max-w-[1440px]` for Header/Hero; `max-w-[1360px]` for Storefront & Checkout sections; `max-w-[1160px]` for Sorteo landing.
- **Page Top Clearance:** `<main>` uses `pt-[68px]` to clear the fixed header. Anchor-linked sections (`#home`, `#categorias`, `#destacados`, `#guia-talles`, `#versiones`, `#preguntas`) **must** include `scroll-mt-[116px] sm:scroll-mt-[152px]` (`.ds-anchor-offset`).
- **Grid Philosophy:**
  - Product grids: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3` or `xl:grid-cols-4` (`gap-4` to `gap-6`).
  - Checkout & Sorteo splits: `grid-cols-1 lg:grid-cols-12` (`lg:col-span-8` main + `lg:col-span-4` sticky summary with `lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto`).
- **Flex/Grid Overflow Safety:** Always add `min-w-0` on flex/grid children that contain truncating text or inputs, and `overflow-x: clip` on `html, body`.

---

## 6. Depth & Elevation

- **Elevated Card Shadow (`--shadow-card-elevated`):** `0 14px 28px rgba(3, 15, 29, 0.35)`
- **Jersey Cutout Drop Shadow (`--drop-shadow-hero-cutout`):** `0 24px 36px rgba(3, 15, 29, 0.72)`
- **Liquid Glass (`.ds-liquid-glass`):** `border: 1px solid rgba(255, 255, 255, 0.11); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14);`
- **Ambient Glow:** Radial blur orbs using `--color-celeste-glow` (`rgba(59, 163, 222, 0.14)`).

---

## 7. Do's and Don'ts

- **DO** use `#9bb2cb` (`text-text-secondary`) for readable captions, helper text, and table headers on dark surfaces.
- **DO** design around the **WhatsApp-first** purchase flow (confirm stock & size via WhatsApp `+598 99 450 202` before payment).
- **DO** support `prefers-reduced-motion: reduce` on all animations, transitions, and tickers.
- **DON'T** use `text-text-muted` (`#5f7894`) for readable text on dark surfaces (fails WCAG AA 4.5:1 contrast).
- **DON'T** invent promo codes, coupon inputs, automatic installment calculators, or fake discounts.
- **DON'T** display third-party sportswear manufacturer logos (Nike, Adidas, Puma, Umbro) in Instagram/social ad creatives generated from this design system.
- **DON'T** place fixed bottom bars or toasts where they overlap `MobileBottomNav` (`bottom-0`, `< 640px`) or `Footer` legal links on tablet (`640px–1023px`).

---

## 8. Responsive Behavior

| Breakpoint | Target | Navigation | Grid / Drawer Behavior |
| :--- | :--- | :--- | :--- |
| `< 640px` (`base`) | Mobile (`375px–430px`) | Header icons + Hamburger + `MobileBottomNav` | 1–2 col grids, `text-base` inputs, `max-h-[90dvh]` modals, sticky bottom CTAs clear `MobileBottomNav` + `safe-area-inset-bottom`. |
| `640px–1023px` (`sm`–`md`) | Tablet (`768px`) | Hamburger drawer (`lg:hidden`), no `MobileBottomNav` | 2–3 col grids, `flex-wrap` toolbars, footer `sm:pb-24` when sticky product bar is present. |
| `1024px+` (`lg`–`xl`) | Desktop (`1280px+`) | Full inline `<nav>` (`lg:flex`), no bottom bar | 3–4 col grids, `lg:col-span-8` + `lg:col-span-4` sticky `<aside>` capped to `100dvh`. |

---

## 9. Agent Prompt Guide

Use this quick-reference block when prompting another AI agent to build or refine UI for Goltex.uy:

```text
Design System: Goltex.uy "Celeste Night" (Dark-first Uruguayan sports e-commerce).
Palette: Canvas #081423, Deep #070e18, Card #0f1f33, Hover #142842, Border #1e3550, Primary CTA #3ba3de (text #002e47/#070e18), Link #8ac7eb, Gold #fbbf24, Alert #ff385c, Text #f5f9ff / #d7e3f8 / #9bb2cb (never use #5f7894 for readable text).
Typography: Barlow Condensed (700/800 uppercase) for headings, prices (tabular-nums) & CTAs; Plus Jakarta Sans for body & forms.
Guardrails: 40x40px (min-h-10) minimum touch targets, text-base (16px) inputs on mobile, max-h-[90dvh] scrollable modals, scroll-mt-[116px] sm:scroll-mt-[152px] on anchored sections, prefers-reduced-motion support.
Copy Language: Natural Uruguayan Spanish (voseo: "elegís", "anotate", "llevate", "mirá"), WhatsApp-first flow (+598 99 450 202), no coupons or installment calculators.
Example UI Copy:
- Hero H1: "LA PASIÓN SE LLEVA PUESTA"
- Primary CTA: "Ver catálogo" / "Consultar por WhatsApp"
- Giveaway CTA: "ANOTARME GRATIS" / "+10 CHANCES EXTRA"
```
