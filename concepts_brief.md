# Mobile Experience Redesign (Storefront 360px–639px)

* **Author:** Profe Matias Prestes
* **Date:** 2026-12-01

## Overview

Redesign and audit the mobile layout and navigation (`360px–639px`) across the public **Goltex.uy** storefront (`/`, `/catalogo`, `/producto/[slug]`, `/checkout`, `/cuenta`, `/login`, `/registro`, `/contacto`). Today, mobile shoppers lose direct access to their account because the header account link uses `hidden sm:flex`, while packing 5 action icons next to the brand lockup at `360px` leaves under `88px` of horizontal room and risks overflow. The target is 1-tap account access, zero horizontal scroll from `360px` upward, touch targets of at least `44×44px`, and unobstructed WhatsApp-first checkout and auth forms.

## Analysis

### 1. Resolving the `360px` Header Crowding vs. Account Access Contradiction
At `360px` viewport width, `Header.tsx` currently renders `px-5` (`40px` total horizontal padding) plus 5 right-side `min-w-10` (`40px`) buttons with `gap-2` (`232px` total), leaving less than `88px` for the `w-10 h-10` logo and `text-2xl` `GOLTEX.UY` wordmark. Adding a sixth `44px` Account button to the top bar would overflow or crush the brand mark.

* **Resolution (Inventive Transform):** Keep the top bar minimal below `640px` (brand lockup, search trigger, menu button—moving secondary toggles like theme/favorites into the mobile drawer) and introduce a **4-item Mobile Bottom Navigation Bar** (`Inicio`, `Catálogo`, `Carrito`, `Cuenta / Ingresar`) on browsing routes.
* **Collision Prevention:** Suppress the bottom navigation bar on transactional and form-heavy routes (`/producto/[slug]`, `/checkout`, `/login`, `/registro`, `/recuperar-contrasena`, `/restablecer-contrasena`, and `/admin`) so it never stacks on top of sticky purchase/checkout CTAs or covers focused inputs when the mobile virtual keyboard opens.

### 2. Touch Targets, Horizontal Overflow, and Form Usability
* **Touch Targets:** Upgrade interactive mobile controls (header actions, filter chips, size pills, quantity `+/-`, drawer close buttons, footer links) from `40px` (`min-h-10`) to `>= 44×44px` (`min-h-11 min-w-11`) with at least `8px` spacing between adjacent controls.
* **Overflow Containment:** Apply `overflow-x: clip` (rather than `overflow-x: hidden`, preserving `position: sticky`) on page containers, constrain decorative blur elements inside clipped wrappers, and convert wide multi-label steppers (`/checkout` 4-step indicator) and filter bars (`/catalogo`) into compact mobile summaries or contained horizontal scrollers (`overflow-x-auto`) so `document.documentElement.scrollWidth <= window.innerWidth` holds at `360px`.
* **Virtual Keyboard Safety:** Use `dvh` sizing, `scroll-margin-bottom` on form inputs, and `inputMode`/`autoComplete` attributes across `/login`, `/registro`, `/cuenta`, `/checkout`, and `/contacto` so the on-screen keyboard does not obscure active inputs or submit actions.

### 3. Codebase & Operational Constraints
* **Large Client Views:** `CheckoutView.tsx` (`1348` lines) and `CatalogView.tsx` (`898` lines) are single-file client orchestrators; mobile layout adjustments must stay localized or extract small presentational helpers without altering `StoreContext` persistence or WhatsApp handoff URLs (`src/lib/commerce.ts`).
* **Hydration & React 19 Rules:** Any mobile navigation or badge state reading client-only stores must reuse `useSyncExternalStore` (as in `Header.tsx`) and CSS breakpoints (`sm:`/`md:`) rather than `useEffect` `setState` calls.
* **Verification Gap:** Because the repository has no Playwright or Vitest runner configured, mobile verification depends on `tsc`, `eslint`, `next build`, and explicit viewport inspection at `360×800`, `390×844`, and `639×844`.

## Goals vs. Non-Goals

* **In-Scope Goals:**
  * Persistent 1-tap mobile access to `/cuenta` (or `/login` when signed out) on browsing routes without crowding the `360px` top bar.
  * Zero horizontal overflow (`scrollWidth <= innerWidth`) from `360px` to `639px` across all public storefront pages.
  * Minimum `44×44px` touch targets on all mobile interactive controls.
  * Non-colliding sticky purchase/checkout CTAs and keyboard-safe auth/checkout/contact forms.
  * Preservation of existing `globals.css` design tokens and WhatsApp-first order flow (`+598 92 864 559`).

* **Out-of-Scope Non-Goals:**
  * Mobile redesign of `/admin` and `/admin/**` routes.
  * Changes to desktop (`>= 1024px`) visual hierarchy beyond shared component cleanup.
  * Introducing new UI component libraries or an automated E2E test framework in this phase.
  * Altering Prisma database schemas, Auth.js flows, or WhatsApp-first business rules.

## Alternatives Weighed

* **Adding Account icon directly into the `360px` top header:** Rejected because 6 action icons plus the brand lockup cannot fit in `360px` at `44×44px` tap targets without horizontal overflow or shrinking the logo below legible size.
* **Keeping Account access only inside the hamburger menu:** Rejected because shoppers cannot tell at a glance whether they are signed in or reach `/cuenta` in one tap.
* **Showing the Mobile Bottom Nav on every route globally:** Rejected because it collides with sticky Add-to-Cart (`/producto/[slug]`), sticky checkout step bars (`/checkout`), and virtual keyboards on `/login` and `/registro`, and leaks storefront chrome into `/admin`.

## Key Decisions & Staging for Next Steps

1. **Top Header + Mobile Bottom Nav Split:** Compact the `< 640px` top header (`Logo` + `Search` + `Menu`) and render a `MobileBottomNav` (`Inicio`, `Catálogo`, `Carrito`, `Cuenta`) on browsing routes only.
2. **Route-Scoped Suppression:** Hide `MobileBottomNav` on `/producto/*`, `/checkout`, `/login`, `/registro`, `/recuperar-contrasena`, `/restablecer-contrasena`, and `/admin`.
3. **Global `44px` Mobile Tap-Target Floor & `360px` Overflow Audit:** Audit and patch `Header.tsx`, `CartDrawer.tsx`, `HomeView.tsx` + `components/nueva/*`, `CatalogView.tsx`, `ProductDetailView.tsx`, `CheckoutView.tsx`, `ContactView.tsx`, `AuthCard.tsx`, `AccountDashboard.tsx`, and `Footer.tsx`.
