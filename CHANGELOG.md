# Changelog

## [8.9.2] - 2026-12-21

### Fixed
- Packaging: `observer.js` (passive auto-protect detection content script) was missing from release archives built since 8.9.0 — added to the build manifest so packaged builds match the declared `content_scripts`

## [8.9.1] - 2026-12-21

### Added
- `_locales/zh_CN` locale pack (copy of `zh`) so the Chrome Web Store recognizes and offers a Chinese (Simplified) store listing; `zh` is kept for other Chinese variants

## [8.9.0] - 2026-12-21

### Added
- What's-new page: interactive star-rating widget (persisted, re-ratable), release notes for 2 versions with group badges, store-aware review CTA (CWS/Edge/Firefox)
- Anonymous-counter telemetry via GA4 Measurement Protocol: install/update counts, protections delivered, previous-version rating — random per-batch client ID, no identifiers, no consent UI needed
- Detected-sites history: popup lists domains observed blocking dev tools while protection stayed OFF ("N site(s) detected")
- Granular configuration UI: "Auto-protect restrictive sites" toggle (auto-mode now visible, ON by default) and "Managed sites" section with per-domain Enable/Remove

### Changed
- Popup ON/OFF switch: larger (64×34), solid OFF state, hover/active/focus ring, descriptive aria-label in all 11 locales, AA contrast fix
- Manual OFF on a site now opts out of auto-activation for that domain (previously auto-mode could silently re-enable)
- Privacy surfaces simplified: telemetry toggle/consent UI removed; anonymous counters are the only data leaving the device

### Fixed
- ja/ru/zh placeholder strings for new popup keys backfilled (EN fallback, pending native review)

## [8.8.0] - 2026-12-13

### Added
- Lifecycle page (`src/onboarding/`): opens in a new tab on install (onboarding flow) and on update (what's-new for the current version), per Engineering Standard `/onboarding`
- What's-new renders bundled `release-notes.json` for the current version only — offline, versioned, CSP-clean
- Social proof: honest local stats (per-site unblock totals) plus optional global snapshot from `metrics.json` (section hidden while no real data exists)
- Store review CTA: deep-links to the correct store per browser, dismissible, remembered, never shown before a value moment on first install
- `TRACK_EVENT` message action (allowlisted) feeding the store-reviews funnel: `onboarding_shown`, `whats_new_viewed`, `review_cta_clicked`, `page_dismissed`
- Popup footer "What's new" link opening the lifecycle page on demand
- 25 new i18n keys across all 11 locales

### Changed
- `manifest.json`: `background.scripts` added alongside `service_worker` (required by Firefox AMO MV3 validation; ignored by Chromium) and `gecko.id` corrected to `devtools-enabler@andredev33.com`

## [8.7.3] - 2026-12-13

### Fixed
- Russian locale: 4 more message strings had lost their Cyrillic text during an earlier bulk translation (only punctuation remained): reload-confirm message, extreme-mode warning, blocked-count and empty-stats labels. Re-translated; extended programmatic check now also flags letterless strings, confirming 0 suspect entries across all 11 locales

## [8.7.2] - 2026-12-13

### Fixed
- Russian locale: 9 message keys were empty/whitespace (V8.6-era strings missed in translation) — Russian users would have seen blank buttons/labels. Translated: confirm reload, cancel, extreme mode, stats reset, extreme title, and event-type short labels. Programmatic check now confirms 0 empty/missing keys across all 11 locales

## [8.7.1] - 2026-12-13

### Fixed
- Extreme mode now actually suppresses site event handlers: its capture-phase `stopImmediatePropagation` was being neutralized by the extension's own `Event.prototype` wrapper (found by Browser-Extension-QA e2e — site handlers ran despite extreme mode). The handler now calls the captured original method directly

## [8.7.0] - 2026-12-13

### Added
- Optional privacy-first telemetry layer in `background.js`: anonymous batched events (`extension_installed`, `extension_activated`, aggregated `value_delivered`) transmitted only when `telemetryEndpoint` is configured in `storage.local`; dormant by default — no endpoint ships set
- Telemetry payloads carry version/browser/locale only — no URLs, hostnames, content, or user identifiers beyond a random local UUID

### Changed
- `docs/product-analytics.md` updated: local-first + optional telemetry model, event taxonomy, disclosure requirements before enabling

## [8.6.1] - 2026-12-13

### Changed
- Removed page-console logging from `inject.js` (MAIN world) and service-worker info log — activity still reaches the popup log via `postMessage`; less console noise and fingerprinting surface
- Added `docs/product-analytics.md` documenting the local-only analytics model and event taxonomy

## [8.6] - 2026-12-13

### Added
- Reload confirmation dialog before enabling protection on a site (no more surprise page reloads)
- Extreme mode (per-site): suppresses the site's own event handlers (e.g. TikTok-style custom menus) via capture-phase interception; red toolbar icon while active
- Block statistics per site: total attempts blocked + breakdown by event type (right-click, F12, copy, paste, selection), with reset
- Detailed activity log: each entry shows which protection was triggered (e.g. `preventDefault (Ctrl+Shift+I)`)
- `aria-live` region, `role="switch"`/`aria-checked` on toggle, `:focus-visible` styles, dynamic `lang`/`dir` per UI locale, logical CSS properties
- Top-level `icons` and `browser_specific_settings.gecko` (Firefox/AMO readiness)

### Changed
- Activity log messages now carry a `detail` field (intercepted method + key combo)
- Message handler validates action allowlist and payload types
- Removed unused `contextMenus` and redundant `tabs` permissions

### Fixed
- `postMessage` bridge now validates payload shape before forwarding to background

## [8.5] - (previous)

- Contextual per-site persistence, popup UI, 11-locale i18n (see git history / v8-compatibility-layer merge)
