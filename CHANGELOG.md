# Changelog

## [8.6] - 2026-12-13

### Added
- Reload confirmation dialog before enabling protection on a site (no more surprise page reloads)
- Extreme mode (per-site): suppresses the site's own event handlers (e.g. TikTok-style custom menus) via capture-phase interception; red toolbar icon while active
- Block statistics per site: total attempts blocked + breakdown by event type (right-click, F12, copy, paste, selection), with reset
- Detailed activity log: each entry shows which protection was triggered (e.g. `preventDefault (Ctrl+Shift+I)`)
- `aria-live` region, `role="switch"`/`aria-checked` on toggle, `:focus-visible` styles, dynamic `lang`/`dir` per UI locale, logical CSS properties
- Top-level `icons` and `browser_specific_settings.gecko` (Firefox/AMO readiness)

### Changed
- Activity log messages now carry a `detail` field (intercepted method + key combo)
- Message handler validates action allowlist and payload types
- Removed unused `contextMenus` and redundant `tabs` permissions

### Fixed
- `postMessage` bridge now validates payload shape before forwarding to background

## [8.5] - (previous)

- Contextual per-site persistence, popup UI, 11-locale i18n (see git history / v8-compatibility-layer merge)
