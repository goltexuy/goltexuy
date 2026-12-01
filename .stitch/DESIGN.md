---
name: Goltex.uy
colors:
  background: '#081423'
  pitch-deep: '#070e18'
  pitch-card: '#0f1f33'
  pitch-card-hover: '#142842'
  surface: '#081423'
  surface-dim: '#081423'
  surface-bright: '#2e3a4a'
  surface-container-lowest: '#030f1d'
  surface-container-low: '#101c2b'
  surface-container: '#152030'
  surface-container-high: '#1f2b3a'
  surface-container-highest: '#2a3546'
  surface-variant: '#2a3546'
  surface-tint: '#8ccdff'
  primary: '#90cfff'
  on-primary: '#00344f'
  primary-container: '#38b6ff'
  on-primary-container: '#004566'
  primary-fixed: '#cae6ff'
  primary-fixed-dim: '#8ccdff'
  secondary: '#b5c8e5'
  on-secondary: '#1f3149'
  secondary-container: '#384a63'
  on-secondary-container: '#a7bad7'
  tertiary: '#99cdff'
  tertiary-container: '#71b2ec'
  on-tertiary: '#003353'
  text-primary: '#ffffff'
  text-secondary: '#9bb2cb'
  text-muted: '#5f7894'
  on-surface: '#d7e3f8'
  on-surface-variant: '#bec8d2'
  on-background: '#d7e3f8'
  gold-edition: '#fbbf24'
  sale-badge: '#ff385c'
  sale-badge-strong: '#be123c'
  favorite-accent: '#ff4d6d'
  border-active: '#38b6ff'
  border-subtle: '#1e3550'
typography:
  display-hero:
    fontFamily: Barlow Condensed
    fontSize: 74px
    fontWeight: '800'
    lineHeight: 0.92
    letterSpacing: -0.025em
  display-section:
    fontFamily: Barlow Condensed
    fontSize: 48px
    fontWeight: '800'
    lineHeight: 0.94
    letterSpacing: -0.025em
  headline-card:
    fontFamily: Barlow Condensed
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 1.2
    letterSpacing: '0'
  body-base:
    fontFamily: Plus Jakarta Sans
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 1.6
    letterSpacing: '0'
  label-caps:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 1.3
    letterSpacing: 0.08em
  mono-data:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 1.4
    letterSpacing: '0'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  section-y: 56px
  container-max: 1360px
---

# Design System: Goltex.uy

## 1. Visual Theme & Atmosphere

Goltex.uy embodies a **Floodlit Matchnight Athletic** aesthetic — dark, high-contrast, and unapologetically Uruguayan. Anchored by deep midnight-navy surfaces (`#081423` and `#070e18`) that evoke a stadium under night lights, the interface lets vibrant football kits and *La Celeste* electric sky-blue accents (`#38b6ff`) pop off the screen with editorial authority. Cool slate-navy elevation layers create clear spatial separation without relying on heavy drop shadows, while subtle radial stadium glows and diagonal geometric accents add kinetic energy.

The layout balances **high-impact athletic typography** with **clean e-commerce utility**. Sections breathe comfortably with generous vertical padding (`56px`), bounded by a crisp `1360px` container. Dense transactional elements — such as size selectors, price readouts, and multi-step checkout summaries — use disciplined tabular alignment and high-contrast WCAG AA text pairings so browsing feels effortless, trustworthy, and fast on both desktop and mobile.

---

## 2. Color Palette & Roles

### Primary Foundation
- **Deep Stadium Midnight (`#081423`)** — Root page canvas (`background` / `surface`), setting a cool, immersive matchnight tone.
- **Floodlit Pitch Black-Blue (`#070e18`)** — Used for the fixed header (`pitch-deep`), hero stage, featured catalog band, and footer to create alternating section rhythm.
- **Abyssal Matchnight (`#030f1d`)** — Deepest surface (`surface-container-lowest`) reserved for the top announcement strip.
- **Elevated Navy Dugout (`#0f1f33`)** — Primary product card surface (`pitch-card`) and category navigation strip, paired with **Active Dugout Slate (`#142842`)** on hover (`pitch-card-hover`).
- **Tactical Navy Surface Scale (`#101c2b` → `#152030` → `#1f2b3a` → `#2a3546`)** — Stepped container hierarchy (`surface-container-low` through `surface-container-highest`) for inputs, size chips, icon wells, and secondary panels.
- **Hairline Navy Border (`#1e3550`)** — Subtle structural dividers (`border-subtle`), typically applied at 40%–60% opacity to frame cards and sections without visual noise.

