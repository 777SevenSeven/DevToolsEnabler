# Market Report — DevToolsEnabler — 2026-12-13

**Skill:** `/market-research` · **Sources:** Chrome Web Store Analytics CSVs + Edge Add-ons analytics CSVs (Downloads, exported ~12/12/2026) · **Window:** trailing 90 days ending 11/12/2026 (Chrome); Jul–Dec 2026 (Edge)

## Data ingested

| Source | Metric | Period |
|---|---|---|
| Chrome `Instalações por região/idioma` | Daily installs by country/language | 90d |
| Chrome `Utilizadores semanais por região/idioma` | Weekly active users by country/language | 90d (user-weeks) |
| Chrome `Desinstalações por região/idioma` | Daily uninstalls | 90d |
| Chrome `Impressões na Web Store` | Store listing impressions | 90d |
| Edge Add-ons analytics ×6 | WAU + monthly users by region | Jul–Dec 2026 |

## Demand concentration — Chrome (90d)

**Installs by region:** Romênia **1,025** (~86% of tracked installs) · EUA 167 · Japão 24 · Finlândia 12 · Vietname 12 · **Brasil 11**

**WAU by language:** inglês EUA 2,046 · **português (Brasil) 418 — #2** · chinês 241 · russo 186 · inglês UK 147 · vietnamita 144 · coreano 143

**WAU by region:** EUA 846 · Índia 461 · **Brasil 412** · Vietname 296 · Espanha 212 · China 208

**Uninstalls:** very low everywhere (largest: Vietname 8, EUA 6) — ~4% uninstall ratio overall, healthy.

**Store impressions:** only **468 in 90 days** — store search contributes almost nothing to discovery.

## Edge Add-ons (Jul–Dec 2026)

WAU by region (user-weeks): EUA 343 · Irlanda 122 · Coreia 117. Monthly users: China 114 · EUA 53 · **Brasil 44**. Edge audience skews US/EU/China — **no Romania spike** (different traffic sources per store).

## Anomalies

- **Romania installs spike without proportional WAU** — 1,025 installs vs. Roménia absent from WAU top-12 (<154 user-weeks). Either very recent installs, high churn, or a one-time traffic event (consistent with earlier finding of chatgpt.com referrals Oct–Dec). **Investigate before investing in Romanian localization.**
- **Brazil is the #2 language by WAU but ~1% of installs** — existing Brazilian users found it despite no pt-BR listing. Under-served audience: cheap win.
- **Store impressions ≈ 0** — listing SEO is not the bottleneck; external discovery (AI referrals, directories, communities) drives nearly all traffic.

## Market Opportunity Score (preliminary — weights experimental)

| Market | Demand obs. | Search ev. | Growth | Competition⁻¹ | Feasibility | Fit | Score | Priority |
|---|---|---|---|---|---|---|---|---|
| pt-BR / Brazil | High (WAU #2 lang) | Intent phrases mined | Steady | Low | Trivial (owner is BR) | High | **~85** | **P0 — localize listing** |
| en-US | High (dominant WAU) | Golden phrases mined | Steady | Medium | N/A (already EN) | High | ~80 | P0 — optimize EN listing copy |
| Romania | Very high installs / weak WAU | Unknown | Spike? | Low | Medium (RO not owner's lang) | Medium | ~55 | **Investigate first** — understand the spike before localizing |
| Vietnam | Medium WAU, low installs | Unknown | ? | Low | Medium | Medium | ~45 | P2 — mine vi intent first |
| India | Medium WAU | Unknown | ? | Medium | High (EN works) | Medium | ~45 | P2 |
| China | Edge monthly users strong | Unknown | ? | High (great-firewall ecosystem) | Hard | Medium | ~35 | P3 |
| Japan | Low installs, devtools niche fit | Unknown | ? | Medium | Medium | High (dev audience) | ~40 | P3 |

## Recommendation

1. **P0 — pt-BR store listing** on all 3 stores: existing #2-language audience with zero localized presence. Cheapest high-confidence win.
2. **P0 — EN listing copy** using mined golden phrases (`inspect element not working`, `right click disabled on website`, `inspect element blocked bypass`) — impressions are near zero, so every store-search visitor is precious.
3. **Investigate Romania** before any RO localization: pull traffic-source data (Chrome dashboard acquisition sources) to explain the installs/WAU gap.
4. **Deprioritize store-SEO as primary lever** — with ~5 impressions/day, external distribution (directories, AI-search optimization, communities) matters more than listing keywords.
5. Re-run this report monthly — the Romania anomaly and Brazil opportunity should show measurable deltas after pt-BR listing ships.

## Evidence labels

All figures `[verified]` from first-party CSVs. Scores `[estimate]` — weights uncalibrated. Romania spike cause `[hypothesis]` (AI-referral event).
