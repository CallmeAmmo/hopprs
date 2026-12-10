# HOPPRS UI progress

- Stack: React 19, Vite 6, CSS, Lucide. Local Node API and Playwright Core are present.
- Existing guest discovery, public campaign/tonight, and merchant studio flows are in `src/App.jsx` and components under `src/components/`.
- Added initial shared palette, focus, reduced-motion, and discovery responsive styles in `src/design-system.css`, imported after existing guest styles.
- Existing dev service appears to be active on port 4174. Starting `npm run dev` hit EADDRINUSE, so use the running instance for visual inspection.
- MCP setup remains unverified. `codex --version` reports 0.174.0-alpha.17, but `codex mcp list` cannot resolve CODEX_HOME in this shell. No MCP configuration was changed.
- Workspace has no `.git` directory, so Git status and diffs are unavailable.
- Verification: `npm run build` passed. `npm run test:guest` passed, covering the guest journey suite, mobile layout overflow checks, public campaign flows, ordering, games, and merchant receipts.
- Screenshot-based visual review remains pending because no browser inspection tool is exposed in this session. The E2E script uses Playwright Core and completed successfully.
- Next: visually inspect discovery and public campaign screens at the requested device widths, then refine shared table, game/reward, and merchant live operations views.
