// =========================================================================
// ISOLATED.JS - Ponte de Comunicação (V8.6)
// =========================================================================
// Roda no contexto isolado da extensão, podendo acessar as APIs do Chrome.

window.addEventListener("message", (event) => {
  if (event.source !== window) return;

  const data = event.data;
  if (!data || data.type !== "DTE_LOG_ACTIVITY") return;
  if (typeof data.event !== 'string' || data.event.length > 50) return;

  chrome.runtime.sendMessage({
    action: "LOG_ACTIVITY",
    event: data.event,
    detail: typeof data.detail === 'string' ? data.detail.slice(0, 100) : ''
  });
});
