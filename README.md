# DevTools Enabler

[![Chrome Web Store](https://img.shields.io/badge/Chrome_Web_Store-Install-4285F4?style=flat-square&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/devtools-enabler/pbnlbadpeblgajhidiopfbfpmkegamfh)
[![Edge Add-ons](https://img.shields.io/badge/Edge_Add--ons-Install-0c83f8?style=flat-square&logo=microsoftedge&logoColor=white)](https://microsoftedge.microsoft.com/addons/detail/devtools-enabler/jjfdmnfhlchaonocgedoalbppkankcca)
[![Firefox Add-ons](https://img.shields.io/badge/Firefox_Add--ons-Install-ff7139?style=flat-square&logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/en-US/firefox/addon/devtools-enabler/)

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-8A2BE2?style=flat-square)]()
[![JavaScript](https://img.shields.io/badge/JavaScript-ES2020+-F7DF1E?style=flat-square&logo=javascript&logoColor=black)]()
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

> **Take back control of your browser.**
> Restore DevTools (F12), right-click menus and browsing controls on websites that block them — with a simple per-tab toggle, zero background overhead, and no data collection.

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
| Firefox Add-ons | Published |
| Chrome uninstall rate | ~4.3% (62 / 1,433) |
| Extension active (ON) when installed | ~75% of the time |

## The problem

Many websites disable browser features to control your session: anti-debugger traps freeze DevTools, `contextmenu` handlers kill the right-click menu, resize listeners detect when DevTools opens, and scripts hijack navigation and form submissions.

This hurts real workflows: developers inspecting production pages, students copying content from locked-down platforms, designers auditing DOM structure, anyone who just wants F12 to work.

If F12 does nothing, right-click is disabled, or Inspect Element is blocked on a page, this extension restores them — per tab, with one click.

## What it does

DevTools Enabler is a **Manifest V3** extension that restores control **per tab** — click the icon on a restrictive site, and DevTools, the context menu and shortcuts work again. Click again and the site regains its original behavior.

- **Per-tab toggle** — protection applies only where you enable it
- **Anti-debugger neutralization** — auto-resumes execution trapped by injected `debugger` loops
- **Interface restoration** — context menu, F12 / Ctrl+U, blocked navigation/popups/forms
- **Dynamic-code sanitization** — strips `debugger` traps and redirect attempts from `eval`/`Function` payloads
- **Stealth states** — camouflaged OFF icon vs. highlighted ON icon
- **Ultralight** — ~12 KB packaged; nothing runs until you click
- **Local-first** — no accounts, no telemetry, no data collection
- **Localized** — English, Português (Brasil), हिन्दी

## How it works

```mermaid
flowchart LR
    A[User clicks extension icon] --> B{Tab state?}
    B -->|OFF → ON| C[Attach chrome.debugger API]
    C --> D[Inject protection script into MAIN world]
    D --> E[Tab reloads once]
    E --> F[Protections active]
    B -->|ON → OFF| G[Detach debugger]
    G --> H[Tab reloads to clean state]
    H --> I[Site behaves normally]
```

The injected script uses `Proxy`-based camouflage (`toString` spoofing) so pages can't easily detect its overrides, blocks listener removal for `contextmenu`/`keydown`/`resize`, and intercepts `Debugger.paused` events to neutralize anti-devtools loops. It covers the same class of techniques used by popular anti-debugging libraries such as `disable-devtool`, applied per tab instead of globally. Full implementation: [`background.js`](background.js) · [`inject.js`](inject.js) · [`manifest.json`](manifest.json).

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
| Firefox Add-ons | Published | Analytics not publicly itemized |

### Active usage

| Indicator | Result |
|---|---|
| Chrome weekly active users | ~79 |
| Edge weekly active users | ~45–48 |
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

**Load unpacked (development):** clone this repo → `chrome://extensions` → Developer mode → **Load unpacked** → select the folder (or `DevtoolsEnabler.zip`).

## Usage

1. Open a site that blocks DevTools or the context menu
2. Click the **DevTools Enabler** icon — it switches to its ON state
3. The tab reloads once; DevTools (F12), right-click and shortcuts now work
4. Click again to disable — the tab reloads and the site behaves normally

> Cancelling Chrome's "started debugging" infobar is treated as OFF and triggers a reload to keep state consistent.

## Privacy, permissions & limitations

**Privacy:** declares **no data collection** on all store listings — no analytics, telemetry, accounts or external requests. Everything runs locally.

**Permissions** (minimal set): `scripting`, `debugger`, `activeTab` — required for per-tab injection and DevTools access.

**Limitations:**
- Protection is **per-tab and manual** — no auto-activation
- Toggling **reloads the tab** once (required for clean injection/removal)
- Browser-level detection channels may still exist on heavily protected sites
- Store version may lag this repo — check `manifest.json` for latest

## Roadmap & community

| Area | Status |
|---|---|
| Multi-browser distribution | Released |
| Localization (EN, pt-BR, हिन्दी) | Released |
| Per-tab activation | Released |
| Compatibility improvements | Ongoing |
| Community feedback → roadmap | Ongoing (Discord votes) |

Feature requests and bug reports: [Discord community](https://discord.gg/3qssJvYwk).

## Project resources

| Resource | Link |
|---|---|
| Source code | This repository |
| Chrome Web Store | [Listing](https://chromewebstore.google.com/detail/devtools-enabler/pbnlbadpeblgajhidiopfbfpmkegamfh) |
| Edge Add-ons | [Listing](https://microsoftedge.microsoft.com/addons/detail/devtools-enabler/jjfdmnfhlchaonocgedoalbppkankcca) |
| Firefox Add-ons | [Listing](https://addons.mozilla.org/en-US/firefox/addon/devtools-enabler/) |
| Community | [Discord](https://discord.gg/3qssJvYwk) |
| License | [MIT](LICENSE) |

## Metrics & sources

Usage figures come from **Chrome Web Store Analytics** and **Microsoft Edge Add-ons analytics** exports (daily/weekly series through Dec/2026). Store listings may show slightly different counts due to counting methods and update timing. Page-view origins are from the Chrome store analytics "page views by origin" report.

## License

[MIT](LICENSE) © 2026 André Queiroz (777SevenSeven)