### Accent & Interactive
- **Electric Celeste (`#38b6ff`)** — Primary brand and action color (`primary-container` / `border-active`). Drives primary CTA buttons, active navigation pills, selected size chips, category card footers, focus rings, and key typographic highlights.
- **Celeste Hover Glow (`#8ccdff`)** — Lighter interactive tint (`surface-tint` / `primary-fixed-dim`) used for button hover states and subtle emphasis.
- **Soft Celeste Sky (`#90cfff`)** — High-legibility accent (`primary`) for announcement bar copy, avatar rings, and secondary highlights.
- **Deep Celeste Ink (`#00344f` / `#004566`)** — High-contrast dark ink (`on-primary` / `on-primary-container`) used atop celeste surfaces alongside `#070e18` for AAA readability.

### Typography & Text Hierarchy
- **Pure Jersey White (`#ffffff`)** — Primary headings, product titles, and active interactive labels (`text-primary`).
- **Crisp Ice White (`#d7e3f8`)** — Default body text (`on-surface` / `on-background`), softer than pure white for extended reading comfort on dark navy.
- **Cool Stadium Silver-Blue (`#9bb2cb`)** — Secondary descriptions, metadata, and inactive navigation links (`text-secondary`), calibrated for WCAG AA contrast on dark surfaces.
- **Muted Pitch Slate (`#5f7894`)** — Reserved strictly for search placeholders and non-critical decorative hints (`text-muted`); avoided for readable body copy.

### Functional States
- **Championship Trophy Gold (`#fbbf24`)** — Star ratings, "Retro" / "Edición Limitada" badges, and premium league labels (`gold-edition`).
- **Deep Crimson Alert (`#be123c`) & Matchday Crimson (`#ff385c`)** — Sale/discount badges and urgency tags (`sale-badge-strong`, `sale-badge`).
- **Supporter Heart Rose (`#ff4d6d`)** — Active favorite/wishlist heart state (`favorite-accent`).

---

## 3. Typography Rules

Goltex.uy pairs a condensed athletic display face with a geometric-humanist sans-serif and a technical monospace:

- **Display (`Barlow Condensed`)**: Condensed, uppercase-ready, and muscular (`400`, `600`, `700`, `800`). Evokes matchday jersey numbering and stadium scoreboards.
- **Body & UI (`Plus Jakarta Sans`)**: Clean, modern, and highly legible (`400`, `500`, `600`, `700`) for descriptions, navigation, forms, and checkout details.
- **Technical / Data (`JetBrains Mono`)**: Used selectively (`400`, `500`, `600`, `700`) for order codes, sizing measurements, and SKU/technical identifiers.

### Hierarchy & Weights
- **Hero Display (`H1`)**: `50px` mobile → `66px` tablet → `74px` desktop, `800` ExtraBold, `uppercase`, `line-height: 0.92`, `tracking-tight`, `text-balance`.
- **Section Heading (`H2`)**: `38px`–`48px`, `700`–`800` Bold/ExtraBold, `line-height: 0.94`–`1.0`, often pairing white lines with an italic Electric Celeste punchline.
- **Card / Sub-section Title (`H3` / `H4`)**: `19px`–`24px` in `Barlow Condensed` (`600`–`800`), used for jersey names, footer headings, and price readouts (`24px`–`26px` Bold).
- **Body Copy**: `14px`–`17px` in `Plus Jakarta Sans` (`400`), `leading-relaxed` (`1.6`), `text-pretty`.
- **Micro Labels & Badges**: `10px`–`12px` uppercase with wide tracking (`0.06em`–`0.16em`), `600`–`700` SemiBold/Bold.

### Spacing Principles
- Display headlines compress vertical rhythm (`leading-[0.92]`–`0.94`) to feel compact and poster-like, while body paragraphs open up (`leading-relaxed`) for scanability.
- Prices, review counts, and stock counters always apply `tabular-nums` so numbers align cleanly across product grids and checkout summaries.

