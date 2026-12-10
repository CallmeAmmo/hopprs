# HOPPRS Build Tracker

**Purpose:** Track the app in reviewable modules so we can see what is demonstrated, being built, and still outstanding.

**Status key:**
- `[x] Prototype` — demonstrated in the supplied standalone HTML; not production-ready.
- `[~] In progress` — current working module or draft; decisions or implementation remain.
- `[ ] Not started` — no implementation verified in this workspace.
- `[!] Blocked` — depends on a decision, access, or integration.

> The supplied HTML and handoff are product references. Prototype behavior is not counted as a live app feature. As of 9 Dec 2026, the React/Vite web app and local Node API run together on the developer machine. Local accounts, workspace isolation, and app flows are implemented; production infrastructure and venue integrations remain outstanding.

## Module checkpoints

### 0. Product definition and MVP scope — `[~] In progress`
- [x] Review the campaign studio prototype and experience handoff.
- [~] Draft an MVP boundary and identify decisions needed before implementation.
- [ ] Confirm first pilot venue type, campaign goal, and success measure.
- [ ] Agree P0 features and explicitly defer features that need trusted integrations.
- [ ] Sign off the product brief.

### 1. Guest experience and flow design — `[x] Prototype / [~] React web app`
- [x] Prototype campaign landing/home, persistent guest shortcuts, event programme, menu modes, featured items, detail sheets, and booking/menu routes.
- [x] Prototype optional event moment and January return concept.
- [x] Port Home, Menu, Tonight, More, item/package sheets, phase-dependent routes, optional settled table moment, and return information into the React guest experience.
- [x] Add no-menu, menu-link, sold-out, paused/rush, and phase changes without blocking core navigation.
- [x] Display both games across Tonight, Venue, Menu, Cart and More at all five sample restaurants. Tonight includes programme photography. Every Drinks menu includes beers, and the menu highlights today’s most-ordered foods or the venue’s featured dishes before orders arrive.
- [x] Give Beer Run a dedicated page with timed enrollment, synchronized table standings and a single 30% dessert reward for the winning table. Spin the Wheel opens in a dialog and unlocks after ten beers ordered by the enrolled guest during play.
- [x] Verify 25 guest tabs, two independent guest sessions, round cutoffs, repeat orders, timestamps, both single-dessert discounts and merchant receipts. Repeat the browser check locally with `npm run test:guest`.
- [ ] Complete screen-reader, focus management, reduced-motion, and browser QA.
- [ ] Approve mobile wireframes and content hierarchy.

### 2. Merchant campaign configuration — `[x] Prototype / [~] Local web app`
- [x] Prototype campaign selection, content editing, local image previews, draft/publish separation, and guest preview.
- [x] Implement local merchant account creation/sign-in, HTTP-only sessions, and workspace-scoped campaign authorization.
- [x] Implement local campaign editor, venue details, URL validation, image upload, preview, draft save, and versioned publish.
- [x] Create campaigns from a business-goal starting point; view version history and restore by publishing a new version.
- [ ] Add authenticated approval roles.
- [ ] Validate approved routes, schedule, offer terms, and content before publishing.

### 3. Campaign runtime and guest web app — `[~] Local web MVP`
- [x] Build a web guest page from the published campaign URL `/c/<slug>`.
- [x] Resolve published content and operational state from the local API.
- [~] Render event information, menu mode/route, booking route, and featured campaign content.
- [x] Reflect event-day pause and availability changes on the guest page.
- [x] Add downloadable QR generation, venue contact/address/map details, and published campaign schedule.
- [ ] Add production stale-content fallback and multi-device production performance handling.

### 4. Menu, booking, and venue routes — `[x] Prototype / [~] Local web app`
- [x] Prototype featured items and the three menu modes: featured plus existing ordering, existing menu link, or staff help.
- [x] Prototype booking/RSVP/walk-in information routes.
- [x] Configure menu and booking URLs with http/https validation; guest CTAs open those destinations.
- [ ] Confirm route behavior with pilot venue; no duplicate ordering or unapproved price claims.

### 5. Operations console — `[x] Prototype / [~] Local web app`
- [x] Prototype event phase controls, pause, rush, sold-out, quota, and illustrative signal toggles.
- [x] Save local phase, pause, sold-out, rush, quota, signal and synthetic-proof controls through the local API.
- [x] Record operator reason, expiry and override audit history; automatically clear expired temporary flags.
- [x] Enforce promotion eligibility in server-issued guest state while keeping essential guest navigation available.
- [x] Require an authenticated workspace session for operator controls and campaign data.
- [ ] Add role-based operator permissions and server push for production realtime.
- [ ] Rehearse event-day late schedule, cancellation, sold-out, and service-rush scenarios.

### 6. Optional activity and return features — `[x] Prototype / [~] Local services`
- [x] Prototype one physical-event-linked interaction, recap, and capped return-offer concepts.
- [ ] Approve the real-world purpose, host workflow, terms, eligibility, and service guardrails.
- [x] Persist one activity response or skip per anonymous session; validate settled phase, live phase, and campaign configuration server-side.
- [x] Issue one capped, idempotent, terms-pinned demo return grant per session when phase, quota and proof rules permit.
- [ ] Keep reward and spend-based eligibility off until trusted proof and redemption processes exist.

