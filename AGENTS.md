# HOPPRS engineering notes

## Design and implementation
- Keep the guest experience mobile-first and hospitality-led, using the forest, ivory, copper, charcoal, and stone tokens in `src/design-system.css`.
- Preserve existing routes, API contracts, session behavior, campaign rules, and guest/merchant business logic during UI work.
- Keep guest discovery and participation usable without menu or POS integrations.
- Prefer the existing React components, CSS architecture, and Lucide icons. Avoid adding dependencies for visual-only improvements.
- Use editorial serif type for selective guest headings and sans-serif type for functional content and merchant operations.
- Maintain visible keyboard focus and respect reduced-motion preferences.

## Validation
- Use the existing `npm run build` and `npm run test:guest` scripts when validating UI changes.
- Inspect guest and merchant routes at mobile and desktop widths when browser tooling is available.
- Report any validation limits and distinguish demo data from verified restaurant transactions.
