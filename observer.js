// =========================================================================
// OBSERVER.JS - Auto-Mode detection probe (MAIN world, document_start)
// =========================================================================
// Passive detector: wraps the same Event.prototype methods as inject.js but
// NEVER neutralizes — it only counts how often the page tries to block
// protected interactions, then reports once to the background.
// Passthrough must be byte-exact: original `this`, args and return value.

(function () {
  if (window.__dte_observer_installed) return;
  window.__dte_observer_installed = true;

  window.__dte_observer_counts = { contextmenu: 0, selectstart: 0, copy: 0, paste: 0, keydown: 0 };
  window.__dte_observer_reported = false;

  const REPORT_THRESHOLD = 3;

  const isProtectedEvent = (event) => {
    const type = event.type;

    if (['contextmenu', 'selectstart', 'copy', 'paste'].includes(type)) {
      return true;
    }

    if (type === 'keydown') {
      const e = event;
      if (e.key === 'F12' || e.keyCode === 123) return true;

      const isMac = navigator.platform && navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const key = (e.key || '').toLowerCase();
      const code = e.keyCode || e.which || 0;

      if (!isMac) {
        if (e.ctrlKey && e.shiftKey && (key === 'i' || key === 'j' || key === 'c' || code === 73 || code === 74 || code === 67)) return true;
        if (e.ctrlKey && (key === 'u' || key === 's' || code === 85 || code === 83)) return true;
      } else {
        if (e.metaKey && e.altKey && (key === 'i' || key === 'j' || key === 'c' || key === 'u' || code === 73 || code === 74 || code === 67 || code === 85)) return true;
      }
    }
    return false;
  };

  const totalCount = () =>
    window.__dte_observer_counts.contextmenu +
    window.__dte_observer_counts.selectstart +
    window.__dte_observer_counts.copy +
    window.__dte_observer_counts.paste +
    window.__dte_observer_counts.keydown;

  const maybeReport = () => {
    if (window.__dte_observer_reported) return;
    if (totalCount() < REPORT_THRESHOLD) return;
    // If real protection is already active, counting is meaningless — inject.js owns the page.
    if (window.__devtools_enabler_active) return;

    window.__dte_observer_reported = true;
    window.postMessage({
      type: "DTE_OBSERVER_REPORT",
      counts: Object.assign({}, window.__dte_observer_counts)
    }, "*");
  };

  const wrap = (name) => {
    const original = Event.prototype[name];
    Event.prototype[name] = function () {
      // Protection already active (or being torn down): pure passthrough.
      if (!window.__devtools_enabler_active && window.__dte_observer_installed && isProtectedEvent(this)) {
        const type = this.type === 'keydown' ? 'keydown' : this.type;
        if (window.__dte_observer_counts[type] !== undefined) {
          window.__dte_observer_counts[type] += 1;
          maybeReport();
        }
      }
      return original.apply(this, arguments);
    };
  };

  wrap('preventDefault');
  wrap('stopPropagation');
  wrap('stopImmediatePropagation');
})();
