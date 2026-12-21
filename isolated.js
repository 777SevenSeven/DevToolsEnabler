// =========================================================================
// ISOLATED.JS - Ponte de Comunicação (V8.6 + auto-mode observer bridge)
// =========================================================================
// Roda no contexto isolado da extensão, podendo acessar as APIs do Chrome.
// Declarada como content_script ISOLATED em document_start para servir de
// ponte do observer.js (MAIN world) em todas as páginas; a guarda abaixo
// evita listener duplicado quando injectProtection() a injeta de novo.

if (!window.__dte_bridge_installed) {
  window.__dte_bridge_installed = true;

  window.addEventListener("message", (event) => {
    if (event.source !== window) return;

    const data = event.data;
    if (!data || typeof data.type !== 'string') return;

    if (data.type === "DTE_LOG_ACTIVITY") {
      if (typeof data.event !== 'string' || data.event.length > 50) return;
      chrome.runtime.sendMessage({
        action: "LOG_ACTIVITY",
        event: data.event,
        detail: typeof data.detail === 'string' ? data.detail.slice(0, 100) : ''
      });
      return;
    }

    if (data.type === "DTE_OBSERVER_REPORT") {
      const counts = data.counts;
      if (!counts || typeof counts !== 'object') return;
      const clean = {};
      for (const k of ['contextmenu', 'selectstart', 'copy', 'paste', 'keydown']) {
        const v = Number(counts[k]);
        if (Number.isFinite(v) && v > 0) clean[k] = Math.min(Math.floor(v), 10000);
      }
      chrome.runtime.sendMessage({ action: "OBSERVER_REPORT", counts: clean });
    }
  });
}
