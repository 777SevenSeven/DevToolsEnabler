// =========================================================================
// INJECT.JS - V8.6 (Pure Restorer + Extreme Mode + Detailed Logging)
// =========================================================================

if (!window.__dte_installed) {
  window.__dte_installed = true;
  window.__devtools_enabler_active = true;
  if (typeof window.__devtools_enabler_extreme === 'undefined') {
    window.__devtools_enabler_extreme = false;
  }

  const logRestoration = (eventName, detail) => {
    window.postMessage({ type: "DTE_LOG_ACTIVITY", event: eventName, detail: detail || "" }, "*");
  };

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

  const describeKeyEvent = (event) => {
    if (event.key === 'F12' || event.keyCode === 123) return 'F12';
    const isMac = navigator.platform && navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const mod = isMac ? 'Cmd+Opt' : (event.ctrlKey && event.shiftKey ? 'Ctrl+Shift' : 'Ctrl');
    const key = (event.key || '').toUpperCase() || `Key${event.keyCode || event.which || '?'}`;
    return `${mod}+${key}`;
  };

  // Um único gesto do usuário dispara várias chamadas no mesmo evento
  // (ex.: trap faz preventDefault()+stopPropagation()) — logar só a
  // primeira, senão o popup/stats mostram "duplicatas" por ação real.
  const loggedEvents = new WeakSet();

  const handleEventInterception = (eventInstance, methodName, originalMethod, args) => {
    if (!window.__devtools_enabler_active || !isProtectedEvent(eventInstance)) {
      return originalMethod.apply(eventInstance, args);
    }

    if (!loggedEvents.has(eventInstance)) {
      loggedEvents.add(eventInstance);
      const detail = eventInstance.type === 'keydown'
        ? `${methodName} (${describeKeyEvent(eventInstance)})`
        : methodName;
      logRestoration(eventInstance.type, detail);
    }
    return;
  };

  const originalPreventDefault = Event.prototype.preventDefault;
  Event.prototype.preventDefault = function() {
    return handleEventInterception(this, 'preventDefault', originalPreventDefault, arguments);
  };

  const originalStopPropagation = Event.prototype.stopPropagation;
  Event.prototype.stopPropagation = function() {
    return handleEventInterception(this, 'stopPropagation', originalStopPropagation, arguments);
  };

  const originalStopImmediatePropagation = Event.prototype.stopImmediatePropagation;
  Event.prototype.stopImmediatePropagation = function() {
    return handleEventInterception(this, 'stopImmediatePropagation', originalStopImmediatePropagation, arguments);
  };

  // =========================================================================
  // EXTREME MODE: suprime os handlers do próprio site (ex.: menus custom de
  // TikTok) na fase de captura, antes que eles possam registrar seu menu.
  // O comportamento nativo é preservado — apenas o código do site é isolado.
  // =========================================================================
  const extremeCaptureHandler = (event) => {
    if (!window.__devtools_enabler_extreme || !window.__devtools_enabler_active) return;
    if (!isProtectedEvent(event)) return;
    // Must bypass our own Event.prototype wrapper — calling event.stopImmediatePropagation()
    // here would be neutralized by handleEventInterception like any site call.
    originalStopImmediatePropagation.call(event);
  };

  ['contextmenu', 'selectstart', 'copy', 'paste', 'keydown'].forEach((type) => {
    window.addEventListener(type, extremeCaptureHandler, true);
  });

} else {
  window.__devtools_enabler_active = true;
}
