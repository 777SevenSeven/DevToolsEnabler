# DevTools Enabler

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285F4?style=flat-square&logo=googlechrome&logoColor=white)]()
[![Version](https://img.shields.io/badge/version-7.5-green?style=flat-square)]()
[![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)](LICENSE)

> A lightweight Manifest V3 browser extension that restores DevTools (F12), context menus and browsing controls on websites that block them — per-tab, local-first, with zero background overhead.

DevTools Enabler lets you take back control of your browser on restrictive sites: developers inspecting production pages, students copying content from locked-down platforms, and anyone who wants the right-click menu and keyboard shortcuts back.

## How it works

The extension is **off by default** and acts only on the tab where you click its icon:

1. **Click the icon** → the extension attaches Chrome's `debugger` API to that tab, injects a protection script into the page's main world, and reloads the tab once so protections apply from the first millisecond.
2. **The injected script** neutralizes common anti-devtools techniques: forced `debugger` loops, `contextmenu`/`keydown` listener removal, `resize`-based DevTools detection, blocked navigation/popups, and programmatic `<a>`/`<form>` submissions — while camouflaging its own overrides so pages can't easily detect them.
3. **Click again (OFF)** → the debugger detaches, the tab reloads, and the site regains its original blocking behavior. No scripts keep running in the background.

## Features

- **Per-tab toggle** — protection applies only to the active tab you choose
- **Anti-debugger neutralization** — automatically resumes execution when a page pauses on injected `debugger` traps
- **Interface blocking** — restores context menu, F12 / Ctrl+U shortcuts and prevents sites from hijacking navigation, popups and form submissions
- **Dynamic-code sanitization** — strips `debugger` statements and redirect attempts from `eval`/`Function` payloads
- **Stealth icons** — camouflaged OFF icon vs. highlighted ON icon, per tab
- **Local-first** — no accounts, no telemetry, no data collection (declared on all store listings)
- **Localized** — English, Português (Brasil), हिन्दी
- **Ultralight** — ~12 KB packaged; nothing runs until you click

## Screenshots

From the official Chrome Web Store listing:

![DevTools Enabler store screenshot 1](docs/assets/screenshots/screenshot-1.png)
![DevTools Enabler store screenshot 2](docs/assets/screenshots/screenshot-2.png)
![DevTools Enabler store screenshot 3](docs/assets/screenshots/screenshot-3.png)

## Installation

| Platform | Store | Status |
|---|---|---|
| Chrome / Chromium | [Chrome Web Store](https://chromewebstore.google.com/detail/devtools-enabler/pbnlbadpeblgajhidiopfbfpmkegamfh) | Published |
| Microsoft Edge | [Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/devtools-enabler/jjfdmnfhlchaonocgedoalbppkankcca) | Published |
| Firefox | [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/devtools-enabler/) | Published |

### Load unpacked (development)

1. Download or clone this repository
2. Open `chrome://extensions` (or `about:debugging` → This Firefox)
3. Enable **Developer mode**
4. Click **Load unpacked** and select this folder (or `DevtoolsEnabler.zip`)

## Usage

1. Navigate to a site that blocks DevTools or the context menu
2. Click the **DevTools Enabler** icon in the toolbar — the icon switches to its ON state
3. The tab reloads once; DevTools (F12), right-click and shortcuts now work
4. Click the icon again to turn protection **OFF** — the tab reloads and the site behaves normally

> If you cancel Chrome's "started debugging" infobar, the extension treats it as OFF and reloads the tab to keep state consistent.

## Adoption (Dec/2026)

Real usage metrics from official store analytics — [source](#metrics--sources).

| Store | Weekly active users | Notes |
|---|---|---|
| Chrome Web Store | ~79 | ~1,433 cumulative installs, ~1,371 net (62 uninstalls) |
| Microsoft Edge Add-ons | ~45–48 | Growing steadily through late 2026 |
| Firefox Add-ons | Published | Analytics not publicly itemized |

Engagement signal: on Chrome, the extension is active (ON) roughly 75% of the time it's installed — users keep it enabled, not just installed.

## Privacy

The extension declares **no data collection** on all store listings: no analytics, no telemetry, no accounts, no external requests. Everything runs locally in your browser. See each store listing's privacy section for the developer's declaration.

## Limitations

- Protection is **per-tab and manual** — it does not auto-activate on every site
- Toggling ON or OFF **reloads the tab** once (required to inject or clean up cleanly)
- Some heavily protected sites may still detect DevTools through browser-level channels the extension cannot intercept
- The published store version may lag this repository — check `manifest.json` for the latest version

## Community & support

Bug reports, feature requests and roadmap voting happen in the project's [Discord community](https://discord.gg/3qssJvYwk).

## Metrics & sources

Usage figures above come from **Chrome Web Store Analytics** and **Microsoft Edge Add-ons analytics** exports (daily/weekly series through Dec/2026), plus public store listings. Store listings may show slightly different user counts due to different counting methods and update timing.

## License

[MIT](LICENSE) © 2026 André Queiroz (777SevenSeven)
