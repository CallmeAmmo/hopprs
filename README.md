# HOPPRS web app

The HOPPRS web app is a React/Vite restaurant campaign studio with a local Node API. It is based on the supplied NYE Campaign Studio and handoff. The current slice focuses on the operator web console and the guest web experience; native mobile app work is deferred.

## Run locally

```sh
npm install
npm run dev
```

Open `http://localhost:5173/`. Create a workspace with your email and a password (12 characters minimum), or choose **Explore the sample restaurant workspace**. The command starts the web app and API together. Workspaces, password hashes, campaigns, published versions, operational controls, and interaction events are saved in `data/hopprs-local.json` on this computer. Sign-in uses an HTTP-only session cookie, and management APIs restrict campaigns to the signed-in workspace.

## Implemented flows

- Choose any of the five supplied campaign concepts, create another campaign from one, and configure venue information, package terms, featured items/media, programme slots, booking/menu routes, activity, and return terms.
- Save drafts, publish immutable numbered versions, review history, and roll back by publishing a restored version.
- Copy a published campaign link or download its QR image; guest routes use `/c/<venue-slug>`.
- Navigate Home, Menu, Tonight, and More; open package/item details; use restaurant-owned external routes; and retain an anonymous guest session in an HTTP-only cookie.
- Submit or skip one optional table activity only after explicitly marking the guest as settled. The server validates the phase and stores one response per guest session.
- Claim a capped, terms-pinned return benefit only when the campaign phase, quota, pause and proof rules allow it. Issued codes are clearly marked as local demo codes.
- Change event phase, pause promotions, mark an item unavailable, suppress promotions during a service rush, and simulate proof from the operator console. Overrides have an operator reason, expiry, and audit history.
- Review decision explanations, deduplicated page-open counts, guest-intent counts, event log and CSV export.

This is a locally runnable web app and pilot build. Accounts and workspace isolation currently use the local JSON store; production use still needs managed database/backup and deployment configuration, stronger production account controls, and trusted POS/payment/booking adapters. Synthetic proof and generated return codes are never evidence of a purchase or valid redemption. Venue URLs, event content, offer eligibility, image rights, and redemption must be confirmed before any live deployment.