---

## 4. Component Stylings

### Buttons
- **Primary CTA**: Solid Electric Celeste (`#38b6ff`) background with Floodlit Pitch (`#070e18`) text, `Barlow Condensed` `17px`–`20px` Bold, `rounded-xl` (`12px`), `min-h-11` or `min-h-12` (`44px`–`48px`). Transitions smoothly (`transition-colors`) to Celeste Hover Glow (`#8ccdff`), with subtle Motion lift (`y: -2`) and tap scale (`0.98`) on hero actions.
- **Secondary / Outline CTA**: Transparent background with `1px` Hairline Navy border (`#1e3550`), Pure Jersey White text, `rounded-xl`, `min-h-12`. Shifts to `pitch-card` fill and celeste border on hover.
- **Quick Action / Icon Buttons**: `40px × 40px` (`w-10 h-10`) minimum touch target; `rounded-full` for wishlist/header actions or `rounded-xl` for product quick-view.
- **Size Selector Chips**: `min-w-[36px] min-h-10`, `rounded-lg` (`8px`), `12px` SemiBold/Bold. Inactive uses `surface-container` (`#152030`) with `text-secondary`; active flips to solid `#38b6ff` with `#070e18` text.

### Cards & Jersey Showcase Containers
- **Product Card**: `bg-pitch-card` (`#0f1f33`) with `1px` `border-subtle/50` and `rounded-2xl` (`16px`). Top image vessel uses `aspect-[4/5]` with a subtle vertical gradient (`from-surface-container-high/40 to-pitch-card`) and `p-4` padding so full-bleed jersey cutouts float cleanly and scale `1.05` on hover (`duration-500`).
- **Category Bento Card**: `rounded-2xl` container with a `4:4.4` image stage (`surface-container-low`) anchored by a high-contrast solid `#38b6ff` bottom plinth (`#070e18` text + circular icon badge) achieving AAA legibility.

### Navigation
- **Fixed Dual-Tier Header**: `pitch-deep/95` with `backdrop-blur-md` and a `border-b` hairline. Top tier houses a slim `surface-container-lowest` announcement bar (`11px` uppercase); middle tier holds the Goltex logo, centered search bar (`max-w-xl`), and circular icon actions (Favorites, Cart, Account) with numeric badges.
- **Category Strip**: `bg-pitch-card` horizontal bar with `12px` uppercase links (`tracking-[0.06em]`). Active route uses a solid `#38b6ff` pill (`text-pitch-deep font-bold`); inactive items feature an animated `2px` celeste underline expanding from left on hover. Mobile collapses into a drawer with search and wrap-around category pills.

### Inputs & Forms
- **Search & Form Fields**: `surface-container-low` (`#101c2b`) or `surface-container` (`#152030`) fill, `1px` `border-subtle/60`, `rounded-lg` (`8px`) in header or `rounded-xl` (`12px`) in page sections, `min-h-11` (`44px`).
- **Focus State**: Global `2px solid #38b6ff` (`outline-offset: 2px`) on `:focus-visible`, plus `ring-1 ring-primary-container` on text inputs.

### Domain-Specific Components
- **Interactive Jersey Customizer & Order Flow**: Allows toggling official dorsal name/number and tournament patches, paired with a WhatsApp-first confirmation callout (`+598 99 450 202`) before payment coordination.
- **Teams Ticker**: Infinite horizontal marquee (`28s linear`) with edge alpha-fade masks (`5%`–`95%`), pausing automatically on hover, focus, or `prefers-reduced-motion`.

---

## 5. Layout Principles

### Grid & Structure
- **Max Content Width**: `1360px` centered container (`max-w-[1360px] mx-auto px-5`).
- **Responsive Grids**:
  - Hero: Asymmetric 2-column split on desktop (`6.5fr` editorial left / `5.5fr` 3D card showcase right).
  - Category Bento: `4fr` editorial intro / `8fr` 3-column card grid.
  - Catalog & Featured Grids: `1` column mobile → `2` columns tablet → `3`–`4` columns desktop (`gap-4` to `gap-6`), with optional horizontal list view in `/catalogo`.
