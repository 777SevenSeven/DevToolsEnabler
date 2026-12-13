# Distribution Log — Chrome Web Store — 2026-12-13

**Skill:** `/distribution-automation` · **Mode:** draft only — nothing submitted for review
**Operator:** Devin via Playwright MCP (persistent profile, user-authenticated session)

## Platform field map — Chrome Web Store devconsole (recorded for reuse)

URL pattern: `chrome.google.com/u/<n>/webstore/devconsole/<publisher-id>/<item-id>/edit`

| Section | Fields | Notes |
|---|---|---|
| Idioma de edição | Language combobox — pt-BR (default), hi, en | Switching locale reloads the form per-locale |
| Detalhes do produto | Descrição (textarea, 16k), Categoria (combobox) | Title/summary are **package-derived, read-only** here |
| Recursos gráficos | Ícone, Screenshots localizados (5), Screenshots **globais** (5), tiles | Global = fallback for locales without localized assets |
| Campos adicionais | URL oficial, URL página inicial, URL apoio técnico | Free-text, 2048 chars |
| Métricas | GA4 activation | Optional |

Actions: **Guardar rascunho** (save draft — safe) · **Enviar para revisão** (submit — NEVER auto-click).

## Changes applied (draft)

| Field | Locale | Change |
|---|---|---|
| Capturas de ecrã localizadas | pt-BR | **5 promo-mosaic images** (pt-BR copy) — see `docs/assets/store-creatives/mosaic-spec.json` |
| Capturas de ecrã globais | all | **5 promo-mosaic images** (EN copy) — same spec, `en` locale; serves EN/hi/any locale without localized assets |
| Descrição | en | Prepended keyword hook: *"Inspect Element not working? F12 blocked? Right-click disabled on this site? DevTools Enabler restores them — per tab, in one click."* (1,578 → 1,712 chars). Rest of description unchanged |
| Descrição | pt-BR | Unchanged — already solid; pt-BR problem phrases showed no autocomplete demand |
| URL da página inicial | all | Discord → `https://github.com/777SevenSeven/DevToolsEnabler` (official product repo) |
| URL do apoio técnico | all | Discord kept — support/community for all audiences |
| URL oficial | all | Unchanged — field only accepts Search Console-verified sites; GitHub repo isn't verified there. Homepage URL carries the official-repo role instead |

## Mosaic narrative (purpose per position)

1. **Problem** — "Inspect Element Not Working?" / "Não Consegue Inspecionar Elemento?"
2. **Solution** — "One Click. One Tab. Done." / "Um Clique. Uma Aba. Pronto."
3. **Demonstration** — real product screenshot in browser frame (authentic demo slot)
4. **Differentiators** — camouflaged icon, blocked detection, ~12 KB
5. **Trust** — local-first, no tracking, open source, 3 browsers

Assets generated from `docs/assets/store-creatives/mosaic-spec.json` via `.playwright-mcp/gen-mosaic.py` (PIL, 1280×800 JPEG). Spec is locale-keyed — new locales = new JSON block, same composition.

## Not done / pending

- [ ] **Enviar para revisão** — requires owner approval + review cycle (~days). Draft is saved; user decides when to submit.
- [ ] pt-BR summary/title — package-derived; would need new package version (v7.5 upload pending anyway)
- [ ] Edge Add-ons — 7 search terms field + listing (separate dashboard, Partner Center)
- [ ] Firefox AMO — tags/description (separate dashboard)
- [ ] v7.5 package upload to Chrome (store shows v7.0, repo is v7.5)

## Update — same day (locale pass)

| Field | Locale | Change |
|---|---|---|
| Descrição | pt-BR | Prepended pt-BR problem-hook ("Não consegue inspecionar elemento? F12 bloqueado? Clique direito desativado...") — mirrors EN hook treatment; body unchanged (1,842 → 1,990 chars) |
| Descrição | hi | Prepended Hindi problem-hook ("क्या Inspect Element काम नहीं कर रहा?...") — body unchanged (1,806 → 1,974 chars) |
| Descrição | en | Already had EN hook from earlier pass — no change |

Draft re-saved ("Item guardado."). **Platform limit discovered:** the devconsole "Idioma" selector only offers `pt-BR (default)`, `hi`, `en` for this item — the other 8 package locales (ar/de/es/fr/ja/ko/ru/zh) have no editable listing fields on CWS. Their name/summary still auto-localize from the package `_locales` once a new version is published; full localized descriptions are only possible on AMO (and partially Edge), pending dashboard logins.

## Issues encountered (for future runs)

- PNG screenshots from lh3 download failed CWS processing ("Não foi possível processar") — **JPEG works reliably**
- File inputs are single-file — upload one image per chooser cycle (click dropzone → `browser_file_upload` → repeat; tag dropzone with a data attribute since refs go stale after each upload)
- Dropzone is `div[role=button]`, not `<button>` — locate via `div.wT1VTd` group containing the section heading
- Language/category options render as `[role=option]` only after opening combobox with ArrowDown
- **`browser_drop` multi-file worked once then silently failed** — file-chooser cycle is the reliable path
- **Delete buttons need real pointer events** — synthetic `.click()` doesn't trigger Angular jsaction; dispatch `pointerover→pointerdown→mousedown→pointerup→mouseup→click` sequence. Each delete opens a confirm dialog (`div.uW2Fw-P5QLlc` → "Remover"); dialogs **stack** if you fire multiple deletes before confirming — confirm one at a time
- URL oficial combobox = Search Console verified sites only, no free text

## Update — Edge Add-ons (Partner Center, same day)

