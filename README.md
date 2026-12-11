# HOPPRS web app

The HOPPRS web app is a React/Vite restaurant campaign studio with a local Node API. It is based on the supplied NYE Campaign Studio and handoff. The current slice focuses on the operator web console and the guest web experience; native mobile app work is deferred.

## Run locally

```sh
npm install
npm run dev
```

Open `http://localhost:5173/`. Create a workspace with your email and a password (12 characters minimum), or choose **Explore the sample restaurant workspace**. The command starts the web app and API together. Workspaces, password hashes, campaigns, published versions, operational controls, and interaction events are saved in `data/hopprs-local.json` on this computer. Sign-in uses an HTTP-only session cookie, and management APIs restrict campaigns to the signed-in workspace.

The super-admin demo account is `superadmin@hopprs.local` with password `superadmin`. On a fresh local database, run `npm run create:superadmin` once. The Render start command provisions this account automatically; set `HOPPRS_SUPERADMIN_PASSWORD` in Render to change its password.

## Free Render demo

The repository includes a `render.yaml` Blueprint for a free Render web service. In Render, choose **New → Blueprint**, connect this repository, and deploy the `hopprs-demo` service. Render runs `npm ci && npm run build` and then starts the Node server, which serves both the built frontend and `/api` from the same origin. The service redeploys automatically when the connected branch changes.

This is for temporary walkthroughs with sample data. Render's free web service has an ephemeral filesystem and may spin down while idle, so data saved in `data/hopprs-local.json` can reset after a restart, spin-down, or redeploy. The service can also take around a minute to wake after inactivity. Do not use it for persistent accounts, real guest data, or restaurant transactions.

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