- **Breakpoints**: Standard Tailwind mobile-first breakpoints (`sm: 640px`, `md: 768px`, `lg: 1024px`).

### Whitespace Strategy
- **Base Unit**: `4px` Tailwind spacing scale.
- **Section Rhythm**: Major homepage sections alternate backgrounds (`pitch-deep` ↔ `background`) with `py-14` (`56px`) vertical breathing room and `scroll-mt-[116px] sm:scroll-mt-[152px]` to clear the fixed header on anchor jumps.

### Alignment & Visual Balance
- Editorial copy is strictly left-aligned; announcement bars and floating badges are centered.
- Diagonal `-skew-x-12` radial celeste accents behind hero product showcases balance the heavy left-aligned `Barlow Condensed` headline.

### Responsive Behavior & Touch
- **Minimum Touch Targets**: All interactive controls (buttons, size chips, icon buttons, filter pills) enforce `min-h-10` (`40px`) or `min-h-11` (`44px`) for comfortable mobile tapping.
- **Motion & Accessibility**: GPU-friendly `cubic-bezier(0.22, 1, 0.36, 1)` transitions (`0.18s` fast, `0.24s` base, `0.45s` slow) and View Transitions (`180ms`/`220ms`), all respecting `prefers-reduced-motion: reduce`.

---

## 6. Design System Notes for Stitch Generation

### Language to Use
Describe the interface as a **"floodlit matchnight football jersey e-commerce experience"** with **"deep stadium navy surfaces"**, **"electric La Celeste sky-blue accents"**, and **"bold condensed scoreboard typography"**. Emphasize **crisp athletic contrast**, **clean product isolation**, and **tactile rounded-xl / rounded-2xl containers** rather than generic SaaS minimalism.

### Color References
- **Page Canvas**: Deep Stadium Midnight (`#081423`) and Floodlit Pitch Black-Blue (`#070e18`)
- **Card Surfaces**: Elevated Navy Dugout (`#0f1f33`) with Hairline Navy Borders (`#1e3550`)
- **Primary Brand & CTAs**: Electric Celeste (`#38b6ff`) with Deep Pitch text (`#070e18`)
- **Headlines & Body**: Pure Jersey White (`#ffffff`), Crisp Ice White (`#d7e3f8`), and Cool Stadium Silver-Blue (`#9bb2cb`)
- **Badges & Status**: Championship Trophy Gold (`#fbbf24`), Deep Crimson Alert (`#be123c`), Supporter Heart Rose (`#ff4d6d`)

### Component Prompts
- **Product Card**: *"Create a dark navy football jersey product card on a #0f1f33 surface with a subtle #1e3550 border and 16px rounded corners. Show the jersey centered in a 4:5 vertical gradient stage with a top-left gold or crimson badge and top-right circular favorite button. Below, display the league in uppercase #38b6ff, the jersey name in Barlow Condensed semibold white, star ratings in #fbbf24, price in bold #38b6ff, interactive size chips (S to XXL), and a full-width #38b6ff 'Comprar' button."*
- **Hero Stage**: *"Design a full-width #070e18 hero section with a subtle top-right celeste radial glow. On the left, stack an uppercase eyebrow with a short celeste bar, a bold uppercase Barlow Condensed headline ('LA PASIÓN' in white, 'SE LLEVA PUESTA.' in #38b6ff), a concise subtitle in #9bb2cb, and dual CTAs (solid #38b6ff primary button and outlined secondary button). On the right, place a skewed diagonal celeste backdrop behind a layered 3D jersey showcase card."*
- **Category Bento**: *"Build a two-column section on #081423 with left-aligned editorial typography in Barlow Condensed (ending in an italic #38b6ff accent line) and three vertical category cards on the right. Each card frames a jersey on #101c2b above a solid #38b6ff bottom bar containing a dark circular icon and bold #070e18 uppercase title."*

### Incremental Iteration
- Keep alternating section backgrounds (`#070e18` and `#081423`) when adding new bands so visual rhythm stays clear without heavy dividers.
- Always pair `#38b6ff` fills with `#070e18` or `#00344f` text (never white text on `#38b6ff`) to preserve high-contrast legibility.
- Ensure every new interactive element maintains at least `40px` height and `1px` `#1e3550` borders on dark containers.