All 11 locales completed via Partner Center listing editor (product `c232e202-b10f-4d9f-95e7-bc890c706579`, draft v8.5). Status: **11/11 "Concluído"**, 0 incomplete.

| Locale | Description | Search terms | Logo |
|---|---|---|---|
| pt-BR, hi, en | already present (pre-existing, no Chrome mentions — verified) | already set earlier | — |
| de, es, fr, ja, ko, zh, ar, ru | localized full description written + problem-hook preamble | 7 terms each (enable right click, allow copy paste, unlock f12 devtools, inspect element, enable text select, right click bypass, devtools enabler) | `src/icons/IconeON-128.png` uploaded per locale |

**Validation fix:** Partner Center rejects descriptions that reference other browsers ("Evite referenciar outros navegadores"). Removed the "works on Chrome/Edge/Firefox" sentences from all affected locales; each re-saved and closed after "Rascunho salvo" confirmation. Watch out: closing the editor without saving silently discards changes (happened once with French — redone).

**Pending:** owner approval to submit the v8.5 draft for Edge review. Firefox AMO still untouched (requires Firefox account login in Playwright session).

## Update — Edge store imagery (same day)

Partner Center listing editor requires **PNG only**: logo 300×300 (min 128), small promo tile 440×280, screenshots 1280×800 or 640×400 (max 6), large promo tile 1400×560. JPEG uploads are rejected by the file input (`accept=".png"`).

Assets generated to `docs/assets/edge-store/`:
- `en/` + `pt-BR/`: 5 screenshots (1280×800 PNG from cws-shots mosaics), small-tile (440×280), large-tile (1400×560) — hero crop of mosaic-1
- `logo-300.png`: IconeON upscaled to 300×300

Applied via Partner Center:
- German editor used as source: uploaded EN small tile + 5 EN screenshots + EN large tile + 300×300 logo
- **"Duplicar/Copie ... para todos os idiomas" buttons propagate each asset to all 11 locales** — real pointer-event sequence required (`pointerover→pointerdown→mousedown→pointerup→mouseup→click`), then Confirmar in the dialog. Synthetic `.click()` does NOT open the dialog.
- Spot-checked Español: 5 screenshots + both tiles + logo present.
- pt-BR then overwritten with pt-BR assets (deleted 5 EN screenshots + both tiles, re-uploaded pt-BR set) — mosaics have localized text.
- Draft saved ("Rascunho salvo"). All imagery is draft-only until `/release-governance` authorizes submission.

Gotchas: screenshot uploads race — wait for "sendo carregada" to clear AND verify `img[alt]` count before next upload or files get silently dropped. Deleting assets needs the pointer-event sequence + Confirmar per item.

## Update — Firefox AMO (same day)

Editor: `addons.mozilla.org/<locale>/developers/addon/devtools-enabler/edit` (user-authenticated). All work is **draft** — AMO saves each section form independently; nothing submitted for review.

| Locale | Summary | Description | Screenshots captions | Homepage | Dev comments |
|---|---|---|---|---|---|
| pt-BR (default) | ✅ | ✅ problem-hook | ✅ 5 | ✅ GitHub | ✅ |
| de | ✅ | ✅ | ✅ 5 (DE) | ✅ | ✅ |
| en-us | ✅ | ⚠️ no `description_en-us` field exists on AMO — falls back | ✅ 5 | ✅ | ✅ |
| es-es | ✅ | ✅ | ✅ 5 | ✅ | ✅ |
| fr | ✅ | ✅ | ✅ 5 | ✅ | ✅ |
| ja | ✅ | ✅ | ✅ 5 | ✅ | ✅ |
| ko | ✅ | ✅ | ✅ 5 | ✅ | ✅ |
| ru | ✅ | ✅ (translated via MyMemory, Cyrillic-safe pipeline) | ✅ 5 | ✅ | ✅ |
| zh-cn | ✅ | ✅ | ✅ 5 | ✅ | ✅ |

**Media (global, not per-locale):** custom icon uploaded (`src/icons/IconeOFF-128.png` → `icon_upload`, preview 32/64/128 + `icon_type=image/png`); 5 screenshots shared across all locales with per-locale captions; tags `privacy` + `security`; homepage → GitHub repo; technical-details `developer_comments` localized.

**AMO mechanics discovered (for reuse):**
- Locale popup `#locale-popup` opens via `#change-locale` click; its links fire a custom jQuery `switch` event — callable headlessly via `window.$('#all_locales a[href="#xx"]').trigger('switch')` (page ships jQuery 4). The handler `g(locale)` clones/creates `[lang=xx]` inputs inside every `.trans` widget client-side; missing fields then submit as `field_xx` and the server creates the translation. A cookie-step error (`h.isFunction`) throws AFTER the DOM work — harmless.
- If `.trans .unsaved` fields exist, the switch shows the unsaved-changes modal instead — click `#l10n-discard-changes` first.
- Each section form POSTs independently (`edit_describe`, `edit_media`, `edit_additional_details`, `edit_technical`); every submit reloads and collapses all sections — re-expand before next edit.
- On form submit, `.trans .cloned` inputs are stripped — fill cloned fields (dispatch `input`) or they won't persist.
- Cyrillic cannot pass through agent tool-call encoding — translate via MyMemory API (`en|ru`, ≤500 chars/request, chunk at sentence boundaries), base64-encode the JSON locally, decode in-page with `TextDecoder`. Same trick covers any non-encodable script.
- `description_en-us` is never rendered — AMO doesn't offer an EN-US description field for this addon (en-us gets name/summary/support/homepage/comments only).

**Pending:** owner review of localized listings; AMO has no "submit for review" step for listing text — it goes live with the next listed version.
