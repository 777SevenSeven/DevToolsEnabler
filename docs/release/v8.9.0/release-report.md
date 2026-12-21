# Release report — DevTools Enabler v8.9.0 (PROPOSED)

**Status: BLOCKED — privacy disclosures pending.** Technically ready; publication prohibited until check 14 clears and human authorization is given.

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

## Blocking condition (check 14 — CRITICAL)

Privacy policy v2.0 is **live** — GitHub Pages enabled 2026-12-21, `https://777sevenseven.github.io/DevToolsEnabler/privacy/` and `/uninstall/` verified HTTP 200. Still blocking submission:

1. ~~Enable GitHub Pages~~ — **DONE**
2. Point store privacy-policy URLs at `https://777sevenseven.github.io/DevToolsEnabler/privacy/` (CWS privacy tab, AMO, Edge)
3. **Data-safety forms** on all three stores → declare anonymous aggregate analytics (draft copy below — much simpler than the opt-in version)
4. Upload new store assets (screenshots EN/pt-BR, bold preview tiles, tiles) to CWS/Edge/AMO dashboards
5. Update listing copy to mention auto-mode + managed sites (answers Softonic review cons)
6. Optionally register GA4 custom dimensions (`version`, `browser`, `locale`, `rating`, `detail`)

### Data-safety draft (for store forms)

- **Data collected**: Analytics — anonymous aggregate counters only: extension installed/updated counts, total protections delivered, previous-version rating distribution, app version, browser type, UI language, timestamps
- **Purpose**: Product improvement (install trends, core-value verification, rating distribution per release)
- **Linked to user**: No — no user ID, no persistent identifier, no fingerprint; each batch uses a random client ID generated on the fly and discarded
- **Shared with third parties**: Google Analytics 4 (Google LLC, USA) — Measurement Protocol
- **Consent**: Not required — anonymous aggregate data cannot identify a person (outside LGPD/GDPR personal-data scope); no consent prompt exists
- **No collection of**: URLs, browsing history, page content, usage sessions, per-user activity, personal info, cookies, any persistent identifier

## Rollback

MINOR, backward compatible: `git revert` the merge or resubmit the v8.8.0 artifact (`dist/devtools-enabler-8.8.0.zip`, SHA-256 `5335803d…e55d`). Retired storage keys (`telemetryId`/`telemetryConsent`/`telemetryRowDismissed`) are deleted on init — safe one-way cleanup. Store-side rollback = republish previous approved version per store dashboard.

## Next steps after unblocking

1. Human: update disclosures (above)
2. Open/merge PR `feature/creator-links-and-feedback` → `main` (git-workflow) — PR #3 already open
3. `/versioning`: bump manifest 8.8.0 → 8.9.0, CHANGELOG entry, rebuild `build-zip.py` (+ `-amo` variant), record SHA-256
4. Present artifact + this report → **explicit human authorization** → `/release-governance` submission per store

---
*Generated by /release-governance. Publication is prohibited until the authorization box is checked.*
