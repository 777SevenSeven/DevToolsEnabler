# Product Analytics — DevTools Enabler

**Skill:** `/product-analytics` (Browser-Extension-Engineering-Standard) · **Status:** local-only, no telemetry transmitted
**Last updated:** 2026-12-13

## Architecture decision

This extension is **local-first by design**: no accounts, no backend, no data collection. Analytics therefore runs in "local-only export" mode (see `skills/product-analytics/references/dashboard-visualization.md`):

- Events are recorded **on-device** in `chrome.storage` and surfaced in the popup UI.
- **Nothing is transmitted** anywhere. There is no collector endpoint and no third-party analytics.
- Store-reported metrics (installs, WAU, ratings) remain the only external signal — see `market-report-2026-12.md`.

Consequence: product analytics answers "what happened on this user's machine" but cannot answer cross-user questions (retention, funnels). If cross-user measurement is ever wanted, it requires an explicit privacy-first collector decision — do not add silent telemetry.

## Event taxonomy (as implemented)

| Internal event | Source | Stage | Notes |
|---|---|---|---|
| `contextmenu`, `selectstart`, `copy`, `paste`, `keydown` (F12/Ctrl+Shift+I/Ctrl+U) | `inject.js` → `DTE_LOG_ACTIVITY` → `background.js` | attempt → **value delivered** (restoration confirmed when handler intercepts) | Per-tab activity log in popup |
| `blockStats[hostname]` aggregates `{total, events{}}` | `background.js` `recordBlock()` | VVE-adjacent count | Per-site totals, persists in `storage.local`, user-resettable |
| `TOGGLE_SITE` / `TOGGLE_EXTREME` / `RESET_STATS` | popup → `onMessage` | engagement | Not currently logged to activity log — toggle state is implicit |

## VVE mapping

A **Verified Value Event** = a site restriction was actually intercepted and neutralized (the `logRestoration` path firing). Intent events (popup opened, toggle clicked) are not instrumented — acceptable given zero-transmission design; revisit only if a collector is approved.

Dedupe: `blockStats` counts every interception (no time-window dedupe). For reporting, treat `events{type}` counts as "interceptions", not unique users/sites — unique-site count = `Object.keys(blockStats).length`.

## Privacy guarantees

- No URLs transmitted; `hostname` stays in local storage only (used for per-site prefs the user explicitly set)
- No page content, keystrokes beyond the intercepted shortcut type, or identifiers collected
- `chrome.storage.session` used for ephemeral logs; `storage.local` only for user prefs + block stats they can reset
- Disclosure: store listing states "local-first, no data collection" — accurate

## Known gaps / future work

- [ ] Toggle/activation events not counted — "activated sites" metric unavailable even locally
- [ ] No export mechanism for blockStats (CSV/JSON) — would enable the measurement loop without telemetry
- [ ] If cross-user analytics is ever approved: define envelope per `event-taxonomy.md`, add opt-in consent, privacy-policy update, store data-collection form disclosure
