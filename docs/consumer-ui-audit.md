# HOPPRS consumer UI audit checklist

Scope: consumer-facing journeys only. Merchant routes and shared merchant components are excluded. Preserve all campaign, reservation, table, ordering, game, session, eligibility, and reward logic.

## Routes and journey map

| Route / state | Components | Visual review | Functional review | Status |
|---|---|---:|---:|---|
| `/` discovery, search, loading/empty/results, carousel | `GuestHome` in `src/App.jsx`; `.guest-home` rules | Reviewed at desktop/mobile | Covered by existing guest E2E | Editorial hero, mobile card rail, search/empty treatment refined; screenshots saved |
| `/c/:slug` venue / programme | `PublicCampaign`, `GuestPreview`, `TonightProgramme` | Reviewed at desktop/mobile | Covered by existing guest E2E | Venue atmosphere and programme hierarchy refined |
| `/c/:slug?tab=home` venue and table | `GuestPreview` | Reviewed at mobile | Covered by existing guest E2E | Table selection and existing states retained |
| `/c/:slug?tab=menu` menu and category filters | `RestaurantMenu` | Reviewed at mobile/desktop | Covered by existing guest E2E | Accurate dish photography, specials and category controls refined |
| `/c/:slug?tab=order` cart, receipt, bill history | `GuestPreview` | In progress | Covered by existing guest E2E checkout/receipt flows | Visual refinement remains for less common receipt/history states |
| `/c/:slug?tab=more` venue details / recap | `GuestPreview` | In progress | Covered by route/tab E2E | Information hierarchy review remains |
| `/c/:slug/games/beer-run` live/upcoming/ended/leaderboard/reward | `GameBanner` | Reviewed on mobile | Covered for round eligibility and reward rules | Empty/live game presentation refined; all schedule phases not individually staged |
| Wheel dialog: eligible/locked/upcoming/live/threshold/reward/ended | `GameBanner.WheelDialog` | Eligible dialog reviewed on mobile | Covered for round-only eligibility and reward rules | Wheel/progress styling refined; no spin or reward-state mutation performed |
| Table modal: input/QR/error/join | `GuestPreview` | In progress | Table synchronization covered by guest E2E | Every error/camera state not visually staged |
| Reservation: date/time/loading/error/confirmed | `ReservationForm`, `GuestPreview` | In progress | Existing guest E2E booking flow | Demo availability messaging preserved; every error state not staged |
| Invite host/join/reservation join/invalid invite | `GuestPreview` | In progress | Existing guest E2E invitation/table paths | Invalid and expired variants not visually staged |
| Customize dish / item / package / booking dialogs | `GuestPreview` | In progress | Existing checkout E2E | Sheet focus behavior refined; each dialog variant not visually staged |
| Activity choice / skip / settled / return benefit / verification | `GuestPreview` | Implemented; visual review pending | Not included in current guest E2E report | Phase-dependent states need safe staged data for complete verification |

## Component inventory

| Component | File | Consumer journey | Review status |
|---|---|---|---|
| `GuestHome` | `src/App.jsx` | discovery | Refined; desktop/mobile reviewed |
| `PublicCampaign` | `src/components/PublicCampaign.jsx` | all public venue routes | Refined; venue reviewed |
| `GuestPreview` | `src/components/GuestPreview.jsx` | venue, table, tabs, ordering, all sheets | Scoped consumer shell, keyboard-accessible sheets and phase-gated activity prompt; uncommon states remain |
| `TonightProgramme` | `src/components/TonightProgramme.jsx` | tonight | Editorial event timeline and relevant non-duplicated photos refined |
| `RestaurantMenu` | `src/components/RestaurantMenu.jsx` | menu/cart entry | Item hierarchy, categories and accurate photography refined |
| `ReservationForm` | `src/components/ReservationForm.jsx` | reservation sheet | Existing demo availability disclaimer retained |
| `GameBanner` | `src/components/GameBanner.jsx` | game entry, Beer Run, wheel | Game progress and reward presentation refined; logic unchanged |
| `WheelDialog` | `src/components/GameBanner.jsx` | spin wheel | Wheel/dialog refined; eligible state reviewed, reward states pending |
| `RoundChoice` | `src/components/GameBanner.jsx` | multi-round games | Existing selection logic retained |
| `GuestNavigation` | `src/lib/guest-navigation.js` | public tabs/back | Routing behavior unchanged; consumer styling scoped |
| `campaigns` data | `src/data/campaigns.js`, `src/data/campaigns.json` | venue copy/theme/assets | Content source only; no business data changes |
| `game` definitions | `src/data/games.js` | wheel/relay | Rules and scheduling unchanged |
| menu catalog | `src/data/menus.js` | menu | Supplied/demo catalog unchanged |
| reward calculation | `src/data/rewards.js` | cart discount | One-unit/one-reward calculation unchanged |
| `Button` primitive | `src/components/ui/button.jsx` | shared | No global merchant appearance change |
| Merchant-only components | `CampaignEditor`, `OperationsPanel`, `ServiceOrders`, `Sidebar` | merchant routes | Out of scope; no merchant visual changes in this pass |
| `AuthScreen`, `Studio` | `src/App.jsx` | merchant routes | Out of scope; no merchant visual changes in this pass |

## Visual verification checkpoints

Verified in Playwright at mobile 390×844 and desktop 1440×900; no horizontal document overflow at either width. Browser console reported 0 errors and 0 warnings. `npm run test:guest` passed, including production build and guest E2E coverage for 40 venue tabs, programme photos, food trends, Drinks beers, synchronized tables, wheel eligibility, single-unit discounts, checkout and merchant receipts. Screenshots are in `artifacts/consumer-*.png`; available before-state captures are in `artifacts/pre-redesign-*`.

Still pending: intermediate/360px widths, every modal error/success variant, all scheduled game phases, reduced-motion behavior via OS preference, and phase-dependent activity/return-benefit screens. Live demo reservations and orders were not submitted during manual browser review.

## Tonight entertainment rollout

- [x] Added venue-tailored demonstration lineups to all eight current demo restaurants and a generic fallback for future campaign IDs.
- [x] Removed reservation CTAs from the lineup and performance detail. Existing reservation journeys remain elsewhere; Tonight keeps the existing join-reservation action.
- [x] Performance detail now returns to venue details. Variable time ranges and overlap annotations are calculated from the schedule data.
- [x] Playwright verified Tonight on all eight current demo venue routes at 390px: each has a demo label and performance cards, with no page overflow, failed lineup images or reservation CTA inside the lineup.
- [x] Refreshed screenshot checks for the café lineup/timeline and the entertainment detail at mobile and desktop widths.
- [x] Used IST time-aware live/upcoming/completed labels and verified overlapping live/upcoming states at a simulated 21:30 IST.
- [x] Checked horizontal overflow at 360, 390, 768, 1280 and 1440px widths. Entertainment images loaded successfully and console errors were zero on valid demo routes.
- [x] Final `npm run test:guest` passed; build and guest E2E checks both passed.
- [ ] Production event data integration remains pending; current lineups are labeled demonstration content and are not venue-confirmed.
- [ ] Automated guest E2E does not yet assert the entertainment schedule or detail sheet.
