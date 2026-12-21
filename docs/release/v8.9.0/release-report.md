# Release report — DevTools Enabler v8.9.0

**Status: READY — awaiting explicit human publish authorization.** All gates pass; store disclosures + drafts complete on all 3 stores; artifacts built and frozen.

## Artifacts (frozen 2026-12-21)

| Store | File | SHA-256 |
|---|---|---|
| CWS + Edge | `dist/devtools-enabler-8.9.0.zip` | `86c7d6460868a21931be01aa84391e3db3a75059ec45dc4a5b1e1469ce546eeb` |
| Firefox AMO | `dist/devtools-enabler-8.9.0-amo.zip` | `8a84f28d49857a9d1c73c05f64913a55b5a47117b3fce5a3fbd215e196e80661` |

Manifest verified `8.9.0` inside both zips (55 entries). AMO variant adds `background.scripts` per AMO MV3 requirement.

## What ships (delta on v8.8.0)

- What's-new page becomes the focus: interactive star-rating widget (persisted `prevVersionRating`, re-ratable with visual states), release notes for 2 versions with group badges + internal scroll, community metrics compacted, "thank you" closing message
- Store-aware feedback CTA (`detectStore()` → CWS/Edge/Firefox review surface)
- **Anonymous-counter telemetry only** — usage/clickstream telemetry removed entirely. Sends just: `extension_installed`, `extension_updated`, `value_delivered` (aggregated), `prev_version_rating`. No consent UI anywhere; `client_id` is random per batch and never stored, so events are unlinkable anonymous statistics (outside LGPD/GDPR scope). Verified live in GA4 Realtime via Measurement Protocol
- WCAG AAA contrast pass (`--accent-text`), non-color-dependent hover/active/focus states
- **Popup a11y + clarity pass**: ON/OFF switch enlarged (64×34), solid OFF state, hover/active/focus ring, `prefers-reduced-motion`, descriptive `aria-label` ×11 locales, AA-fixed text contrast
- **Detected-sites history**: domains where the observer detects blocking while protection stays OFF (auto-mode off or user opt-out) are recorded locally — popup shows "N site(s) detected that block developer tools" + hostnames
- **Granular configuration UI** (Softonic review response): global "Auto-protect restrictive sites" toggle (auto-mode was invisible before), "Managed sites" section with per-domain Enable/Remove, `ENABLE_SITE`/`REMOVE_SITE`/`SET_AUTOMODE` messages, README Configuration section
- **Manual OFF now opts out of auto-activation** per domain (fixes silent re-activation going against user choice)
- Store assets v2 (PRs #4–#8): text-only screenshot cards EN+pt-BR, giant-bold-text preview tiles for store search/browse placements, community-trust copy, social banner

## Evidence summary

- QA: 21/21 chromium latest run (auto-mode + lifecycle specs, incl. detectedSites history + granular-config tests); earlier 30/30 lifecycle ×3 browsers post counters-refactor; onboarding-check green; telemetry-check PASS (live `/mp/collect` hit — counter-only payload, fresh `client_id` per batch)
- i18n: 11 locales × 110 keys, 0 missing; `obPrivacyNote` + new popup keys in all locales (ja/ru/zh EN fallback pending native review)
- a11y: contrast ratios measured (4.9:1 → 7.1–8.1:1 AAA); toggle state now evident via size/fill/hover/focus + accessible name; axe scan green
- Telemetry: spec asserts banned usage events (`onboarding_shown`, `review_cta_*`, `store_chip_clicked`, consent events, `extension_activated`/`auto_activated`) never reach the payload

## Check 14 — privacy disclosures: CLEARED 2026-12-21

Privacy policy v2.0 is **live** — GitHub Pages enabled 2026-12-21, `https://777sevenseven.github.io/DevToolsEnabler/privacy/` and `/uninstall/` verified HTTP 200. All store disclosures updated via Playwright (drafts saved, nothing published):

1. ~~Enable GitHub Pages~~ — **DONE**
2. **Privacy-policy URLs** → CWS privacy tab, AMO, Edge `/privacy` all point to `https://777sevenseven.github.io/DevToolsEnabler/privacy/` — **DONE**
3. **Data-safety / privacy forms** on all three stores declare anonymous aggregate analytics — **DONE** (CWS data-safety, AMO notices, Edge `/privacy`: 9 data-usage categories unchecked, 3 certifications checked, permission justifications present, remote code = No)
4. **Store assets uploaded** — CWS (EN+pt-BR localized + global screenshots, small+marquee tiles), AMO (icon + 5 screenshots), Edge (EN+pt-BR: logo, small+large tiles, 5 screenshots each) — **DONE**. Edge other 8 locales still carry older copy — follow-up candidate
5. **Listing copy** updated to mention auto-protect + managed sites (answers Softonic cons) — **DONE** on CWS EN/pt-BR, AMO EN/pt-BR, Edge EN/pt-BR
6. Optionally register GA4 custom dimensions (`version`, `browser`, `locale`, `rating`, `detail`) — optional, not blocking

### Data-safety draft (for store forms)

- **Data collected**: Analytics — anonymous aggregate counters only: extension installed/updated counts, total protections delivered, previous-version rating distribution, app version, browser type, UI language, timestamps
- **Purpose**: Product improvement (install trends, core-value verification, rating distribution per release)
- **Linked to user**: No — no user ID, no persistent identifier, no fingerprint; each batch uses a random client ID generated on the fly and discarded
- **Shared with third parties**: Google Analytics 4 (Google LLC, USA) — Measurement Protocol
- **Consent**: Not required — anonymous aggregate data cannot identify a person (outside LGPD/GDPR personal-data scope); no consent prompt exists
- **No collection of**: URLs, browsing history, page content, usage sessions, per-user activity, personal info, cookies, any persistent identifier

## Rollback

MINOR, backward compatible: `git revert` the merge or resubmit the v8.8.0 artifact (`dist/devtools-enabler-8.8.0.zip`, SHA-256 `5335803d…e55d`). Retired storage keys (`telemetryId`/`telemetryConsent`/`telemetryRowDismissed`) are deleted on init — safe one-way cleanup. Store-side rollback = republish previous approved version per store dashboard.

## Next steps

1. ~~Human: update disclosures~~ — **DONE 2026-12-21**
2. ~~Merge PR `feature/creator-links-and-feedback`~~ — **DONE** (PR #3 merged)
3. ~~`/versioning`: bump + CHANGELOG + rebuild + SHA-256~~ — **DONE**: manifest/build-zip at 8.9.0, CHANGELOG + release-notes entries added, both zips built and hash-recorded above
4. **Explicit human authorization** → `/release-governance` submission per store: upload `devtools-enabler-8.9.0.zip` (CWS + Edge) / `devtools-enabler-8.9.0-amo.zip` (AMO), submit for review, publish listings

---
*Generated by /release-governance. Publication is prohibited until the authorization box is checked.*
