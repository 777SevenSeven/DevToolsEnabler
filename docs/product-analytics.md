# Product Analytics — DevTools Enabler

**Skill:** `/product-analytics` (Browser-Extension-Engineering-Standard) · **Status:** local-first + opt-in telemetry (onboarding consent → GA4 provider `G-7Q5S6HEQ46`, live)
**Last updated:** 2026-12-21

## Architecture decision

The extension remains **local-first**: no accounts, events recorded on-device in `chrome.storage`. A telemetry layer (`background.js` → `telemetry*` functions) supports cross-user measurement behind **explicit opt-in consent**:

- **Consent UX (implemented):** first-run onboarding shows a consent card ("Help improve DevTools Enabler") — Sim/Não sets `telemetryConsent` in `storage.local`. Never re-asked once decided. Pre-consent events still queue locally and flush after consent.
- **Nothing transmits without consent.** `telemetryFlush()` gates on `_telemetry.consent === true` AND a configured provider. With `GA4_MEASUREMENT_ID` empty and no `telemetryEndpoint`, the layer is fully dormant (queue accumulates locally, cap 100, never sent).
- **GA4 provider (live — `G-7Q5S6HEQ46`):** when `GA4_MEASUREMENT_ID` is set in `background.js`, events are sent as GA4 `/g/collect` client hits — one POST per event, anonymous `cid` (= `telemetryId` UUID), `en` = event name, `ep_v/ep_b/ep_l/ep_n` custom params. Measurement ID is public by design (same as any site's gtag snippet); **no api_secret is embedded**. Real-time view = GA4 Realtime report.
- **Generic provider (fallback):** a custom `telemetryEndpoint` in `storage.local` switches to the original batch-JSON POST mode (`{id, events[]}`), useful for self-hosted collectors.
- Anonymous ID: random UUID created on first tracked event, stored locally — not linked to any account or browser profile.
- Anonymous ID: random UUID created on first flush, stored locally — not linked to any account or browser profile.
- Payload per event: `{e: event, t: timestamp, p: {v: version, b: browser, l: locale, ...props}}` — **no URLs, hostnames, page content, or keystrokes**.
- `value_delivered` is aggregated (count `n` per batch of ≥5 interceptions), never per-event — bounds volume and avoids behavioral fingerprinting.
- Store-reported metrics (installs, WAU, ratings) remain an independent signal — see `market-report-2026-12.md`.

## Event taxonomy (as implemented)

| Internal event | Source | Stage | Notes |
|---|---|---|---|
| `contextmenu`, `selectstart`, `copy`, `paste`, `keydown` (F12/Ctrl+Shift+I/Ctrl+U) | `inject.js` → `DTE_LOG_ACTIVITY` → `background.js` | attempt → **value delivered** (restoration confirmed when handler intercepts) | Per-tab activity log in popup |
| `blockStats[hostname]` aggregates `{total, events{}}` | `background.js` `recordBlock()` | VVE-adjacent count | Per-site totals, persists in `storage.local`, user-resettable |
| `TOGGLE_SITE` / `TOGGLE_EXTREME` / `RESET_STATS` | popup → `onMessage` | engagement | Toggle state implicit; `TOGGLE_SITE` (enable) also emits telemetry `extension_activated` when endpoint configured |
| `extension_installed`, `extension_activated`, `value_delivered` (aggregated `n`) | `background.js` telemetry layer | lifecycle / VVE | Transmitted only when `telemetryEndpoint` set; queued in `storage.local` (`telemetryQueue`, cap 100), anonymous `telemetryId` |

## VVE mapping

A **Verified Value Event** = a site restriction was actually intercepted and neutralized (the `logRestoration` path firing). Intent events (popup opened, toggle clicked) are not instrumented locally; when telemetry is enabled, `value_delivered` batches of ≥5 interceptions are transmitted anonymously.

Dedupe: `blockStats` counts every interception (no time-window dedupe). For reporting, treat `events{type}` counts as "interceptions", not unique users/sites — unique-site count = `Object.keys(blockStats).length`.

## Privacy guarantees

- No URLs transmitted; `hostname` stays in local storage only (used for per-site prefs the user explicitly set)
- No page content, keystrokes beyond the intercepted shortcut type, or identifiers collected
- `chrome.storage.session` used for ephemeral logs; `storage.local` only for user prefs + block stats they can reset
- Telemetry payload contains no URLs/hostnames/content — but enabling an endpoint still constitutes data collection: **store listing disclosure + privacy policy must be updated before publishing a build with telemetry enabled** (see `/release-governance` gates)
- Disclosure: store listing currently states "local-first, no data collection" — accurate only while `telemetryEndpoint` is unset; revisit at release time

## Known gaps / future work

- [ ] No export mechanism for blockStats (CSV/JSON) — would enable the measurement loop without telemetry
- [x] `GA4_MEASUREMENT_ID` = `G-7Q5S6HEQ46` set (stream URL = Chrome Web Store listing); real-time dashboard = GA4 Realtime report — smoke-tested with `extension_ping` hit (HTTP 204)
- [ ] Review-prompt funnel events (`review_prompt_shown`, `review_prompt_clicked`) not yet instrumented — needed for `/store-reviews` measurement loop
- [ ] Before release with telemetry live: update privacy policy, Chrome Web Store "data safety" form (currently declares no data collection — becomes false), AMO disclosure, and store listing copy (`<all_urls>` + auto-mode permissions)
- [ ] Optional: settings UI to revisit/change telemetry consent after first run (currently decided once at onboarding)
