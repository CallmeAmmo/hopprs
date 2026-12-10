# HOPPRS | NYE 2027 — Marketing experience & engineering handoff V2
**8 December 2026 · Product / marketing / engineering alignment · Varshnaya Dutt meeting feedback**
**Pilot:** Thursday 31 December 2026 → Friday 1 January 2027, venue local time Asia/Kolkata  
**Companion:** `HOPPRS_NYE_2027_Campaign_Studio_V2.html` — offline interactive, synthetic-data prototype.
**Precedence:** This document **supersedes V1's guest navigation and marketing orchestration**; retain V1's underlying tenancy, security, idempotency, proof, fallback, eligibility and rollout constraints. Do not read the V1 seven-screen story as required steps. V1 is retained as historical baseline. The prototype is a concept and implementation target, not a claim that current production implements it.

## 0. Product decision and sales proposition

Sell **a venue-branded interactive marketing campaign that converts interest into real-world restaurant actions**. Do not pitch a menu replacement, new ticketing marketplace, a general game generator or CRM. A restaurateur already has a booking partner and a physical celebration. Their problem is whether they can sell the right experience to the right crowd, communicate its value, help guests discover eligible extras without staff disruption, and bring them back.

- **Before:** one visually compelling, trackable campaign URL from the venue's existing Instagram, WhatsApp, website, booking listing or posters. Clarify experience, date/time, seating/package and restrictions; send qualified guests to existing booking, RSVP or walk-in info.
- **During:** same venue-branded home on venue QR. Menu/package route and programme first. One prominent contextual action, a short manual highlight rail, relevant offers clearly marked as included/paid, and at most one meaningful physical-event-linked interaction. The phone should help the guest return to the table, not become the event.
- **After:** recap and capped, approved January return path; preserve ordinary checkout. A private memory is not conditional on phone capture, a sale or playing a game.
- **Marketing console:** operational truth plus outcomes: editable assets, copy, module toggles, source tagging, timings, offer eligibility, inventory, immediate overrides, intent vs confirmed commercial events. No invented indicators.

**North Star:** incremental contribution per available seat-hour at constrained venues; for prepaid events, verified additional margin and repeat visitation; for community events, qualified attendance and repeat. Use metric only when reliable denominator and baseline exist. No sales guarantees from click-through or play rate alone.

## 1. Evidence ledger — desk research as of 8 Dec 2026

The following were live public listings/reports observed on the research date. They are examples, not full coverage of the market or proof of attendee preferences. Specific campaigns may change. No proprietary District data, venue sales, direct owner interviews, representative restaurant-age cohort data, or comprehensive social listening available. Public indexed social queries did not yield a reliable representative sample; prioritize direct venue/organizer event pages and reputable reporting. Avoid attributing intent on the basis of a public listing.

