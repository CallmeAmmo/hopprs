---
name: hopprs-project
description: Develop, maintain, and review the HOPPRS restaurant campaign platform in this repository. Use for guest web flows, merchant campaign studio, local API and persistence, service operations, menus, reservations, games, rewards, and project-aware UI changes.
metadata:
  short-description: HOPPRS project engineering guide
---

# HOPPRS project engineering skill

Apply this skill to tasks in the HOPPRS repository. First understand the user's requested outcome, then inspect the current implementation and applicable project notes. This guide summarizes the current system; code is the authority when behavior has changed.

## Product at a glance

HOPPRS is a React web application for restaurant campaign experiences, with a local Node API. It has two audiences:

- **Guests:** discover sample campaigns, open a restaurant's public campaign page, view venue/programme/menu details, join or book a demo reservation, participate in table ordering and games, and see campaign activity.
- **Restaurant operators:** create and edit campaign drafts, preview and publish guest pages, manage event-day state, inspect interaction metrics and service orders.

The current repository is a local pilot/demo build. It is not a deployed or production-ready restaurant service. Native mobile applications are deferred. Venue-owned menu, booking, payment, POS, and transaction systems remain authoritative; integrations are not implied by a UI flow.

## Repository map

| Path | Responsibility |
| --- | --- |
| `src/App.jsx` | Top-level route switch, guest discovery, authentication gate, merchant studio shell |
| `src/components/PublicCampaign.jsx` | Loads and presents a published public campaign |
| `src/components/GuestPreview.jsx` | Shared guest-facing campaign shell and many venue, tab, table, checkout, and sheet flows |
| `src/components/RestaurantMenu.jsx` | Menu categories, featured items, item interactions |
| `src/components/TonightProgramme.jsx` | Tonight programme presentation and event detail |
| `src/components/GameBanner.jsx` | Beer Run and Spin the Wheel entry, status and dialogs |
| `src/components/ReservationForm.jsx` | Reservation flow UI |
| `src/components/CampaignEditor.jsx` | Merchant campaign selection and draft editing/publishing controls |
| `src/components/OperationsPanel.jsx` | Campaign phase, promotion availability, operational controls, history and metrics |
| `src/components/ServiceOrders.jsx` | Merchant view of local demo service orders |
| `src/components/GuestPreview.jsx` | Studio guest preview; preview actions must remain distinct from recorded campaign outcomes |
| `src/data/campaigns.js` / `campaigns.json` | Seed campaigns, campaign fields, campaign phases and templates |
| `src/data/menus.js`, `games.js`, `rewards.js`, `tonight-lineup.js` | Sample/demo menu, game, reward and entertainment data |
| `src/lib/api.js` | Frontend API client and JSON request handling |
| `src/lib/guest-navigation.js` | Shared guest tab/navigation behavior |
| `server/index.js` | HTTP API, auth, validation, campaign lifecycle, guest actions, reservations/orders, operations and metrics |
| `server/store.js` | JSON persistence, initial seed state, migrations, serialized writes, public campaign projection |
| `server/rounds.js` | Game rounds, registration, table standings, eligibility and reward redemption rules |
| `src/design-system.css` | Shared palette, focus, responsive refinements and reduced-motion behavior |
| Other `src/*.css` and component CSS | Existing design layers; inspect import order and cascade before adding overrides |
| `scripts/dev.js` | Starts local web and API processes |
| `scripts/guest-e2e.mjs` | End-to-end guest journey and merchant receipt checks |
| `docs/tonight-lineup.md` | Demo lineup limits, timezone behavior, image credits and future integration needs |
| `docs/consumer-ui-audit.md` | Consumer route/state visual and functional audit checklist |
| `HOPPRS_BUILD_TRACKER.md` | Feature checkpoint evidence and project backlog |
| `AGENTS.md` | Required project conventions and validation guidance |

## Routes and local runtime

- `/` — guest discovery and search.
- `/merchant` and `/merchant/...` — merchant authentication and workspace studio.
- `/c/<slug>` — published guest campaign; guest tabs use query/tab state and nested game route(s) are implemented by the guest UI.
- `/api/...` — local Node API. Read the frontend client and corresponding server handler before changing an API interaction.

Run with `npm run dev`. By default Vite serves the app at `http://localhost:5173/` and the API listens at `http://127.0.0.1:4174/`. `HOPPRS_API_PORT` changes the API port. `HOPPRS_COOKIE_SECURE=1` adds the Secure cookie attribute for an appropriately configured HTTPS environment.

The API initializes `data/hopprs-local.json` from seeds and persists workspaces, users, hashed passwords/session tokens, campaign drafts, published versions, operations, guest interaction state, orders, table visits, and games. This path is ignored by Git. Do not overwrite or expose local user data while inspecting or validating. The store serializes updates and writes atomically; preserve those guarantees when changing persistence.

## Main domain flows

### Campaign lifecycle

Campaigns begin from seed/template content. An operator edits a draft, saves it, previews it, and publishes an immutable numbered snapshot. Rollback republishes selected historic content as a new version, retaining history. The public page reads published content while operational controls can change guest eligibility/state. Preserve this separation between draft and published versions.

The editor performs user-facing checks, but server validation is authoritative. Keep campaign schema validation, URL and image validation, required schedule/item fields, offer/activity/return completeness, and menu-mode rules aligned across client and server. Never trust the client to enforce permissions, quotas, phases, or claim eligibility.

### Guest sessions, participation and metrics

Guests receive an anonymous HTTP-only session cookie. Session continuity scopes actions such as optional activity, table participation, ordering and game entry. Preserve cookie behavior and avoid adding unnecessary personal data. Recorded event IDs are deduplicated. Studio preview activity is excluded from campaign reporting.

