# Store Disclosure Update — DevTools Enabler — 2026-12-21

**Skill:** `/store-optimization` + `/release-governance` · **Status:** DRAFT — owner fills dashboards; submission gated by release authorization
**Context:** telemetry reduced to anonymous aggregate counters (no consent, no persistent ID). All listing copy claiming "no data collection / no telemetry" is now **false** and must be corrected in the same submission that ships v8.9.0.

**Privacy policy URL (all stores):**
```
https://777sevenseven.github.io/DevToolsEnabler/privacy/
```
✅ GitHub Pages enabled 2026-12-21 — `/privacy/` and `/uninstall/` verified live (HTTP 200).

---

## 1. Listing copy fixes (replace in CWS / Edge / AMO)

### Chrome Web Store — EN

**Summary** (≤132) — replace "no data collection":
```
Inspect element not working? Restore F12, right-click and DevTools on sites that block them — per tab, private, anonymous counters only.
```
*(126 chars)*

**Description — replace the `## Privacy` section** with:
```markdown
## Privacy

Local-first. The extension sends only **anonymous aggregate counters** — install/update counts, total protections delivered, and previous-version rating — plus app version, browser type and UI language, to Google Analytics 4. There is **no user ID, no persistent identifier, no URLs, no browsing data and no usage tracking**; each batch uses a random ID generated on the fly and discarded. No accounts, no cookies. Full details: [Privacy Policy](https://777sevenseven.github.io/DevToolsEnabler/privacy/).
```

### Chrome Web Store — pt-BR

**Summary** (≤132):
```
Não consegue inspecionar elemento? Restaure F12, clique direito e DevTools em sites que bloqueiam — por aba, privado, só contadores anônimos.
```

**Description — `## Privacidade` section:**
```markdown
## Privacidade

Local-first. A extensão envia apenas **contadores anônimos agregados** — contagens de instalação/atualização, total de proteções entregues e avaliação da versão anterior — além de versão do app, tipo de navegador e idioma, para o Google Analytics 4. **Sem ID de usuário, sem identificador persistente, sem URLs, sem dados de navegação e sem rastreamento de uso**; cada lote usa um ID aleatório gerado na hora e descartado. Sem contas, sem cookies. Detalhes: [Política de Privacidade](https://777sevenseven.github.io/DevToolsEnabler/privacy/?lang=pt).
```

### Edge Add-ons / Firefox AMO

Same EN/pt-BR privacy blocks. AMO additionally: set the **privacy policy URL** field to the policy link and tick the data-collection declaration below.

---

## 2. Data-safety / privacy disclosures (dashboard forms)

### Chrome Web Store — "Privacy practices" tab

| Question | Answer |
|---|---|
| Does your extension handle user data? | **Yes — anonymous analytics only** |
| Data types collected | "App activity" → **App interactions** (anonymous counters: install/update, protections delivered, rating); "App info and performance" → **Crash logs**: No |
| Purposes | **Analytics** only — product improvement |
| Linked to user identity | **No** — no user ID, no persistent identifier |
| Shared with third parties | **Yes** — Google Analytics 4 (Google LLC, USA), Measurement Protocol |
| Security practices | Data is encrypted in transit (HTTPS); cannot be deleted per-user because no user-level records exist (anonymous by design) |
| Privacy policy URL | `https://777sevenseven.github.io/DevToolsEnabler/privacy/` |

### Microsoft Edge Add-ons — privacy section

- **Privacy policy URL:** same link
- **Data usage declaration:** "This extension collects anonymous aggregate usage counters (install/update counts, feature-value totals, version rating) sent to Google Analytics 4. No personal data, no identifiers, no browsing data."

### Firefox Add-ons (AMO) — listing privacy fields

- **Privacy policy:** same URL
- **Data collection notice** (AMO requires explicit declaration in listing):
```
This add-on collects anonymous usage statistics: counters for installation,
updates, protections delivered, and the previous version's rating, plus
app version, browser and UI language — sent to Google Analytics 4. No
personal data, no identifiers, no browsing history, no cookies. Each
analytics batch uses a random ID that is never stored.
```

---

## 3b. Store creatives v2 (2026-12-21)

All listing images regenerated **without embedded screenshots** — text/keyword/metric/trust cards only, sourced from the Softonic keyword CSV + `metrics.json`:

- `docs/assets/screenshots/screenshot-1..5.png` — CWS global (EN), 1280×800
- `docs/assets/screenshots-pt-BR/screenshot-1..5.png` — CWS pt-BR, 1280×800
- `docs/assets/cws-store/{en,pt-BR}/{small,large}-tile.png` — CWS promo tiles
- `docs/assets/edge-store/{en,pt-BR}/{small,large}-tile.png` — Edge tiles
- `docs/assets/edge-store/{en,pt-BR}/screenshot-1..5.png` — Edge listing images (same cards)
- `docs/assets/social-preview.png` — repo/social banner, 1280×640 (text-only)

**Rule applied:** no product screenshots inside ANY store image — only the logo assets keep raster sizes. Logos excluded per owner instruction.

Every asset carries: top keywords (developer tools, right-click, anti-debugger, one-click…), real metrics (1,800+ installs, 3+ stores, 11 languages, ~12 KB), top PVs, the **Softonic trust line** ("★ Featured on Softonic"), **country flags** (US·BR·IN·VN·ES·CN·IE·KR·JP·FI) and the **OS row** (Windows·macOS·Linux·ChromeOS). Generator: `Browser-Extension-QA/scripts/gen-store-assets-v2.py`. `mosaic-spec.json` (v1, screenshot-based) is superseded.

## 4. What does NOT change

- Permissions (`scripting`, `activeTab`, `storage`, `<all_urls>`) — already justified
- Listing name, summary keywords, tags — unchanged (privacy tag stays accurate)
- Screenshots — unchanged unless creatives are regenerated

## Compliance checklist

- [ ] GitHub Pages live → privacy URL verified in all 3 stores' fields
- [ ] "no data collection / no telemetry" phrases removed from **every** locale listing
- [ ] Data-safety answers match the actual payload (counters only — verified in `docs/product-analytics.md`)
- [ ] AMO data-collection notice text pasted verbatim (AMO reviewers check it)
- [ ] Submission only after `/release-governance` authorization for v8.9.0

## Handoff

→ Owner enters drafts in dashboards (draft mode allowed pre-gate) → `/distribution-automation` for validation → release authorization → publish.
