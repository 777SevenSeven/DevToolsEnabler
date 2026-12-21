# Store Copy Deck — DevToolsEnabler — 2026-12-13

> ⚠️ **PRIVACY SECTIONS UPDATED 2026-12-21** — descriptions now declare anonymous aggregate counters (not "no data collection") and document auto-mode + managed sites. For data-safety form answers use `store-disclosure-update-2026-12-21.md`.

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
Inspect element not working? Auto-detects sites that block F12, right-click & DevTools — restores them per site. Private, open source.
```
*(126 chars)*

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

A lightweight observer passively detects pages that block developer tools. **Auto-protect** (on by default) activates protection automatically — no click needed. Prefer manual control? Toggle it off in the popup.

Per-site control lives in **Managed sites**: enable or remove protection per domain, plus an Extreme mode for stubborn sites. The popup also shows how many sites were detected blocking DevTools while protection stayed off.

Manifest V3 · ~12 KB · permissions: scripting, activeTab, storage + host access — the minimum needed to detect restrictive pages and inject per-site protection.

## Privacy

Local-first. No accounts, no browsing data, no URLs or identifiers collected. Only anonymous aggregate counters (installs, protections delivered, rating) are sent — no consent needed, nothing linkable to you. Full policy: https://777sevenseven.github.io/DevToolsEnabler/privacy/

[Source code on GitHub](https://github.com/777SevenSeven/DevToolsEnabler)
```

### pt-BR listing

**Name** (≤75):
```
DevTools Enabler: Ative F12 e Inspecionar Elemento
```

**Summary** (≤132):
```
Não consegue inspecionar elemento? Detecta sites que bloqueiam F12, clique direito e DevTools — restaura por site. Privado, open source.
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

Um observer leve detecta passivamente páginas que bloqueiam ferramentas de desenvolvedor. O **Auto-protect** (ligado por padrão) ativa a proteção automaticamente — sem clique. Prefere controle manual? Desative no popup.

O controle por site fica em **Sites gerenciados**: ative ou remova a proteção por domínio, além do modo Extreme para sites difíceis. O popup também mostra quantos sites foram detectados bloqueando DevTools com a proteção desligada.

Manifest V3 · ~12 KB · permissões: scripting, activeTab, storage + acesso a hosts — o mínimo para detectar páginas restritivas e injetar proteção por site.

## Privacidade

Local-first. Sem contas, sem dados de navegação, sem URLs ou identificadores coletados. Apenas contadores anônimos agregados (instalações, proteções entregues, avaliações) são enviados — sem consentimento necessário, nada vinculado a você. Política completa: https://777sevenseven.github.io/DevToolsEnabler/privacy/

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
- [ ] Permissions justified in description (`<all_urls>` host access explained: passive detection + per-site injection)
- [ ] No misleading claims — "auto-protect", "per site", "anonymous counters" are accurate
- [ ] Version parity: stores show v8.8.0 max — **publish v8.9.0 package first**
- [ ] Screenshots current and captioned
- [ ] pt-BR reviewed by native speaker (owner) before publish
- [ ] GitHub link live and matching store version

## Handoff

→ `/distribution-automation` for dashboard entry (draft mode → validation → approval → publish), or manual entry by owner.
