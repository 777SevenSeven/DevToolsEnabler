# Auto-Mode Design — DevTools Enabler — 2026-12-21

**Status:** DESIGN — awaiting approval before implementation
**Branch:** `feat/auto-mode`
**Motivation:** Softonic editorial review (17 locales) lists "manual activation required on each restricted tab" as the #1 con, and "little documented granular configuration" as #2. Auto-mode addresses both: protection activates itself when a page actually blocks browser tools, and the popup exposes real granular controls.

---

## 1. Goal

Replace "user must notice the problem and click the icon" with "the extension notices the problem and activates, while the user stays in control."

- Auto-mode is **ON by default** after install/update.
- Protection still only activates on pages that demonstrably interfere with protected interactions — never globally, never on Chrome/extension pages.
- Every auto-activation is visible (badge/icon/title) and reversible in one click.
- Manual toggle in the popup remains the primary control surface.

## 2. Non-goals

- No always-on *protection*. The observer is passive: it counts, it does not neutralize.
- No new permissions beyond what already exists (`scripting`, `activeTab`, `storage`, `<all_urls>` host permissions). No `notifications` permission — the popup is the notification surface.
- No per-site rules engine. Granular config = auto-mode on/off, per-domain exceptions, extreme mode (existing).
- No claims of lower CPU/RAM without measurement. Store copy must describe *behavior*, not benchmarks.

## 3. Architecture

### 3.1 Observer probe (`observer.js`, MAIN world, `document_start`)

Declared in `manifest.json` `content_scripts` with `"world": "MAIN"`, `"run_at": "document_start"`, `"matches": ["<all_urls>"]`, excluding the same prefixes as `SUPPORTED_CHECK` where possible (`chrome://`, `about:`, extension pages are already unreachable for content scripts).

Behavior:

- Wraps `Event.prototype.preventDefault`, `stopPropagation`, `stopImmediatePropagation` — same three methods as `inject.js`.
- For each call, checks `isProtectedEvent(event)` (identical predicate to `inject.js`: `contextmenu`, `selectstart`, `copy`, `paste`, F12, Ctrl/Cmd+Shift+I/C).
- **Counts only.** Always calls through to the original method with `this` and `arguments` intact, preserving return values. The page behaves exactly as if the extension were not there.
- Buffers counts in memory (no `chrome.storage` writes per event). Flushes once via `window.postMessage` → `isolated.js` bridge → `chrome.runtime.sendMessage` when:
  - threshold reached, or
  - observation window closes (~10s after `DOMContentLoaded` or first user interaction, whichever first).
- Marks `window.__dte_observer = true` so `inject.js` can detect it and avoid double-patching.

**Compatibility constraint:** `"world": "MAIN"` content scripts require Chrome 111+. The manifest already declares `browser_specific_settings.gecko` — Firefox support for MAIN-world content scripts is partial; if unsupported, the observer simply doesn't run there (graceful degradation to manual mode). Verify during implementation.

### 3.2 Detection threshold (initial proposal — tune during spike)

Auto-activate when **all** hold:

- ≥ 3 intercepted calls on protected events within the observation window, **or** ≥ 1 call on `contextmenu`/`keydown`-devtools followed by ≥ 2 more of any protected type.
- Domain is not in `autoBlockedSites`.
- Auto-mode is enabled globally (`autoMode: true` in `storage.local`, default `true`).
- Domain is not already in `enabledSites` (already protected).

Rationale: a single `preventDefault` on `copy` may be benign (e.g., a "copy button" widget). Repeated interception of `contextmenu`/devtools keys is the signature Softonic describes ("scripts that disrupt inspection"). Thresholds are constants in one file so they're tunable without refactor.

### 3.3 Auto-activation (background.js)

On `OBSERVER_REPORT` message:

1. Re-check `autoMode`, `autoBlockedSites`, `enabledSites`, `SUPPORTED_CHECK`.
2. Add hostname to `enabledSites` (same storage shape as manual toggle — auto and manual states are indistinguishable downstream).
3. `setVisualState(tabId, true, extreme=false)` + `chrome.action.setBadgeText({ text: "!" })` or a dedicated auto icon — visual distinction that "this was automatic" matters for trust.
4. Hot-inject `isolated.js` (ISOLATED) + `inject.js` (MAIN) into the **current** tab via `chrome.scripting.executeScript`. No reload — prototype patches cover future events. If injection fails (e.g., page mid-navigation), fall back to marking domain enabled so the next `tabs.onUpdated` injects normally.
5. Persist `autoActivatedAt` per domain (timestamp) for cooldown/audit.
6. Telemetry: `auto_activated` event with count of intercepted events (no hostname — privacy rule: no URLs/hostnames in telemetry, per existing telemetry header comment).

### 3.4 Cooldown and re-check

- `autoBlockedSites[hostname] = { at: timestamp, source: 'user' }` — permanent until user manually re-enables (which clears the block) or clears it in settings.
- Domains auto-activated and *accepted* (user does nothing) stay in `enabledSites` — no repeated prompts, matching today's per-domain persistence.
- No time-based cooldown in v1: the blocklist is the cooldown. Revisit if telemetry shows thrash.

