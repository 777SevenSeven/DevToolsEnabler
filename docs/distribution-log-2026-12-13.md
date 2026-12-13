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
| Capturas de ecrã globais | all | **5 new generated screenshots uploaded** (1280×800 JPEG) — problem→solution headlines using mined keywords: "Inspect Element Not Working?", "F12 Does Nothing on This Site?", "Right-Click Is Disabled?", "How It Works", "Private by Design". Replaces empty state; serves EN + any locale without localized assets |
| Descrição | en | Prepended keyword hook: *"Inspect Element not working? F12 blocked? Right-click disabled on this site? DevTools Enabler restores them — per tab, in one click."* (1,578 → 1,712 chars). Rest of description unchanged |
| Descrição | pt-BR | Unchanged — already solid; pt-BR problem phrases showed no autocomplete demand |
| Homepage / support URLs | all | Unchanged — Discord kept intentionally (community/support for all audiences) |

## Not done / pending

- [ ] **Enviar para revisão** — requires owner approval + review cycle (~days). Draft is saved; user decides when to submit.
- [ ] pt-BR summary/title — package-derived; would need new package version (v7.5 upload pending anyway)
- [ ] Edge Add-ons — 7 search terms field + listing (separate dashboard, Partner Center)
- [ ] Firefox AMO — tags/description (separate dashboard)
- [ ] v7.5 package upload to Chrome (store shows v7.0, repo is v7.5)

## Issues encountered (for future runs)

- PNG screenshots from lh3 download failed CWS processing ("Não foi possível processar") — **JPEG works reliably**
- File inputs are single-file — upload one image per chooser cycle
- Dropzone is `div[role=button]`, not `<button>` — locate via `div.wT1VTd` group containing the section heading
- Language/category options render as `[role=option]` only after opening combobox with ArrowDown