Activity is optional and phase-gated; the server validates whether the guest is settled and the activity is live/configured. Return benefits are capped and terms-pinned and are issued only when campaign phase, quota, pause and proof rules permit. Simulated proof is explicitly synthetic. Keep page opens and other intent events labeled as intent; never relabel them as bookings, attendance, orders, sales, or redemptions.

### Menu, booking and ordering

Campaign menu modes include native/in-app demo menu, an existing venue menu link, or no menu integration/staff help. Booking and venue routes are venue-owned external destinations when configured. Preserve the ability to discover and participate without POS or menu integrations.

The local app includes demo reservation, cart, checkout, receipt/history, table visit and merchant service order flows. Make clear which operations are simulated. Maintain server-side validation and the source of truth for order totals, discount eligibility, table ownership and order history. Do not describe a demo order as a restaurant transaction.

### Entertainment lineup

`src/data/tonight-lineup.js` provides illustrative schedules and local image derivatives; its performer names, times, locations, and availability are not confirmed bookings or verified events. The UI derives Live now / Up next / Completed using `Asia/Kolkata`, including overnight ranges. Keep the detail sheet informational; direct booking stays on the Venue tab and the Tonight join-reservation action remains its separate flow. See `docs/tonight-lineup.md` before modifying schedule data or proposing a production feed; a future multi-country source should use venue IANA timezones and approved event/asset data.

### Games and rewards

Beer Run uses timed rounds, guest enrollment with a table, synchronized standings and one winning-table dessert reward. Spin the Wheel enrollment and play are governed by the live round and configured order threshold; a reward is single-use. The browser test demonstrates multiple sessions, cutoffs, repeat orders, timestamps, discounts and merchant receipts. Consult `server/rounds.js` and the E2E flow before changing these rules. Keep eligibility and reward redemption server-owned. Do not use a UI-only condition to grant a reward.

### Merchant operations and reporting

Operators can change campaign phase and temporary pause, sold-out, rush, quota, signal and synthetic-proof state. Temporary overrides carry a reason/expiry and audit history; expired flags are cleared. Server state controls guest eligibility while essential guest navigation stays available. Management data and operations require an authenticated workspace session and must remain workspace-scoped.

Metrics include deduplicated page opens, guest intent, event logs and CSV export. Signals and proof toggles in the demo are not verified operational/transaction data. Preserve the separation among intent, illustrative signals, simulated proof and verified commercial outcomes.

## UI implementation conventions

- Follow `AGENTS.md`: mobile-first, hospitality-led guest experience using forest, ivory, copper, charcoal/ink and stone tokens in `src/design-system.css`.
- Use the existing React component/CSS architecture and Lucide icons. Avoid dependencies for visual-only changes.
- Use editorial serif selectively for guest headings; use sans-serif for functional and merchant content.
- Preserve visible keyboard focus, reduced-motion preferences, semantic labels, and usable touch targets. Avoid breaking keyboard operation of dialogs/sheets.
- CSS is split across multiple legacy and refinement files imported by `src/App.jsx`; inspect selectors, breakpoints, and import order before overriding styles.
- If a task changes a guest or merchant experience, inspect the affected route at narrow and desktop widths when browser tooling is available. Consult `docs/consumer-ui-audit.md` for known route/state review gaps.

## API, security and state-change guidance

- Treat API request/response shape and cookie/session behavior as contracts. Search `src/lib/api.js`, its callers, and `server/index.js` together before modifying them.
- Keep authorization and business rules in the server. Preserve workspace ownership checks for campaign reads, writes, publish, rollback, metrics, events, orders and operational changes.
- Keep authentication cookie attributes and token hashing behavior intact unless the user specifically asks for an auth change. Registration and login protections are local foundations, not a complete production identity system.
- Validate all untrusted request fields, uploads and URLs server-side. Avoid logging passwords, raw session tokens, or unnecessary guest information.
- When changing store shape, update initialization and migration logic in `server/store.js`; consider older local schema versions and retain existing campaign data.
- Be careful with test fixtures and local persistent data. `npm run test:guest` creates an isolated `.guest-e2e-*` fixture and cleans it up; do not point test validation at the user's normal local store.

## Project workflow

1. Read the repository `AGENTS.md` and task-relevant sections of `HOPPRS_BUILD_TRACKER.md`, README, docs, and implementation.
2. Identify the affected routes, components, API contracts, persistence paths, and business invariants before editing.
3. Make a focused change in the existing architecture. Keep demo/sample content clearly identified and preserve unrelated flows.
4. For UI/behavior changes, validate with the project scripts below when appropriate and available. Inspect relevant route states at mobile and desktop widths when browser tooling is available.
5. Update `HOPPRS_BUILD_TRACKER.md` only when the stated acceptance evidence exists. Do not mark prototype evidence as app implementation or a local demo as production readiness.
6. In the handoff, summarize what changed and what was actually verified. State validation limits plainly.

### Commands

```sh
npm install
npm run dev
npm run build
npm run test:guest
```

`npm run test:guest` runs a build and the Playwright Core end-to-end guest suite. Use the existing scripts rather than inventing a separate test framework. Run validation when the task calls for implementation verification or project guidance requires it; report exact commands and outcomes.

## Production readiness boundary

Current limitations include local JSON persistence, local/demo account handling, no managed backup/deployment setup, no trusted POS/payment/booking integration, no production role/approval model, and remaining accessibility/browser/device QA. Retention, consent, production abuse controls and applicable venue/legal requirements also need decisions. Use `README.md` and the build tracker for the latest status. Never present the system as production-ready or claim verified restaurant transactions unless the repo contains current evidence for that claim.