### 3.5 Opt-out semantics (confirmed)

When the user clicks **"Don't auto-activate on this site"** in the popup:

- Remove hostname from `enabledSites` (protection off).
- Add hostname to `autoBlockedSites`.
- Inject `window.__devtools_enabler_active = false; __devtools_enabler_extreme = false` into the tab (same code path as `TOGGLE_SITE` disable) so the already-injected `inject.js` stops intercepting **immediately** — the exception is predictable and respects the user's decision in the moment, not just on next navigation.
- **Yes — deactivate immediately.** (User decision, 2026-12-21.)

### 3.6 Manual override

- Popup toggle works exactly as today (`TOGGLE_SITE`), including the reload confirmation. Manual enable on an `autoBlockedSites` domain clears the block entry — explicit user action always wins.
- A future settings surface (or popup "Details" section) can list blocked domains; v1 only needs the single opt-out action.

## 4. Popup UX

### 4.1 Auto-activation banner

When the active tab's domain was auto-activated (flag `autoJustActivated` in session storage keyed by tabId, or derived from `autoActivatedAt` recency):

```
┌─────────────────────────────────┐
│ ⚡ Protection auto-enabled      │
│ on exemplo.com                  │
│ [ Keep it ]  [ Don't auto-      │
│   activate here ]               │
└─────────────────────────────────┘
```

- "Don't auto-activate here" → §3.5 flow.
- "Keep it" (or doing nothing) → dismiss banner for that tab; domain stays enabled.
- Banner is per-tab-session, not persistent — it's a notification, not a nag.

### 4.2 Expandable "Details" section

Replace always-visible secondary content with a collapsed `<details>`/toggle:

- **Collapsed (default):** toggle ON/OFF, domain name, auto-mode status line ("Auto: ON" / "Auto: OFF"), status icon state.
- **Expanded:** activity log, block stats, extreme mode toggle, auto-mode toggle, "What's new".

This delivers the "one click — solution" perception honestly: the primary surface is one button, and granular configuration is *demonstrably present* (addresses Softonic con #2 better than copy alone).

### 4.3 i18n

All new strings go through `_locales` (`messages.json`) following existing `data-i18n` pattern. New keys needed (EN/PT at minimum, others via existing i18n plan):

- `autoModeLabel`, `autoModeHint`, `autoBannerTitle`, `autoBannerKeep`, `autoBannerBlock`, `autoModeStatusOn/Off`, `detailsToggle`.

## 5. Permissions & store-listing impact

| Item | Change |
|---|---|
| `debugger` | Already removed in v8.8.0 — resolves part of the "powerful permissions" con before this feature ships |
| `scripting`, `activeTab`, `storage`, `<all_urls>` | Unchanged; all load-bearing (observer needs MAIN-world injection on all URLs at document_start) |
| Store copy | Must be updated: "runs only when you activate it" is no longer literally true. Honest phrasing: passive detection + protection only on interfering pages + full user control. Update `store-copy-deck` before release |

## 6. Risks

| Risk | Mitigation |
|---|---|
| Prototype wrapping on every page could be detected by anti-tamper scripts or subtly break a site | Observer passthrough must be byte-exact (original `this`, args, return). Spike-test on top-100 sites before launch. Consider wrapping only during observation window, then `delete`/restore originals if no activation |
| False positives auto-enable protection where user didn't want it | Threshold + instant opt-out + badge visibility. Telemetry on `auto_activated` vs manual `extension_activated` ratio will reveal false-positive rate |
| MAIN-world content script compat (Chrome <111, Firefox) | Graceful degradation; document minimum versions |
| Perf: wrapper overhead on every event | Only 3 methods wrapped; check is a cheap type/key test; no allocation per call beyond the count increment |
| Store review scrutiny of always-injected script | Justification is concrete (detection requires document_start). Privacy policy already covers no-data-collection |

## 7. Test plan (when implemented)

- Unit-ish: threshold logic, `autoBlockedSites` transitions, message validation for `OBSERVER_REPORT` (extend `isValidMessage` allowlist).
- Manual: known protective sites (e.g., pages blocking F12/right-click) → verify auto-activation without reload, then opt-out → verify immediate deactivation (right-click works again without reload).
- Regression: normal sites → observer counts ~0, no activation, no perceptible overhead.
- Edge: SPA navigation (same tab, new "page" without reload), iframe-heavy pages, `view-source:`, Chrome Web Store itself.

## 8. Open questions

- Observation window: fixed 10s vs. extend while user interacts? (Leaning: fixed window + optional extension on first `pointerdown`/`keydown` — keeps wrapper lifetime bounded.)
- Should auto-mode apply extreme-mode candidates? **No** — extreme stays strictly manual (it "breaks" site behavior by design).
- Badge design for auto-activated state (needs new icon asset).
