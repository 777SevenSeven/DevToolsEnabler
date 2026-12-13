# Discoverability Review — DevToolsEnabler

**Date:** 2026-12-13 · **Skill:** `/discoverability-review` · **Scope:** GitHub repo + Chrome/Edge/Firefox stores

> Labels: **[verified]** observed data · **[estimate]** inferred · **[hypothesis]** unproven

## A. Diagnosis

The project is currently discoverable through:

- **Brand term** `devtools enabler` — only 2 repos use it `in:name` **[verified]**; our repo ranks #1 by recency **[verified]**
- **Category terms** `developer tools`, `browser extension` — extremely crowded **[verified]**
- **Problem terms** (`f12`, `inspect element blocked`, `disable devtools`) — small but high-intent niche **[verified]**
- **Store shelves** — Chrome "Related" rail shows ~10 direct competitors **[verified]**

Main limitations: 0 GitHub stars, 0 Chrome ratings, store version (7.0) lags repo (7.5), Edge's dedicated search-terms field unused.

## B. Keyword research

GitHub repository search counts, queried 2026-12-13:

| Keyword | Repos found | Competition | Evidence | Recommendation |
|---|---|---|---|---|
| `devtools enabler` | 7 (2 in:name) | Very low | Own brand term; we rank #1 | **Primary brand keyword** — keep everywhere |
| `disable devtools` / `disable-devtools` | 15 / 20 | Low | Technique name; relevant ecosystem | **Secondary** — natural fit |
| `enable developer tools` | 3 | Very low | Direct capability phrase | **Good opportunity** — underused |
| `devtools unblocker` | 1 | Minimal | Niche synonym | Experimental |
| `anti-debugger` + browser | 10 | Low | Technique category | Secondary |
| `f12 devtools extension` | 4 | Very low | Problem-adjacent | **Good opportunity** |
| `inspect element blocked` | 9 | Very low | Problem-oriented | **Good opportunity** |
| `devtools right click extension` | 5 | Very low | Problem-oriented | **Good opportunity** |
| `developer tools extension` | 348 | High | Broad category | Low priority — saturated |
| `browser extension manifest v3` | 699 | Very high | Generic stack terms | Low priority for differentiation |

**Category vs query:** "Developer Tools" is a store *category* (~28k extensions per aggregator data **[estimate]**), not a user query. Problem-oriented terms have less competition and higher intent-match.

## B2. Search intent mining (Google autocomplete, 2026-12-13)

Mined via Google Suggest autocomplete — real user phrasing **[verified as demand signal; volumes unknown]**.

| Phrase (as users type it) | Intent type | Autocomplete evidence | Assessment |
|---|---|---|---|
| `inspect element not working` | Problem | Strong cluster: `on website`, `chrome`, `f12 inspect element not working`, `permanent`, browser variants | **Golden** — exact pain, high demand signal |
| `right click disabled` | Problem | Strong: `on website`, `on website how to enable`, `on site` | **Golden** |
| `f12 not working in chrome` | Problem | Present among mixed intents (boot menu, Steam, laptop) — browser variant qualifies | **Golden** (browser-scoped only) |
| `inspect element blocked bypass` | Solution | `bypass`, `on website`, `by client` variants | **Golden** — solution phrasing |
| `disable devtools detection` | Feature/solution | `extension`, `chrome`, `detection` variants | **Golden/secondary** — ambiguous direction; relevant since we neutralize detection |
| `how to enable developer tools in chrome` | Solution | Strong but mostly browser-settings intent | Secondary — partial intent match |
| `chrome devtools not opening` | Problem | Weak (2 suggestions) | Experimental — usually a different root cause |
| `unblock f12`, `website blocked developer tools` | Solution | **No autocomplete suggestions** | Avoid for now — no demand evidence |

**Key insight:** users search *pains* (`inspect element not working`, `right click disabled on website`), not capability names. These phrases should appear naturally in README problem framing and store descriptions — several already do after the latest edit.

## C. Competitive benchmark

Chrome Web Store "Related" shelf (same discovery surface) **[verified]**:

