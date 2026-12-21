# DevTools Enabler

[![Chrome Web Store](https://img.shields.io/badge/Chrome_Web_Store-Install-4285F4?style=flat-square&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/devtools-enabler/pbnlbadpeblgajhidiopfbfpmkegamfh)
[![Edge Add-ons](https://img.shields.io/badge/Edge_Add--ons-Install-0c83f8?style=flat-square&logo=microsoftedge&logoColor=white)](https://microsoftedge.microsoft.com/addons/detail/devtools-enabler/jjfdmnfhlchaonocgedoalbppkankcca)
[![Firefox Add-ons](https://img.shields.io/badge/Firefox_Add--ons-Install-ff7139?style=flat-square&logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/en-US/firefox/addon/devtools-enabler/)

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-8A2BE2?style=flat-square)]()
[![JavaScript](https://img.shields.io/badge/JavaScript-ES2020+-F7DF1E?style=flat-square&logo=javascript&logoColor=black)]()
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

> **Take back control of your browser.**
> Restore DevTools (F12), right-click menus and browsing controls on websites that block them — with a simple per-tab toggle, zero background overhead, and anonymous opt-in usage stats (off by default, event names and counts only — never URLs or content).

**Navigate by goal:**

| I want to… | Go to… |
|---|---|
| Get the extension | [Installation](#installation) |
| See it in action | [Product demo](#product-demo) |
| Understand the engineering | [How it works](#how-it-works) |
| Check real usage numbers | [Product analytics](#product-analytics) |
| Join the community | [Roadmap & community](#roadmap--community) |

---

## Product snapshot

Real usage data from official store analytics — [sources & methodology](#metrics--sources). *Dec/2026.*

| Metric | Value |
|---|---|
| Chrome Web Store | ~1,433 cumulative installs · ~79 weekly active users |
| Microsoft Edge Add-ons | ~45–48 weekly active users |
| Firefox Add-ons | 18 downloads (365d) · ~1 daily active user avg (365d) · ~3 DAU recent avg |
| Chrome uninstall rate | ~4.3% (62 / 1,433) |
| Extension active (ON) when installed | ~75% of the time |

## The problem

Many websites disable browser features to control your session: anti-debugger traps freeze DevTools, `contextmenu` handlers kill the right-click menu, resize listeners detect when DevTools opens, and scripts hijack navigation and form submissions.

This hurts real workflows: developers inspecting production pages, students copying content from locked-down platforms, designers auditing DOM structure, anyone who just wants F12 to work.

If F12 does nothing, right-click is disabled, or Inspect Element is blocked on a page, this extension restores them — per tab, with one click.

## What it does

DevTools Enabler is a **Manifest V3** extension that restores control **per tab** — click the icon on a restrictive site, and DevTools, the context menu and shortcuts work again. Click again and the site regains its original behavior.

- **Per-site toggle** — protection applies only where you enable it, persisted per domain
- **DevTools-blocker neutralization** — restores `preventDefault`/`stopPropagation`/`stopImmediatePropagation` so pages can't suppress F12, Ctrl+Shift+I/C or context-menu handlers
- **Interface restoration** — context menu, F12 / Ctrl+U, blocked copy/paste/selection
- **Extreme mode (per-site)** — additionally suppresses the site's own event handlers (e.g. custom menus) via capture-phase interception
- **Activity log + block stats** — see which protection fired, per-site counters with reset
- **Reload confirmation** — enabling protection asks before reloading the tab
- **Ultralight** — ~30 KB packaged; nothing runs until you enable a site
- **Local-first** — no accounts; anonymous usage stats are **opt-in** (see [Privacy](#privacy-permissions--limitations))
- **Localized** — 11 languages: English, Português (Brasil), Español, Français, Deutsch, 日本語, 한국어, Русский, 中文（简体）, हिन्दी, العربية (RTL)

## How it works

```mermaid
flowchart LR
    A[User enables site in popup] --> B[Confirm reload dialog]
    B --> C[Tab reloads once]
    C --> D[Service worker injects isolated.js + inject.js]
    D --> E[Event.prototype preventDefault/stop* wrapped]
    E --> F[Site calls to block F12/right-click/copy are neutralized + logged]
    F --> G[Stats + activity log updated per site]
    H[User disables site] --> I[Flags cleared in MAIN world — no reload needed]
```

The injected script wraps `Event.prototype.preventDefault`, `stopPropagation` and `stopImmediatePropagation`: when a page tries to suppress a protected event (context menu, F12 / Ctrl+Shift+I/C, copy, paste, selection), the call is neutralized so native behavior proceeds, and the attempt is logged to the popup. **Extreme mode** adds a capture-phase `stopImmediatePropagation` that also blocks the site's own handlers. All state lives in `chrome.storage.local` per hostname; session logs use `chrome.storage.session`. Full implementation: [`background.js`](background.js) · [`inject.js`](inject.js) · [`isolated.js`](isolated.js) · [`manifest.json`](manifest.json).

## Product demo

Official Chrome Web Store screenshots:

![DevTools Enabler — store screenshot 1](docs/assets/screenshots/screenshot-1.png)
![DevTools Enabler — store screenshot 2](docs/assets/screenshots/screenshot-2.png)
![DevTools Enabler — store screenshot 3](docs/assets/screenshots/screenshot-3.png)
![DevTools Enabler — store screenshot 4](docs/assets/screenshots/screenshot-4.png)
![DevTools Enabler — store screenshot 5](docs/assets/screenshots/screenshot-5.png)

## Product analytics

How the product actually performs — not just that it exists.

### Distribution

| Platform | Status | Signal |
|---|---|---|
| Chrome Web Store | Published (v7.0) | ~1,433 installs · ~79 WAU |
| Microsoft Edge Add-ons | Published | ~45–48 WAU, growing through late 2026 |
| Firefox Add-ons | Published | AMO daily stats: 18 downloads / 365d · ~1 DAU avg (365d); audience skews pt-BR (40%) & en-GB (37%), Windows (80%) / Linux (20%) |

### Active usage

| Indicator | Result |
|---|---|
| Chrome weekly active users | ~79 |
| Edge weekly active users | ~45–48 |
| Firefox daily active users (AMO) | ~1 avg (365d) · ~3 recent avg |
| ON-state engagement (Chrome) | ~75% of installed base |
| Uninstall rate (Chrome, cumulative) | ~4.3% |

### Acquisition

Store analytics reveal where discovery actually comes from — including **AI search**: `chatgpt.com` accounted for **38 store-page views** between Oct–Dec 2026, alongside Chrome's own surfaces (`app-launcher`, `ext_app_menu`, `item-share-cb`). An emerging channel worth tracking as AI-assisted discovery grows.

### Retention & evolution

Weekly active users grew steadily through 2026 on Chrome (~73 → ~79 WAU over the final observed week of Dec/2026) and more steeply on Edge (~18 → ~48 WAU, Aug–Dec 2026). The codebase shows continuous hardening across v7.x — stealth iconography, proxy-based injection, dynamic-code sanitization and reload-state consistency — driven by real-world anti-devtools countermeasures.

> ⚠️ These figures are **activity and adoption indicators**, not retention cohorts or satisfaction scores. Uninstall rate is cumulative, not period-based. See [metrics & sources](#metrics--sources) for methodology and limitations.

## Installation

| Platform | Store |
|---|---|
| Chrome / Chromium | [Chrome Web Store](https://chromewebstore.google.com/detail/devtools-enabler/pbnlbadpeblgajhidiopfbfpmkegamfh) |
| Microsoft Edge | [Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/devtools-enabler/jjfdmnfhlchaonocgedoalbppkankcca) |
| Firefox | [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/devtools-enabler/) |

**Load unpacked (development):** clone this repo → `chrome://extensions` → Developer mode → **Load unpacked** → select the folder.

## Usage

1. Open a site that blocks DevTools or the context menu
2. Click the **DevTools Enabler** icon — it switches to its ON state
3. The tab reloads once; DevTools (F12), right-click and shortcuts now work
4. Click again to disable — the tab reloads and the site behaves normally

> Cancelling Chrome's "started debugging" infobar is treated as OFF and triggers a reload to keep state consistent.

## Configuration

All settings live in the popup — no options page needed:

| Control | Scope | Behavior |
|---|---|---|
| **ON/OFF switch** | current site | Manual per-domain protection; enabling reloads the tab once |
| **Extreme mode** | current site (when ON) | Also neutralizes the site's own handlers (custom menus etc.) |
| **Auto-protect toggle** | global | ON by default — the passive observer detects pages that block F12/right-click/copy and activates protection automatically, no click needed |
| **Managed sites** | per domain | Lists every protected domain (badge: *protected*) and every detected site kept OFF (badge: *detected*, with count + last seen). **Enable** activates a domain from its next visit; **Remove** disables it and opts it out of auto-activation |
| **Stats row** | current site | Local counters of blocked interactions + Reset — never leaves the device |
| **What's new** | — | Opens the lifecycle page (release notes, rating, community links) |

Opting a site OUT is always respected: a manual OFF marks the domain as auto-blocked, so the observer can detect it but never re-activates protection there — the domain then appears under *detected* in Managed sites.

## Privacy, permissions & limitations

**Privacy:** no accounts, no page content, no URLs or hostnames ever leave the device. Telemetry is limited to **anonymous aggregate counters** — install/update events, total protections delivered, previous-version rating distribution, and app version/browser/locale — sent to Google Analytics 4 via Measurement Protocol. There is **no user ID, no persistent identifier, no consent prompt and no usage tracking**; each batch uses a random client ID generated on the fly, so events cannot be linked to anyone. Details: [`docs/product-analytics.md`](docs/product-analytics.md) and the public [privacy policy](docs/privacy/index.html).

**Permissions** (minimal set): `scripting`, `activeTab`, `storage` + `host_permissions: <all_urls>` — required for per-site script injection and persisted preferences.

**Limitations:**
- Protection is **per-domain** — auto-mode activates it on detected restrictive sites; manual toggle remains available per tab
- Toggling **reloads the tab** once (required for clean injection/removal)
- Browser-level detection channels may still exist on heavily protected sites
- Store version may lag this repo — check `manifest.json` for latest

## Roadmap & community

| Area | Status |
|---|---|
| Multi-browser distribution | Released |
| Localization (11 locales, incl. RTL) | Released |
| Per-tab activation | Released |
| Compatibility improvements | Ongoing |
| Community feedback → roadmap | Ongoing (Discord votes) |

Feature requests and bug reports: [Discord community](https://discord.gg/QMmeCV3kwj).

## Project resources

| Resource | Link |
|---|---|
| Source code | This repository |
| Chrome Web Store | [Listing](https://chromewebstore.google.com/detail/devtools-enabler/pbnlbadpeblgajhidiopfbfpmkegamfh) |
| Edge Add-ons | [Listing](https://microsoftedge.microsoft.com/addons/detail/devtools-enabler/jjfdmnfhlchaonocgedoalbppkankcca) |
| Firefox Add-ons | [Listing](https://addons.mozilla.org/en-US/firefox/addon/devtools-enabler/) |
| Community | [Discord](https://discord.gg/QMmeCV3kwj) |
| License | [MIT](LICENSE) |

## Metrics & sources

Usage figures come from **Chrome Web Store Analytics** and **Microsoft Edge Add-ons analytics** exports (daily/weekly series through Dec/2026), plus **Firefox Add-ons (AMO) developer statistics** — daily downloads and daily-active-user series for the last 365 days (through Dec/12/2026). Store listings may show slightly different counts due to counting methods and update timing. Page-view origins are from the Chrome store analytics "page views by origin" report.

## License

[MIT](LICENSE) © 2026 André Queiroz (777SevenSeven)