| Ref | Source and evidence | Transfer to HOPPRS |
|---|---|---|
| R1 | [AKAN Hyderabad — NYE Revelry, Ram Miryala](https://events.akanhyd.com/new-year-2026). Artist-led experience with standing vs table sections, food details, guest guide, tiered package terms. | Branded poster/artist asset; genuine package contrasts; early price phases if merchant confirms; existing booking CTA. On-site, package help and stage schedule, not ticket re-sale. |
| R2 | [Ramoji Film City — Retro Rewind Chapter 27](https://www.ramojifilmcity.com/new-year-party). Multiple packages, entertainment zones, family/kid activities, early-bird coupon, optional stay. | Separate experiential modules; package/access clarity; show only true quotas; early vs late contexts; family information and access before interactive content. |
| R3 | [ABC Kitchen, NYC — holiday reservations](https://www.abckitchen.nyc/holidays-2026/). Early à la carte seating, later four-course gala with music and midnight celebration. | Split campaign by seating/time and explicit user choice, no requirement to stay to midnight. Different margin and seat utilization objectives. |
| R4 | [Peak, NYC — NYE 2027](https://taogroup.com/venues/peak-restaurant-new-york/new-years-eve/). Two seating options with prix fixe choices; toast at late seating. | Premium photo-first menu, truthful differentiators and booking handoff; no arcade-like UI. |
| R5 | [Partake NYC — early kids' NYE](https://www.eventbrite.com/e/kids-new-years-eve-party-partake-nyc-tickets-2005720109841). Organizer lists an afternoon family celebration with children's countdown and activities. | Early celebration for families; caregiver-facing planning and food; no child identities or child marketing. |
| R6 | [Bengaluru sober NYE shift, Times of India](https://timesofindia.indiatimes.com/city/bengaluru/sound-healing-starry-nights-and-no-crowds-bengalurus-sober-ny-shift/articleshow/126237942.cms). Previous NYE reporting describes smaller, quieter gatherings and board games. [House of Sober Rounds organizer listing, Jan 1 2027](https://www.meetup.com/hsrmeetups/events/tpwdcvykccbcb/) shows physical board games, solo/couple/groups and food-redeemable cover at a Bengaluru café. | Community and non-party markets matter; lower production burden; optional, non-coercive table activity and next-event opt-in. Jan 1 listing is adjacent, not NYE itself. |
| R7 | [DOLOS Bengaluru listing](https://www.district.in/events/dolos-new-year-eve-party-dec31-2026-buy-tickets); [Fisherman's Wharf Hyderabad listing](https://www.district.in/events/festa-de-goa-nye-the-fishermans-wharf-hyderabad-dec5-2026-buy-tickets); [Mumbai organizer M Square](https://teammsquare.in/). Greek/Goan ambiance, DJ/food packages, cover and existing ticket partners. | Creative differentiation and transparent cover terms. District already distributes many events; complementary on-site marketing and return, not duplicating their checkout. Do not infer booking integration or audience data. |
| R8 | [BookMyShow Live, OOO: Offline. Outdoors. Out Loud., 2026](https://in.bmscdn.com/m6/static/content/press-information-assets/2026/oct/20261027_124105.pdf). ~1,700 Indian adult concertgoers, 75 cities; 57% 18–29, 32% 30–45, 11% 46+. Survey: 66% recalled group singing as a defining moment; 49% of millennials wanted emotional recovery; 4% cited FOMO. Report interprets younger audiences as attracted by identity/discovery and millennials by nostalgia/reconnection. | Music/collective moments, discovery and a memory; no fake FOMO, crowd counts or blanket demographic targeting. Concert sample, not all Indian restaurant guests. |
| R9 | [Eventbrite Social Study, 2026](https://www.eventbrite.com/blog/press/newsroom/eventbrites-inaugural-social-study-report-reveals-the-reset-to-real/). 58% prefer socializing to be secondary rather than obligatory; 51% want clear logistics despite valuing spontaneity. 89% want community-linked events. | Practical details first, low-pressure optional participation, local events. International survey and event data; not India-specific causal evidence. |
| R10 | [SOCIAL Voices from the Hood, reported by ET HospitalityWorld, Apr 2026](https://hospitality.economictimes.indiatimes.com/news/restaurants/social-launches-voices-from-the-hood-a-cultural-report-decoding-the-pulse-of-urban-youth/130526948). Brand's study of 10,000+ urban young Indians; dining-out budget ₹1,000–2,000 was most common (34%); word-of-mouth discovery 53%, social media ads 36%, influencer 25%; Zomato/District used by 54% of surveyed respondents. | Group sharing and tangible value, branded QR/home rather than assuming an alternative destination marketplace. Secondary media reporting of brand release; nonrepresentative of all ages and restaurant sales. |
| R11 | [Masterpiece Hyderabad festive campaign](https://atmasterpiece.com/hyderabad/offers/merry-december-3) shows 31 Dec dinner and 1 Jan brunch; [Trident BKC festive offer](https://www.tridenthotels.com/hotels-in-mumbai-bandra-kurla/christmas-and-new-year-2026/) highlights meal experiences. | Extend into January, not solely midnight. Venue-approved next visit; match to real opening and capacity. |

Research recommendation: taste-test each concept with 2–3 actual operators in Hyderabad (micro café, mid pub, premium dining), plus 5–8 guests across intents. Ask what they planned, why chose venue, which offer/food they considered, booking friction, what they'd skip, and whether a January invitation is meaningful. Avoid leading "would you use our app?" questions.

## 2. Audience hypotheses and campaign creative

Age bands are creative brief hypotheses, not runtime segments. Actual preferences overlap. Do NOT infer age from appearance, device, neighbourhood, menu choices or contacts. No price/benefit discrimination based on guessed age. Adults self-select occasion/food interest; venue checks legal admission/age where needed. Keep alcohol-related campaigns outside P0 promotions and confirm applicable venue rules separately.

| Audience hypothesis | Job to be done / pain | Physical experience | Digital marketing idea | Commercial ask | Proof needed |
|---|---|---|---|---|---|
| 18–24 adult friends/students | Find affordable, enjoyable group plan; uncertainty over entry, prices, vegetarian options | Artist, themed café, music, games | Share concise plan; clear package and group-friendly food; choose a table anthem only before act | Qualified booking handoff, paid sharing item | Booking partner confirmation / item-level merchant data |
| 25–34 group organizer / young professionals | Coordinate 4–8 friends; limited time; verify cover and location | Live band, throwback evening, curated dinner | Hero artist/poster and explicit included vs extra; schedule and share plan | Reservation or approved extra; return | Confirmed booking / settled bill and line items |
| 30–49 couple or premium diners | Confidence in service and food; no generic game | Chef-led tasting, early vs late seating | Photo-led package, ingredient/substitution information, chef story in pause | Qualified seating choice, approved add-on, next tasting interest | Reservation and paid extra proof |
| Caregiver/family, any adult | Predictable schedule, child-friendly food/help, avoid midnight/crowd | Early dinner and early toast | "Countdown before bedtime", venue-approved family access/food guidance | Fill early inventory; optional adult return visit | Reservation, actual arrival, seat-hour contribution |
| 45+ group/couple, not homogeneous | Comfort, clear logistics, quality hospitality | Acoustic/nostalgia/tasting | Information-first interface; no mandatory swipe, large text and accessible controls | Dinner reservation, opt-in return | Confirmed booking / redemption |
| Any adult solo or sober-social | Find belonging with safe, low-pressure entry; avoid forced joining | Board games, activity-led café, low-key toast | Real schedule, private response, staff/host-led physical table options | Qualified RSVP, attend, next meetup | Real event attendance and future registration |

**Targeting:** creative/channel variation by occasion and consented prior preferences, never by unverified personal attributes. Use a common campaign route with UTM/referrer/source code. Allow user to choose menu filters; do not gate access with demographic survey. Do not equate vegetarian choice with allergy safety or all guests' preference.

## 3. Campaign catalogue — concepts are more than colour themes

| Starting concept (prototype) | Operational prerequisite | Hook → decision → physical moment → return | KPI + guardrail |
|---|---|---|---|
| C1 Last Coffee of 2026 (small café) | Regular staff service, one available approved seasonal pairing, optional early ritual | Warm venue/dessert imagery → see price and choose regular order → table toast with existing coffee → January café benefit | Qualified paid food attachment and contribution/seat-hour; no wait or late dwell |
| C2 The Final Chorus (mid pub) | Live band or DJ, actual schedule and cover terms; confirmed paid add-on | Artist-led visuals → compare package and approved sharing item → table anthem before act; physical crowd moment → future date offer | Confirmed booking, verified paid extras, no distraction during main act, no alcohol prompts |
| C3 New Year, New People (community venue) | Physical host, board game/meetup schedule, true registration route | Social photo → check RSVP and quiet/participatory options → private icebreaker for actual physical game → next meetup invite | Show-up, consented return intent; no automatic stranger matching or waiting quota |
| C4 Midnight, Curated (premium restaurant) | Actual seating windows, package and menu terms approved | Elegant imagery → compare early/late reservation and inclusions → quiet culinary story if service permits → private tasting invitation | Qualified reservations and eligible paid extras; no loud gamification or longer seating |
| C5 Countdown Before Bedtime (family restaurant) | Real early countdown, family-appropriate amenities and capacity | Early celebration hero → early booking & food details → caregiver-led wish at actual early toast → adult return | Confirmed early-seating utilization and contribution/seat-hour; no child PII or forced capture |

Other safe configurable concepts for later: retro quiz tied to a real host round; headliner anticipation with genuine lineup reveal; mocktail tasting votes where host confirms items and labels; January brunch continuation; authentic “best of 2026” dish selection with aggregate consent and threshold. Each requires a physical or decision consequence, commerce metric and suppression rule. Don't build unrelated games simply because generation is possible.

## 4. Experience architecture — one home, no forced journey

### 4.1 Guest IA

Mobile web, venue-branded. No app install or sign-up. Landing page = **photo-led hero + clear primary CTA + 1–2 quick utilities + time-context strip + ≤2 highlight cards (manual, optional) + optional moment only if eligible + programme**. Bottom nav: Tonight, Menu/Food help, Programme; third becomes Recap/Return at wrap-up. Wide/large text and high-contrast, immutable critical information. Never place essential information inside carousel-only content. No mandatory swipe and no auto-rotation. Visible Previous / Next buttons and position indicators; optional touch gesture later, never only gesture. Detail bottom sheet: picture, actual price/terms, dietary metadata, one meaningful action, close/back to previous scroll. On-site link opens existing merchant menu or staff route; no checkout duplication.

**Progressive disclosure budgets (design targets, field validate):** menu/food help visible/effective in one tap, package terms within two from home (accessible alternative to carousel), booking one tap from public preview, no more than two taps to featured item detail and one direct return tab at wrap, optional moment 20–45 seconds once settled, no mandatory completion; time-to-essential-action p90 ≤10s on representative Android/4G, reduce images if required. Never optimize screen time as success.

### 4.2 State and decision hierarchy

| Context | Primary action | Optional marketing | What must remain usable |
|---|---|---|---|
| Before event | Check booking / RSVP / plan visit (actual configured route) | Genuine seat/offer/experience availability; clear date/time price and restrictions | Programme, food/package help, access and cancellation info |
| Arrival | View menu/package / staff help | One relevant available featured product or package; clear current/next physical moment | Existing service, programme, venue help, ability to dismiss |
| Settled / ordering wait | Menu still accessible; self-reported settled signal | One approved short activity only during eligible time window; offer if service not constrained | Food, show/time, leave without playing |
| Physical main event | Programme/venue guidance; calm primary | Suppress acquisition and activity prompts; no fake countdown; physical lead | Menu/staff help, no takeover or screen hijacking |
| Wrap-up | Normal venue checkout/departure + direct recap | Capped approved return benefit; no purchase-based grant without proof | Bill and payment remain merchant-owned; can skip all optional items |
| January | Already-issued return grant or recap; approved next event link if configured | Consented messaging (optional, separate) | Clear terms, expiry, redemption status; not another NYE order or unsolicited message |

Precedence: emergency/merchant pause + operational state > trusted live inventory and entitlement > published merchant config > campaign phase > explicit guest intent > optional approved content. Essential utilities always present; user-selected route/detail stays open on phase updates unless it becomes invalid (e.g. activity cancelled, item removed). Do not force auto navigation, reset scroll, rotate offers, steal focus, show modal automatically, or mutate already issued benefit. Stale/offline inventory means suppress transactional claims. Use actual host-confirmed programme state; schedule predicts, host overrides. Distinguish clock-derived “scheduled” from “happening now.” No midnight assumption. Production time authority is API UTC + campaign timezone; DST/rollover tested. Prototype uses editable sample local slots and explicit phase controls, not real clock-driven orchestration.

### 4.3 Storyboards and alternate journeys (operator preview shortcuts are NOT guest steps)

| Persona / entry | Fast path and conversion action | Optional moment (only eligible) | Exit and alternate path |
|---|---|---|---|
| J1 walk-in café customer scans table QR | Hero + menu shortcut → inline food image and price → detail sheet → asks existing server → closes | After settling, choose toast in 20s, share physically; no penalty for skip | Merchant bill → return tab → optional January offer. Existing menu only? Link directly. Kitchen rush/sold-out? Hide offer. Can leave early. |
| J2 group organizer sees promotional Instagram/WA link | Artist hero → package sheet/next highlight → book on existing route; friends who scan at venue see food & current event instead. Compare included/extra; no duplicated ticket. | Table anthem only before main act with clear physical follow-through; not a guaranteed DJ request. | At show start suppress prompts but keep menu. Wrap → return token only under approved rules. No verified package? Staff confirms. No token if exhausted. |
| J3 solo community guest | Event preview → check RSVP → real physical game schedule and host info → optional food | Private icebreaker → tell actual group/host only by choice; no stranger auto-matching; no phone contacts | Recap / voluntary invite request for next event. No marketing opt-in required. |
| J4 premium prepaid / couple | Hero photo → seating/package detail in place, existing reservation. On QR, menu incl./paid extra clarity (no assumed entitlement). | Optional chef story at a permitted service break; physical hospitality | Private recap, future tasting request. No discount or artificial points for included meal; no duplicate payment. |
| J5 family / early celebration | Photo and explicit early timing → existing reservation → family dietary/info route | Caregiver-approved family wish; early physical countdown; no photos or names for kids | Leave at normal early closing. Recap/optional adult return; late-night phase never implied. |
| J6 menu-only utility guest | Any venue, any phase: single tap Menu or Food help. External menu or staff if no native features. | None | Return to real-world service without forced swipe, play, identity, capture or checkout. |
| J7 already purchased visitor / returning QR | Same campaign URL routes to current phase, preserves existing booking and menu path. No inference from QR alone. | If skip earlier then don't re-prompt; if submitted, no duplicate reward or new activity. | Jan link/claim follows allowed token, expiration and merchant scope; no cross-tenant session. |

## 5. Merchant and marketing operations

### Configure / approve / publish

1. Sales discovery: current existing ticket/menu/payment routes; audience occasion; expected seat capacity and service; choose one business objective; establish baseline and approval owner. “Already on District” is not a blocker if operator wants a complementary branded campaign. If venue only wants ticket sales with no separate in-venue/return objective, don't sell the full product.
2. Marketing manager chooses concept, hero (real venue/artist/food images and rights), offer(s), seating/price/eligibility, programme windows, physical follow-through and return policy. Use built-in campaign templates as schema primitives, not code generation.
3. Draft previews before/arrival/wait/main/wrap/January and mobile sizes. Editable via scoped marketing role; image uploads, asset order, crop focal point, alt, title/description, CTA route, module enable/disable, programme, approved content.
4. Financial/operator approval for actual commercial terms, quota, availability source, food tags and access terms. Validate route domain, programme/timezone, asset rights, contrast, missing asset, display currency/tax and conditions. Publish atomically a validated version; audit rollback. Changes not live until approval. Override controls separate from base config.
5. Floor manager's live console has four immediate operations: phase override, pause optional marketing, sold-out/unavailable, reward quota freeze. Record TTL and reason, RBAC and audit. Clear escalation route. No new operational staff on critical path.
6. Post-event marketing dashboard: export aggregate outcomes and consented contacts only. No default messaging. Configure revisit only for authorized eligible adult audience and approved route. Reconcile cancellations/refunds, discounts, reward liabilities/settlement and anonymized metrics.

### Photo-first design and CMS (P0)

Real imagery is a **production input**, not an optional visual polish. Each venue/artist/dish/campaign card has `asset_id`, `tenant_id`, signed upload intent, alt, focal point, rendition metadata, rights/permission, source attribution, review status, file hash and version. Support approved image derivatives (WebP/JPEG), sizes e.g. hero 360/720/1080 and card 180/360/540; lazy load below fold, cache versioned; hero image and essential CTA first. Validate type by decoding, strip EXIF (including location), moderate and reject unsafe or misleading uploads; isolate tenants; never execute uploaded SVG/HTML. No hotlink scraping unauthorized artist/venue imagery; use real merchant-provided images, not synthetic images presented as actual venues/dishes. If absent, fallback to approved branded artwork and honest label. In the prototype, six generated fictional editorial images are embedded solely to demonstrate the visual language; local photo upload previews hero and item images, no upload or storage backend. Production needs direct rights-cleared assets, not template-generated scenery. Family uses generic fictional café image until owner-provided photography.

### Menu modules
- **A. Existing link only:** merchant menu URL is source of truth; one tap deep link and easy return to campaign; no second catalogue. Optional photo-led offer can show concise approved campaign terms; do not invent availability.
- **B. Featured campaign collection:** only 2–6 merchant-approved campaign items with images, item IDs, prices/conditions, dietary labels, included vs paid, current product availability; full menu external. Staff/order workflow remains existing; HOPPRS tracks intent.
- **C. No digital menu:** “Ask staff / package help.” No dead tabs or empty screens, no phantom order buttons. 
- P1 full POS-backed catalogue only if reliable existing integrations already exist, not required for NYE. An external deep link is not proof of order or purchase.

## 6. Personalization and social proof: truth over gimmick

Use hand-curated marketer recommendations immediately: “Chef's pick,” “Good for groups” if approved, “Vegetarian choices” explicit filter, “Included in your package” only if trusted entitlement known (otherwise “Included in select packages — check with venue”). Use preference intent for session-level ordering of permitted cards; no inferred identity, age or dietary diagnosis.

Signal card example: “27 of 30 guests who answered the food-preference prompt selected vegetarian.” This is **illustrative demo data**. Production computation must specify metric basis (distinct submitted adult sessions, eligible campaign, scope, timeframe and source), versioned eligibility denominator, minimum n (e.g. 20–30 validated responses, not universal), no dedup bots, consent/privacy safeguards, fresh window and visible provenance/time. Count responses separately from actual sold items; popularity based on purchases requires trusted line items, refunds netted. Never say 9/10 liked an item from menu clicks or preferences. For stigmatized/sensitive traits, prohibit publishing aggregates. Low n/stale or partial data → hide card or use clearly editorial curated suggestion; no fabricate, no "most popular" claim. Guest veg filter is optional and does not guarantee allergens; staff confirms.

### Meaningful interaction gate
Every optional primitive has:
- objective + target audience intent, meaningful physical or commercial next step, max runtime 20–45s, explicit copy/skip, one invitation per session unless explicitly revisited by user;
- window (before performance, food waiting, table-friendly, not service rush), no mandatory stage or modal takeover;
- approved prompt/choices and event organizer role where physical activation is real; wrap-up action clear;
- measurable submitted action vs exposure, and guardrail check (no increased time-to-order/service). Ex: table anthem can prompt friends to share an answer; only if real host decides to use verified aggregate does it become stage input; no promised song. Private chef story should not create server burden. Pause if physical execution changes.
If a question cannot improve discovery, real-world fun, repeat intent or useful campaign understanding, remove it. Generative AI may draft structured fields for host review only; do not generate production logic, unsafe claims, random reward odds, arbitrary code, a new workflow per template, or unreviewed public images.

## 7. System architecture and contracts (P0)

Retain V1 baseline services. Use configurable module registry, pure deterministic decision engine and small audited operator surface rather than one independent page per campaign. Modules render if config valid, data fresh, phase eligible and inventory/entitlement permits. Do not use LLM or real-time recommender on critical request path.

```
Campaign URL / table QR -> tenant + campaign resolution -> approved version & context
    -> policy evaluation -> render ordered, eligible modules + primary CTA
    -> existing external menu / booking / server route (not order/money)
    -> optional action service -> event store -> aggregate projection
    -> reward/recap service (idempotent ledger, verified proof if required)

Draft CMS -> validation -> preview -> approval -> immutable publish + rollback
Operations overlay -> scoped override + audit + TTL -> runtime reevaluate
Merchant proof/adapters -> verified event -> reconciliation -> reporting & eligibility
```

Example shape (not API implementation):
```json
{
  "tenant_id":"restaurant-demo", "campaign_id":"nye27", "version":3,
  "timezone":"Asia/Kolkata", "starts_at":"2026-12-31T11:30:00Z",
  "objective":"paid_food_attachment",
  "hero":{"asset_id":"approved-hero-01","alt":"Seated guests in venue","headline":"One last chorus"},
  "entry_routes":{"pre_event":"merchant_booking","menu_mode":"featured_plus_external"},
  "modules":[
    {"id":"hero","type":"hero","required":true},
    {"id":"utility","type":"quick_actions","required":true},
    {"id":"next","type":"next_moment","required":true},
    {"id":"offers","type":"highlight_rail","max_cards":2,"manual":true},
    {"id":"food","type":"featured_collection","items":["item-123","item-124"]},
    {"id":"proof","type":"aggregate_signal","min_sample":30,"max_age_seconds":1800},
    {"id":"moment","type":"single_choice","max_seconds":30,"requires":"settled_self_report","allowed_phase":"wait"},
    {"id":"recap","type":"private_recap"},
    {"id":"return","type":"capped_return","proof":"verified_bill_if_spend_based"}
  ],
  "suppress_if":["paused","service_rush","main_event","sold_out","stale_source"]
}
```
In production, 'suppress_if' is per eligible promotional module; NEVER suppress required utility merely because a merchant activates pause. Validate actual start/end/schedule and legal entry information; enforce max cards and actions server-side. Target date UTC explicitly resolves to campaign local time. Schema version separate from content version; migration tested. Tokens use opaque IDs and server authorization.

Core entities: Tenant, Venue, Campaign, Draft, CampaignVersion, CreativeAsset/AssetRendition, ProgrammeSlot (version and UTC time), ModuleConfig, VenueRoute (approved HTTPS/allowlisted), Package+Entitlement, FeaturedItem+Availability, AudienceIntent (session-level optional), GuestSession (anonymous signed TTL), LiveOverride (scope/reason/expiry), ActivityResponse (one unique accepted response), SignalSnapshot (source/time/window/sample), ConsentRecord (purposes, revocation), ProofEvent (status, source/ref, signature, order/line amounts, currency), RewardGrant (immutable terms/remaining budget/status; unique session or verified identity within stated policy), InteractionEvent (event ID/source/context), AggregateProjection. Never store identity data without explicit purpose; proof tokens and attribution IDs are scoped.

APIs (indicative, build on existing stack): GET campaign runtime context and approved assets; POST draft/validate/preview/publish (role + optimistic concurrency); POST live overrides (RBAC, audit and TTL); POST guest responses/events (signed session, idempotency); POST payment/order proof (trusted merchant adapter, backend only, dedup/refunds); POST reward claim (server-derived eligibility + atomic transaction constraint), redemption via approved merchant process; GET dashboard (scoped aggregates); POST contact delivery preference, separate marketing opt-in and withdrawal. No client-side "bill verified" or fake proof in production. Demo toggles are simulation controls, never released to consumer.

Runtime event policy: choose route/primary CTA using current phase and config, validate explicit intent then optional cards. Honor user navigation; do not force auto-route on tick. Show stale "check with staff" for essential content without transactional promise. Change version atomically (cache bust by version; runtime can pin to version for product detail and immutable grant). Real-time overlay poll/server push only as needed; degrade to current safe published schedule and kill optional marketing when stale. Avoid WebSocket/LLM dependencies for essential paths.

## 8. Measurement and pilot evaluation

Analytics event envelope: tenant, campaign, version, anonymous session, unique event_id, source/referrer class UTMs, phase, module, timestamp UTC, client/server authority, explicit intent and outcome; no raw PII in events. Distinguish one session vs repeated click vs verified action. Impression and click counters dedup according to metric definition; no counting QA demos. Pseudonymous joining only when authorized. Reconcile cancellations/refunds and unknowns.

| Funnel layer | Events / measure | Never call it |
|---|---|---|
| Interest | landing_open, hero/action impression, package_details_open, external_booking_click, share_link copied (when shipped) | Bookings, revenue |
| Utility | menu_open, module visibility, time_to_menu, menu_link_click, staff_help | Orders |
| Paid item discovery | item_detail_open, item_interest, eligible_offer_exposure, route_to_order | Add-to-cart or sold without trusted proof |
| Physical moment | activity eligible/impression, accepted response, skip, optional host physical cue, completion time | Attendance or causality |
| Commercial verified | booking_confirmed (trusted source), venue attendance, settled_bill / paid line item, net refund/benefit; reward_issued / redeemed separate | Incremental revenue from last-click only |
| Return | recap viewed, optional contact delivery preference and separate marketing consent, actual redemption or confirmed later visit | Repeat visit just because guest opted in |
| Operations | menu access p50/p90, service queue/dwell, override response, unavailable offer exposures, staff complaints | Success from dwell/screen time alone |

Pilot A/B where feasible: one approved highlight versus no highlight, assigned stable by table/party (avoid cross-device contamination) within matched shifts comparable capacity/staff and menu. Track actual paid attachments and contribution, separate included and paid, net discounts/reward cost/COGS, and time-to-order/dwell. High-capacity full NYE confounding; run an ordinary busy evening and compare similar shifts. If no proof adapter, report intent metrics only, optionally reconcile manual merchant aggregate by cohort without false attribution. 
Illustrative economics only: guest paid incremental ₹250, variable cost ₹100, reward cost ₹40 attributable, net contribution ₹110 before other incremental service cost. If 20 such verified increments with no displacement or extra costs, ₹2,200; after attributable fees/service costs, adjust. Not a forecast. Contribution per available seat-hour = (net revenue - variable costs - incremental campaign/reward costs) / actual available seat-hours; occupancy and dwell guardrails separately. Never present total event revenue as impact. 
Dashboard classifications: confirmed source vs guest intent vs demo/QA. Mark missing denominator or stale signals explicitly. Owner live view only decision-relevant alerts; marketer post-event dashboard adds attribution, cohorts and reconciled outcomes. Return KPIs depend on January window and actual redeem/visit proof. CSV export only authorized aggregate and opted-in contacts, not raw guest identifiers to everyone.

## 9. System pitfalls and acceptance tests

| Pitfall | Mitigation / acceptance |
|---|---|
| 1. Seven-step or swipe-only flow | Home is persistent; bottom-nav Menu one tap; package detail max two from home; review at 320–430px no carousel-only essential info. Test external menu, no-menu and skip. |
| 2. User gets redirected as clock ticks | Preserve guest-selected tab, scroll and valid detail sheet; only invalidate unsafe module, announce changed info accessibly. Test live override while open detail. |
| 3. Generic template pitch | Each creative config has audience occasion, tangible event, decision and KPI; review with actual owner. Reject colour-only differences. |
| 4. Inaccurate photo, unauthorized artist/dish assets | Real owner-supplied rights-cleared, asset QA/alt/fallback; demo images labelled fictional; no live invented venue photos or fake food. |
| 5. Slow hero / low signal venue Wi-Fi | Responsive derivatives, precompute, CDN/cache, lazy load; essential text/link without image, no critical animations. Device test p90 utility. |
| 6. Existing menu duplicate / stale prices | Explicit menu modes. External source authoritative, featured approved version + availability; no duplicate catalogue or unrelated ordering. |
| 7. Fake FOMO/popularity | Evidence basis, denominator, privacy threshold, timestamp/TTL; no synthetic data outside demo, no fabricated inventory or “most ordered.” |
| 8. Inclusion vs paid mixup | Show package terms and proof status; verify paid extra is not included, exact price/tax/currency terms; default ask staff. |
| 9. Dietary inference or allergen error | Approved food metadata; explicit filters; never infer dietary safety or sensitive personal attributes; staff confirms. |
| 10. Time/event mismatch or early close | UTC+timezone, actual slot duration & start/end, host overlay and expiry. Verify family early countdown, 00:00 rollover, cancelled or delayed artist. |
| 11. Interaction has no purpose | Require physical or conversion objective and post-action; maximum one 20–45s optional invitation, no re-prompt after dismiss. |
| 12. Service overload / crowd at redemption | Pause/kill switch per location, no real-time order queue, after-visit benefit self-serve where possible, staff training and explicit escalation. Test rush. |
| 13. Fake bill from QR or “settled” button | No sales or spend eligibility without trusted server proof. Self-report only tunes optional prompt. Test missing proof, failed adapter, duplicates and refund. |
| 14. Reward over-issuance / replay | Atomic quota/unique claim + server-side eligibility, fixed terms per grant regardless of config change; scoped opaque token, redemption state, no duplicate grant. Test concurrent claim across tabs/devices, refunds and exhaustion. |
| 15. Package or schedule edits mid-event | Draft/approval/publish versioned, route and schedule validation; immutable grant/previous terms, live override priority, audit rollback and idempotent projection. |
| 16. Multi-tenant access leak | Signed tenant/campaign scoped session, authorization on every backend request, asset URL scope and data isolation test, operator role segregation. |
| 17. WhatsApp / CRM coercion | No login/WA requirement; delivery separately requested, future marketing distinct opt-in, revocation, limited contact scope and retention; no default cross-venue profile. |
| 18. Family and entry restrictions | Caregiver-facing controls; no child names, faces, phone, behavioural profiles or targeted marketing; explicit actual entry rules; host verifies. Do not make alcohol inducements a P0 feature. |
| 19. Visual accessibility failure | Accessible labels, keyboard and touch, reduced motion, contrast on photos, focus trap + Escape for sheets, return focus, screen-reader and zoom QA, alternatives to swipe. |
| 20. Fabricated bookings/revenue | Clearly label clicks and synthetic proof; no booking count without confirmation, attribution caveats; use per-seat-hour and matched cohorts when valid. |
| 21. Fragile assets/uploads | Decode/bounds, scan, strip metadata, access scope, no raw active content; render alt/text fallback. Test deleted/slow asset and malicious file. |
| 22. Broken external link or offline | Validate host-approved routes, graceful staff fallback, no blank page; handle expiry, no PII/query secrets, repeated clicks do not assume order. |
| 23. Instrumentation as UX blocker | Async bounded analytics, retry with dedup, drop optional telemetry safely rather than block order/menu. Metric sampling/clock transparency. |
| 24. Race between pause and stale overlay | Authoritative server enforcement on rewards/submission and paid-availability actions; versioned TTL; UI degrade safely, never depend on client time alone. |
| 25. Overfitting demographic personas | Treat creative hypotheses as hypotheses; same utilities and price fairness; explicit guest choices and operator findings; avoid demographic inference or fake personalization. |
| 26. Overbuilding host UI before NYE | Managed configure+approve first; keep 5 primitives; no arbitrary drag-and-drop code/AI apps. Gate new modules and integrations by live pilot. |

## 10. Implementation sequence (23 days remaining as of 8 Dec)

- **8–11 Dec:** verify existing production capabilities with engineering; choose 2–3 pilot operators and collect their real assets, terms/routes & objectives. Finalize home/quick utilities, 5 configurations, approved operational state and metric definitions.
- **12–16 Dec:** implement mobile renderer and minimal CMS with draft/publish, module rules, media assets and direct existing routes; operator override and read-only fallback. Ship one café and one already-ticketed pub route in staging. 
- **17–21 Dec:** feature card, detail sheet, package status, one physical activity primitive, recap + return policy, idempotency, measurement. Verify payment/proof only if trusted adapter exists; otherwise non-spend return.
- **22–25 Dec:** run first live non-NYE shift; observe 5–10 guests explicitly consented to usability testing; metric baseline, accessibility/low bandwidth test, load/overbooking/kill switch and fallback. Remove distracting or weak features.
- **26–29 Dec:** configure approved merchant variants, train operator, rehearse cancellation/late schedule/sold out/QR/wrap, consent and reward support. Freeze high-risk schema changes. Go/no-go.
- **30–31 Dec:** final asset/route/offer check, readiness, named operating owner and support. No critical new code during event.
- **1–31 Jan:** reconcile commercially verified outcomes; run consented return campaigns, measure actual redemption and retain/expire as approved.

### P0 vs P1 scope
P0 = beautiful mobile home + three menu modes + photo-led feature rail (manual) + detail sheet + programme + deterministic phase/availability controls + direct existing route + at most one physical-linked optional primitive + optional capped return/recap + draft/approve/publish + instrumentation and safe fallback. P0 media and copy approval essential. Verified data signal only if actual data available + threshold/privacy; otherwise curated card. Basic CRM/WA export/consent can follow core (no real messages until permissions, integration and approval). P1 = share deep links and verified attribution, real synchronized group voting or event display only with host/moderation and actual physical use; deeper POS/payment/ticket integration only with trust; automated CRM, segmentation and retention experiments. Never make them entry dependencies.

### Prototype verification boundary
Standalone offline local HTML includes all 5 configurations, operator storyboard shortcuts (6 contexts, not guest screens), photo-based hero/items, feature rail previous/next, in-place sheets, persistent shortcuts, modular menu modes, draft assets/headlines/package/schedule/content and publish separation, pause/rush/sold-out/quota, illustrative preference signal, synthetic bill proof and local counters. It does not make bookings, orders, real offers, payments, contact delivery or actual telemetry, and it does not persist across refresh. Programme/phase controls are synthetic, not time-synchronized; production needs real schedule/timezone/server state. No real venue/artist/dish imagery or sale evidence. No actual backend integration, multi-device synchronization or production security guarantees. See validation notes after test results. Browser/device/accessibility QA and real restaurant acceptance remain blocking tasks before launch.

### Demo walkthrough for the owner / GM / marketing head (90 seconds)
1. Pick their actual event format and replace the hero with their own photograph/poster. “Keep your existing booking and menu.”
2. Show a guest's public booking decision, then the QR arrival state with same brand and one-tap utility. Show package and featured offer inline. “No new customer app or forced browsing.”
3. Show how a real campaign goal appears after the guest has settled: physical moment, useful food discovery or qualified return. Switch to live headliner and pause; guest can still access menu and programme.
4. Show wrap-up, capped January benefit and consent separation; show what can be verified and what remains intent. “If you're already full on New Year's Eve, we focus on the incremental paid item or next visit, not more people or longer stays.”
5. Ask to pilot one goal, one physical activation, one manager and one real metric on an existing service evening. Agree approval, inventory, service guardrail and baseline now. An event page without real outcome evidence is not the full pitch.

### Artifact QA performed 8 Dec 2026
- Parsed HTML; 55 unique static IDs, all explicit element lookups resolved; six embedded JPEG assets decoded; JavaScript syntax passed.
- Node VM state/DOM-stub tests: **183 assertions passed** across five variants, preview/arrival/wait/main/wrap/January, direct booking and menu routes, carousel and details, preservation of valid detail on phase changes, dietary filtering, late arrival, prompt submit and skip, service pause/rush/sold-out, draft vs published settings and media, custom item/choices and validation, reward proof/quota, pinned one-time grant, family early timing.
- Browser rendering, touch gestures/device performance, actual accessibility/focus-trap behaviour, network/backend and multiple-device race tests were NOT performed (installed browser executables unavailable). These remain explicit pre-production gates. Prototype supports visible next/previous buttons, a keyboard Escape close and labelled controls; actual modal focus management, alt-text rendering and screen reader behaviour need implementation and browser QA. No actual production photos, real-time feed, sales evidence, messaging or redemption.
