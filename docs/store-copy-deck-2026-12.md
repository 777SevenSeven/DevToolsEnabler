# Store Copy Deck — DevToolsEnabler — 2026-12-13

> ⚠️ **SUPERSEDED (privacy sections)** — the "no data collection / no telemetry" claims below are stale as of 2026-12-21 (anonymous aggregate counters now ship). Use `store-disclosure-update-2026-12-21.md` for all privacy/disclosure copy. Everything else in this deck still applies.

**Skill:** `/store-optimization` · **Inputs:** `multilingual-seo-ptBR-2026-12.md` + `discoverability-review.md` (EN golden phrases)
**Status:** DRAFT — awaiting owner approval before `/distribution-automation` entry. Verify character limits in each dashboard before publishing (limits noted are conservative approximations).

## Chrome Web Store

### EN listing (default locale)

**Name** (≤75):
```
DevTools Enabler: Unblock F12 & Inspect Element
```

**Summary** (≤132):
```
Inspect element not working? Restore F12, right-click and DevTools on sites that block them — per tab, private, no data collection.
```
*(124 chars)*

**Description** (structure: problem → solution → features → permissions → privacy):
```markdown
## When F12 does nothing — or right-click is disabled

Many websites block browser developer tools to control your session: anti-debugger traps freeze DevTools, contextmenu handlers kill the right-click menu, resize listeners detect when DevTools opens, and scripts hijack navigation and form submissions.

DevTools Enabler restores them — per tab, with one click.

## What it restores

- **F12 / Ctrl+U** keyboard shortcuts
- **Right-click context menu** and Inspect Element
- **Blocked navigation, popups and forms**
- Neutralizes anti-debugging techniques used by libraries like disable-devtool

## How it works

Click the extension icon on any tab → protections activate (the tab reloads once). Click again → the site behaves normally. Nothing runs in the background until you enable it.

Manifest V3 · ~12 KB · permissions: scripting, activeTab, storage — the minimum needed for per-tab injection.

## Privacy

Local-first. No browsing data collected, no accounts, no telemetry. Works on Chrome, Edge and Firefox.

[Source code on GitHub](https://github.com/777SevenSeven/DevToolsEnabler)
```

### pt-BR listing

**Name** (≤75):
```
DevTools Enabler: Ative F12 e Inspecionar Elemento
```

**Summary** (≤132):
```
Não consegue inspecionar elemento? Restaure F12, clique direito e DevTools em sites que bloqueiam — por aba, privado, sem coleta de dados.
```
*(~127 chars)*

**Description:**
```markdown
## Quando o F12 não funciona — ou o clique direito está desativado

Muitos sites bloqueiam as ferramentas de desenvolvedor para controlar sua sessão: armadilhas anti-debugger congelam o DevTools, handlers de contextmenu matam o menu do botão direito, listeners de resize detectam quando o DevTools abre, e scripts sequestram navegação e formulários.

O DevTools Enabler restaura tudo — por aba, com um clique.

## O que ele restaura

- **F12 / Ctrl+U** — atalhos de teclado
- **Menu de contexto** (clique direito) e Inspecionar Elemento
- **Navegação, pop-ups e formulários bloqueados**
- Neutraliza técnicas anti-debugging como as da lib disable-devtool

## Como funciona

Clique no ícone da extensão em qualquer aba → as proteções ativam (a aba recarrega uma vez). Clique de novo → o site volta ao normal. Nada roda em segundo plano até você ativar.

Manifest V3 · ~12 KB · permissões: scripting, activeTab, storage — o mínimo para injeção por aba.

## Privacidade

Local-first. Nenhum dado de navegação coletado, sem contas, sem telemetria. Funciona no Chrome, Edge e Firefox.

[Código-fonte no GitHub](https://github.com/777SevenSeven/DevToolsEnabler)
```

## Microsoft Edge Add-ons

Same EN/pt-BR descriptions as Chrome (adapt formatting to Edge editor).

**Search terms field (7 slots — currently empty, highest-leverage fix):**
```
devtools, f12, developer tools, inspect element, right click, anti-debugger, browser extension
```
pt-BR additions if a second locale field allows: `inspecionar elemento`, `ferramentas de desenvolvedor`, `clique direito`.

## Firefox Add-ons (AMO)

Same descriptions. **Tags:** `devtools`, `f12`, `inspect element`, `developer tools`, `right click`, `anti-debugging`, `manifest v3`, `privacy`, `browser extension` (respect AMO tag limits).

## Compliance checklist

- [ ] No keyword stuffing — each term appears where it truthfully describes function
- [ ] Permissions justified in description (`debugger` explained)
- [ ] No misleading claims — "per tab", "no data collection" are accurate
- [ ] Version parity: store still shows old version, repo is v8.6 — **publish current package first**
- [ ] Screenshots current and captioned
- [ ] pt-BR reviewed by native speaker (owner) before publish
- [ ] GitHub link live and matching store version

## Handoff

→ `/distribution-automation` for dashboard entry (draft mode → validation → approval → publish), or manual entry by owner.