| Competitor | Rating | Users | Pattern |
|---|---|---|---|
| AntiDebug Breaker | 5.0 | n/a | AI/agent-tooling angle |
| Anti Debugger Pro | 5.0 | n/a | Chinese-market, aggressive feature list |
| BrowserUnlocker | 5.0 | n/a | "Take back your browser" positioning — similar to ours |
| Anti Anti Debug | 4.7 | n/a | Minimalist single-purpose |
| StreamGuard | 3.0 | n/a | Bundles popup blocking |
| DevTools Unlock Open | 0 ratings | n/a | OSS positioning |
| Woah, You Can't Do That | 0 ratings | n/a | Humor branding |

GitHub side: our repo is the only `devtools enabler`-named project with store presence **[verified]**. Most competitors have no public source repo — **open-source + multi-store is a differentiator**.

## D. GitHub Topics

Current: `browser-extension`, `manifest-v3`, `chromium`, `devtools`, `javascript`, `web-development`, `privacy`, `firefox`, `microsoft-edge` — all accurate.

| Assessment | Topic |
|---|---|
| Keep | All current — each describes real content |
| Consider adding | `accessibility` — store listing targets a11y audits; real use case, moderate competition |
| Consider adding | `debugging` — broader intent than `devtools` alone |
| Avoid | `google-chrome` (redundant w/ chromium), generic `productivity` |

## E. README opportunities

Current README already implements the case-study model well. Remaining gaps:

- **[P2]** Problem section could include literal problem queries naturally: "when F12 does nothing", "when right-click is disabled" — currently implied, not stated as user language
- **[P2]** No mention of `disable-devtool` (the common library/sites use) — naming it helps technical evaluators recognize coverage
- **[P3]** Screenshots lack captions tying them to features

## F. Marketplaces

| Store | Listing state | Keyword lever |
|---|---|---|
| Chrome Web Store | v7.0, 79 users, **0 ratings** | No keyword field — name/summary/category only; ratings are the biggest ranking gap |
| Edge Add-ons | Published, ~45–48 WAU | **Dedicated search-terms field (up to 7) — UNUSED.** Recommended terms: `devtools`, `f12`, `developer tools`, `inspect element`, `right click`, `anti-debugger`, `browser extension` |
| Firefox Add-ons | Published | Tags field — mirror GitHub topics |

Store↔GitHub consistency: terminology already aligns (`devtools`, `developer tools`, `manifest v3`) **[verified]**. Gap: Edge search terms empty, Firefox tags unverified.

## G. Action plan

| Priority | Change | Impact | Effort |
|---|---|---|---|
| **P0** | Publish v7.5 to Chrome store (repo is ahead) | Freshness signal | Low |
| **P0** | Fill Edge Add-ons 7 search terms | First use of dedicated keyword field | Low |
| **P1** | Encourage ratings on Chrome store (in-extension prompt post-ON-use?) | Biggest ranking lever — 0 ratings now | Medium |
| **P1** | Add `accessibility` + `debugging` topics | New intent surfaces | Low |
| **P2** | Add problem-query language to README problem section | Long-tail discoverability | Low — **done** (`2c87a64`) |
| **P2** | Mirror intent-mined phrases (`inspect element not working`, `right click disabled on website`) in Chrome/Edge/Firefox store descriptions | Store search matching | Low |
| **P2** | Verify Firefox tags mirror topics | Cross-store consistency | Low |
| **P3** | Track keyword positions quarterly (this review as baseline) | Continuous intelligence | Low |

## H. Sources

- GitHub Docs — repository search qualifiers, topics classification (queried 2026-12-13)
- GitHub Repo-Topix engineering blog — ML topic extraction from name/description/README
- Chrome Web Store listing + Related shelf — chromewebstore.google.com/detail/pbnlbadpeblgajhidiopfbfpmkegamfh
- developer.chrome.com/docs/webstore/discovery — ranking signals, anti-stuffing policy
- learn.microsoft.com Edge publish docs — 7 search terms field
- Chrome Web Store Analytics + Edge Add-ons analytics exports (Dec/2026)
- Extension directory aggregators (category-size estimates)

**Limitations:** Edge/Firefox listing internals are JS-rendered (not scraped); store search-result positions not directly measurable without rank-tracking tools; search volumes unavailable — demand assessed via competition proxies only.
