# Internationalization Plan — DevToolsEnabler — 2026-12-13

**Skill:** `/internationalization` · **Inputs:** `market-report-2026-12.md` + `discoverability-review.md`

## Market × language matrix

| Market | Lang | Demand evidence | Keyword opportunity | Competition | Localization cost | Product fit | Score | Decision |
|---|---|---|---|---|---|---|---|---|
| Brazil | pt-BR | WAU #2 language (418 user-weeks), only 11 installs/90d | Intent phrases unmined — run next | Low | **Trivial** (owner is BR) | High | ~85 | **Enter first** |
| USA/EN | en | Dominant WAU (2,046 lang user-weeks) | Golden phrases already mined | Medium | N/A | High | ~80 | Optimize EN copy (no localization needed) |
| Romania | ro | 1,025 installs but weak WAU — anomaly | Unknown | Low | Medium (needs native review) | Medium | ~55 | **Hold** — investigate traffic source first |
| Vietnam | vi | WAU 296 region / 144 lang, low installs | Unknown | Low | Medium | Medium | ~45 | P2 — mine vi phrases first |
| India | en/hi | WAU 461 region | English works | Medium | Low (EN listing covers) | Medium | ~45 | P2 — EN listing optimization covers |
| Japan | ja | Low installs (24), strong devtools niche fit | Unknown | Medium | Medium | High | ~40 | P3 |
| China | zh | Edge monthly users strong (114); Chrome minimal | Unknown | High | Hard (ecosystem friction) | Medium | ~35 | P3 — Edge-only consideration |

## Recommended sequence

1. **pt-BR store listings** (all 3 stores) — existing #2-language audience, zero localized presence, owner is a native speaker → lowest cost, highest confidence
2. **EN listing optimization** — apply mined golden phrases (`inspect element not working`, `right click disabled on website`, `inspect element blocked bypass`) — note: store impressions are ~5/day so impact is bounded; external discovery remains the bigger lever
3. **Romania investigation** — pull Chrome dashboard acquisition sources before deciding; if installs came from a one-time AI-referral event, localization is premature
4. **P2 candidates** (Vietnam, India) — only after pt-BR ships and shows measurable delta

## Localization scope per market

| Surface | pt-BR | ro (if approved) | vi/ja (future) |
|---|---|---|---|
| Store listing fields | **Yes — first** | Yes | Yes |
| Extension UI (`_locales`) | Evaluate after listing delta | Later | Later |
| GitHub README | Optional — dev audience in BR searches EN heavily | No | No |
| Marketing/site | Later | No | No |

Note: `_locales` already exists in the repo — check which locales are currently shipped before scoping UI work.

## Measurement plan

Baseline (already captured in market-report): pt-BR WAU 418 user-weeks/90d, Brazil installs 11/90d, store impressions 468/90d.

Re-measure at +30 days post-publish: pt-BR installs, Brazil WAU, listing impressions, conversion. Feed deltas back to `/market-research`.

## Evidence & confidence

Scores `[estimate]` — weights uncalibrated (n=1 product). Romania decision explicitly deferred pending `[verified]` traffic-source data. pt-BR recommendation `[high confidence]*` — driven by first-party WAU data + trivial localization cost.
