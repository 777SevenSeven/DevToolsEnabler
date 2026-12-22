// =========================================================================
// SENTINEL.JS - Escudo de Modo Extremo (MAIN world, document_start)
// =========================================================================
// Registrado como content_script ANTES de observer.js/isolated.js e de
// qualquer script da página. Garante que:
//   1. Nossos listeners de captura existam antes dos traps do site
//      (ex.: disable-devtool, scripts inline de redirect) — stopImmediate
//      nativo capturado aqui, antes de observer.js/inject.js embrulharem
//      Event.prototype, é impossível de neutralizar.
//   2. O console shield esteja ativo antes do disable-devtool capturar
//      console.log/table (initLogs) — os probes dos detectores passam
//      pelos nossos wrappers e são sanitizados.
// Tudo é gated por flags do mundo MAIN definidas pelo background:
//   window.__devtools_enabler_active  — proteção ligada no domínio
//   window.__devtools_enabler_extreme — modo extremo ligado
// Sem as flags, wrappers são passthrough puro (custo ~zero).

(function () {
  if (window.__dte_sentinel_installed) return;
  window.__dte_sentinel_installed = true;

  const nativeStopImmediatePropagation = Event.prototype.stopImmediatePropagation;

  const isExtreme = () =>
    window.__devtools_enabler_extreme === true &&
    window.__devtools_enabler_active === true;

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

  // ------------------------------------------------------------------
  // EXTREME CAPTURE: mata o evento na janela antes de qualquer listener
  // do site (capture phase, window é a raiz da propagação). Sites com
  // traps inline (disable-devtool, anti-debug custom) nunca veem a tecla.
  // ------------------------------------------------------------------
  const extremeCaptureHandler = (event) => {
    if (!isExtreme()) return;
    if (!isProtectedEvent(event)) return;
    nativeStopImmediatePropagation.call(event);
    // Visibilidade no popup: tecla repetida (key held) não spamma o log.
    if (event.type === 'keydown' && event.repeat) return;
    try {
      window.postMessage({
        type: "DTE_LOG_ACTIVITY",
        event: event.type,
        detail: event.type === 'keydown' ? `extreme (${(event.key || '').toUpperCase() || 'key'})` : 'extreme'
      }, "*");
    } catch (e) {}
  };

  ['contextmenu', 'selectstart', 'copy', 'paste', 'keydown'].forEach((type) => {
    window.addEventListener(type, extremeCaptureHandler, true);
  });

  // ------------------------------------------------------------------
  // CONSOLE SHIELD: neutraliza os probes do disable-devtool (theajack).
  // Os detectores logam objetos "marcados" no console; quando o DevTools
  // está aberto eles serializam o objeto e disparam getters/toString
  // plantados. Detectamos o padrão e substituímos por clones limpos —
  // console.log de código legítimo não é afetado.
  // ------------------------------------------------------------------
  const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

  // Performance detector: console.table/log de array[50] do MESMO objeto
  // com centenas de chaves — usado só para medir tempo de renderização.
  const isProbeArray = (a) =>
    Array.isArray(a) && a.length === 50 &&
    a[0] !== null && typeof a[0] === 'object' &&
    Object.keys(a[0]).length >= 50;

  const sanitizeArg = (arg) => {
    if (arg === null || (typeof arg !== 'object' && typeof arg !== 'function')) return arg;
    if (isProbeArray(arg)) return [];

    // DateToString / FuncToString / RegToString detectors: toString próprio
    try {
      if (arg instanceof Date && hasOwn(arg, 'toString')) return new Date(arg.getTime());
      if (typeof arg === 'function' && hasOwn(arg, 'toString')) return function () {};
      if (arg instanceof RegExp && hasOwn(arg, 'toString')) return new RegExp(arg.source, arg.flags);
    } catch (e) {}

    // DefineId detector: HTMLElement com getter 'id' definido via
    // __defineGetter__/defineProperty — cloneNode não copia props JS.
    try {
      if (typeof HTMLElement !== 'undefined' && arg instanceof HTMLElement) {
        const d = Object.getOwnPropertyDescriptor(arg, 'id');
        if (d && typeof d.get === 'function') return arg.cloneNode(false);
      }
    } catch (e) {}

    return arg;
  };

  const wrapConsole = (name, noop) => {
    const original = console[name];
    if (typeof original !== 'function') return;
    console[name] = function () {
      if (!isExtreme()) return original.apply(this, arguments);
      if (noop) return undefined;
      const args = Array.prototype.map.call(arguments, sanitizeArg);
      return original.apply(this, args);
    };
  };

  ['log', 'table', 'debug', 'info', 'warn', 'error'].forEach((n) => wrapConsole(n, false));
  wrapConsole('clear', true); // clearLog do detector não pode mais apagar o console do usuário
})();
