# Product Analytics — DevTools Enabler

**Skill:** `/product-analytics` (Browser-Extension-Engineering-Standard) · **Status:** local-first + anonymous aggregate counters (GA4 Measurement Protocol `G-7Q5S6HEQ46`, live)
**Last updated:** 2026-12-21 (v2 — usage telemetry removed, counters only)

## Architecture decision

The extension remains **local-first**: no accounts, events recorded on-device in `chrome.storage`. The telemetry layer (`background.js` → `telemetry*` functions) was reduced to **anonymous aggregate counters only** — per-user/usage telemetry was removed entirely:

- **No consent UI.** Counters carry no identifier, so they are anonymous statistics outside LGPD/GDPR personal-data scope — no opt-in prompt exists anywhere (onboarding consent card and popup toggle were removed).
- **No persistent identifier.** The GA4 `client_id` is generated fresh per flush batch (`digits.digits`) and never stored — events cannot be linked to each other or to a user. The retired `telemetryId`/`telemetryConsent`/`telemetryRowDismissed` keys are deleted from `storage.local` on init.
- **GA4 Measurement Protocol (live — `G-7Q5S6HEQ46`):** events POST to `/mp/collect` as JSON (`client_id` + `events[]` with `timestamp_micros`), params `version`/`browser`/`locale`/`rating`/`detail`. Verified end-to-end in GA4 Realtime 2026-12-21.
- **Generic provider (fallback):** a custom `telemetryEndpoint` in `storage.local` overrides the destination; `/mp/collect` URLs get MP JSON, anything else gets the legacy batch-JSON POST.
- Payload per event: `{e: event, t: timestamp, p: {v: version, b: browser, l: locale, ...props}}` — **no URLs, hostnames, page content, or keystrokes**.
- `value_delivered` is aggregated (count `n` per batch of ≥5 interceptions), never per-event — bounds volume and avoids behavioral fingerprinting.
- Store-reported metrics (installs, WAU, ratings) remain an independent signal — see `market-report-2026-12.md`.

## Event taxonomy (as implemented)

| Event | Source | Stage | Notes |
|---|---|---|---|
| `contextmenu`, `selectstart`, `copy`, `paste`, `keydown` (F12/Ctrl+Shift+I/Ctrl+U) | `inject.js` → `DTE_LOG_ACTIVITY` → `background.js` | attempt → **value delivered** | Per-tab activity log in popup — **local only, never transmitted** |
| `blockStats[hostname]` aggregates `{total, events{}}` | `background.js` `recordBlock()` | VVE-adjacent count | Per-site totals, persists in `storage.local`, user-resettable — **local only** |
| `extension_installed` / `extension_updated` | `onInstalled` (`reason` install/update) | lifecycle | Anonymous counter; browser self-updates ignored |
| `value_delivered` (aggregated `n`) | `background.js` telemetry layer | VVE | Batched ≥5 interceptions or flush on shutdown |
| `prev_version_rating` (`n` = 1–5) | what's-new page → `TRACK_EVENT` | feedback | Only `TRACK_EVENT` name still allowed; all page-view/clickstream events are rejected by the allowlist |

## VVE mapping

A **Verified Value Event** = a site restriction was actually intercepted and neutralized (the `logRestoration` path firing). `value_delivered` batches of ≥5 interceptions are transmitted as an anonymous count.

Dedupe: `blockStats` counts every interception (no time-window dedupe). For reporting, treat `events{type}` counts as "interceptions", not unique users/sites — unique-site count = `Object.keys(blockStats).length`.

## Privacy guarantees

- No URLs transmitted; `hostname` stays in local storage only (used for per-site prefs the user explicitly set)
- No page content, keystrokes beyond the intercepted shortcut type, or identifiers collected
- `chrome.storage.session` used for ephemeral logs; `storage.local` only for user prefs + block stats they can reset
- **No usage telemetry**: page views, onboarding/what's-new impressions, CTA clicks, store/creator link clicks, consent events and activation events are NOT collected (allowlist rejects them)
- **No persistent ID**: `client_id` is random per batch — no cross-session or cross-event linkage possible
- Destination is built-in GA4 **Measurement Protocol** (`/mp/collect`); `/g/collect` client hits were silently dropped and removed
- The `api_secret` is embedded in `background.js` (unavoidable — MV3 CSP blocks gtag.js on extension pages); it permits event spam only, no data access. Rotate in GA4 if abused
- Custom `telemetryEndpoint` in `storage.local` overrides the built-in destination (any JSON `{id, events}` collector, or another `/mp/collect` URL)
- Public privacy policy: `docs/privacy/index.html` (EN/PT/ES, v2.0) — declares anonymous counters only
- **Store data-safety forms still need updating** to declare anonymous aggregate analytics (see `/release-governance` gates)

## What cannot be measured (by design)

Per-user metrics — session time, retention, DAU/WAU from telemetry, funnel conversion — require a persistent identifier, which is personal data under LGPD/GDPR. They are intentionally not collected. Store-reported WAU and install trends remain the lawful aggregate signals.

## Known gaps / future work

- [ ] No export mechanism for blockStats (CSV/JSON) — would enable the measurement loop without telemetry
- [x] GA4 Measurement Protocol built-in (`GA4_MP_URL` in `background.js`); verified end-to-end — events visible in GA4 Realtime (2026-12-21). Custom dimensions `version`/`browser`/`locale`/`rating`/`detail` still need registration in GA4 admin to appear in standard reports
- [ ] Review-prompt funnel events (`review_prompt_shown`, `review_prompt_clicked`) not instrumented — and intentionally so under the counters-only model (would be usage data); revisit only if reclassified as anonymous aggregates
- [ ] **Store data-safety forms**: declare "anonymous aggregate analytics, no personal data, no identifiers" — privacy policy v2.0 already reflects this
- [ ] Orphan i18n keys remain in `_locales` (`consentTitle`, `consentText`, `consentYes/No`, `consentDoneYes/No`, `popupTelemetryLabel/Dismiss`) — harmless; remove in a cleanup pass if desired
