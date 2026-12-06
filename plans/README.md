# Animation Improvement Plans (`ef9130f`)

Generated from `/improve-animations` audit of `src/` against Emil Kowalski's animation principles (`AUDIT.md`).

| # | Plan | Severity | Category | Status |
| :--- | :--- | :--- | :--- | :--- |
| 001 | [001-admin-progress-scalex.md](001-admin-progress-scalex.md) | HIGH | Performance | DONE |
| 002 | [002-gate-hover-and-trim-card-motion.md](002-gate-hover-and-trim-card-motion.md) | HIGH | Purpose / Performance / A11y | DONE |
| 003 | [003-origin-anchored-dropdowns.md](003-origin-anchored-dropdowns.md) | HIGH | Physicality & origin | DONE |
| 004 | [004-reduced-motion-opacity-and-css-guards.md](004-reduced-motion-opacity-and-css-guards.md) | HIGH | Accessibility | DONE |
| 005 | [005-compositor-transforms-no-layoutid.md](005-compositor-transforms-no-layoutid.md) | HIGH | Performance | DONE |
| 006 | [006-explicit-motion-ease-tokens.md](006-explicit-motion-ease-tokens.md) | MEDIUM | Easing & duration | DONE |
| 007 | [007-asymmetric-press-feedback.md](007-asymmetric-press-feedback.md) | MEDIUM | Physicality & Interruptibility | DONE |
| 008 | [008-cap-ui-durations-ease-out.md](008-cap-ui-durations-ease-out.md) | MEDIUM | Easing & duration | DONE |
| 009 | [009-consolidate-motion-tokens.md](009-consolidate-motion-tokens.md) | MEDIUM | Cohesion & tokens | DONE |
| 010 | [010-gate-hero-3d-tilt-fine-pointer.md](010-gate-hero-3d-tilt-fine-pointer.md) | MEDIUM | Accessibility / Performance | DONE |
| 011 | [011-view-transition-depth.md](011-view-transition-depth.md) | LOW | Physicality & origin | DONE |
| 012 | [012-card-grid-stagger.md](012-card-grid-stagger.md) | LOW | Cohesion & tokens | DONE |

## Recommended Execution Order & Dependencies

1. **Tokens & CSS foundation first:** `009` → `002` → `007` (establishes `--ease-out`, `@custom-variant hover-fine`, and `.ds-press` in `src/app/globals.css` and `src/lib/motion.ts`).
2. **HIGH performance & physicality fixes:** `001`, `005`, `003`, `004` (`004` and `005` both touch `CartDrawer.tsx`, `StoreModals.tsx`, `CheckoutEditModal.tsx`, and `HomeSorteoModal.tsx` — run `005` before `004` or together).
3. **MEDIUM & LOW polish:** `006`, `008`, `010`, `011`, `012` (`012` depends on `--ease-out` from `009`).