### 7. Data, analytics, and reporting — `[x] Demo counters / [~] Local interaction reporting`
- [x] Prototype session-only counters and interaction log.
- [ ] Define event names, deduplication, denominators, retention, and reporting permissions.
- [x] Record deduplicated page opens and menu/booking/item/activity/return intent, with guest sessions held in HTTP-only cookies.
- [x] Show intent counts, event log, and CSV export; avoid counting the in-studio preview.
- [ ] Label click/intent metrics separately from confirmed booking, attendance, sale, and redemption.
- [ ] Add trusted proof adapters only when a pilot integration is available.

### 8. Platform, privacy, and security — `[~] Local foundation / [ ] Production readiness`
- [x] Select React + Vite for the modular web app foundation; mobile app work is deferred.
- [ ] Select hosting, environments, and production deployment approach.
- [~] Define anonymous session state and event minimization for the local build.
- [x] Validate local uploads, URLs, campaign fields, operator expiry, and claim quota server-side.
- [x] Scope local campaign reads and writes to the authenticated workspace; rate-limit local account attempts.
- [ ] Implement production tenant isolation, merchant roles, data retention, abuse protection and managed storage.
- [ ] Implement consent and contact preferences only if contact collection is in MVP.
- [ ] Review child/family safeguards, accessibility, and applicable venue/legal requirements.

### 9. Quality, pilot, and launch readiness — `[x] Prototype checks / [ ] App QA`
- [x] Handoff reports static checks and 183 prototype assertions; no production or browser/device validation.
- [ ] Add app-level tests for campaign states, permissions, route validation, and data isolation.
- [ ] Perform mobile, keyboard, screen reader, reduced-motion, low-bandwidth, and browser QA.
- [ ] Run a real non-event pilot and record service and commercial baselines.
- [ ] Complete go/no-go review, support ownership, and operational rehearsal.

### 10. Demo and pitch package — `[ ] Not started`
- [ ] Prepare a repeatable demo using approved venue assets and clearly identified sample data.
- [ ] Show operator setup, guest experience, event controls, and honest reporting in one narrative.
- [ ] Use pilot evidence and stated limitations in the restaurant/investor pitch.

## Current MVP proposal

Initial implementation should prioritize: a mobile campaign page; venue-owned booking/menu routes; programme and essential event information; featured content; a small merchant editor with preview and publish; basic event-day pause/sold-out controls; and honest interaction reporting. Optional activities can be included only after the pilot venue approves their purpose and operating process. Payments, ordering, automated messaging, social popularity claims, and spend-based rewards are excluded until their real integrations and policies are confirmed.

## Current implementation — `[~] In progress`

- [x] Modular React + Vite app shell and shared campaign data.
- [x] Local Node API and JSON data store persist campaign drafts, published versions, operational state, and interaction events.
- [x] Studio uses the five campaign concepts and sample assets from the supplied HTML prototype.
- [x] Campaign studio creates campaigns from the five supplied starting points; edits venue, headline, content, items, media, programme, routes, activity and return terms; saves drafts, publishes snapshots and restores versions.
- [x] Published campaigns have QR downloads, public guest routes, anonymous session continuity, and server-validated activity/return flows.
- [x] Operations console controls phase, pause, rush, sold-out, capped allocation, illustrative signals and explicitly synthetic bill proof with expiry and audit records.
- [x] Decision inspector applies deterministic rules; deduplicated interaction counts, event log, CSV, and preview/test separation distinguish intent from commercial outcomes.
- [x] Production build completes; local dev app runs at `http://localhost:5173/` with API at `http://127.0.0.1:4174/`.
- [x] Add local merchant registration/sign-in, sample workspace entry, HTTP-only sessions, logout, and workspace-scoped management APIs.
- [ ] Add production-grade account recovery, managed database/backup, hosting, and deployment configuration.
- [ ] Complete browser, desktop web, responsive, and accessibility QA before pilot use.

## Stage 0 working draft — Product definition

- **Product:** A configurable, QR/link-based restaurant campaign experience that helps guests make a useful event or dining decision and helps venues measure qualified interest and verified outcomes where data is available.
- **Primary users:** Restaurant operator/marketer configuring a campaign; guest viewing it on a phone; event manager applying live operational controls.
- **Proposed first pilot:** One venue and one campaign, using the venue's real approved event content and existing booking/menu destinations. Exact venue type and campaign goal remain open.
- **Proposed first success measure:** Agree one operational guardrail (for example, time-to-menu or staff complaints) and one business measure. If no trusted transaction/booking source exists, report guest actions as intent, not sales or bookings.
- **MVP principle:** HOPPRS presents and routes guests; the venue's existing systems remain authoritative for booking, menu, ordering, payment, and confirmed transactions.
- **Open decisions:** Pilot venue and event; primary campaign objective; required language/branding; account and operator model; hosting/stack constraints; whether an optional interaction belongs in the first pilot; available proof/reporting integrations.

## Update rule

Move a checkpoint to `[x]` only when its stated acceptance evidence exists in the app or an approved project artifact. Keep prototype-only evidence labelled as prototype. Record blockers and the next concrete action in the relevant module.
