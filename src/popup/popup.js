document.addEventListener('DOMContentLoaded', async () => {
  // Inicializa i18n e idioma/direção do documento
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = chrome.i18n.getMessage(el.getAttribute('data-i18n'));
  });
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    el.innerHTML = chrome.i18n.getMessage(el.getAttribute('data-i18n-html'));
  });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    el.setAttribute('aria-label', chrome.i18n.getMessage(el.getAttribute('data-i18n-aria')));
  });

  const uiLang = (chrome.i18n.getUILanguage() || 'pt-BR').toLowerCase();
  document.documentElement.lang = uiLang;
  document.documentElement.dir = uiLang.startsWith('ar') ? 'rtl' : 'ltr';

  const activityLog = document.getElementById('activity-log');
  const toggleBtn = document.getElementById('toggle-site-btn');
  const confirmBox = document.getElementById('confirm-reload');
  const extremeSection = document.getElementById('extreme-section');
  const extremeToggle = document.getElementById('extreme-toggle');
  const statsRow = document.getElementById('stats-row');
  const statsText = document.getElementById('stats-text');
  const statsReset = document.getElementById('stats-reset');

  let currentHostname = "Aba Interna";
  let currentTabId = null;
  let currentEnabled = false;
  let pendingEnable = false;

  // Icones SVG Minimalistas
  const svgMouse = `<svg viewBox="0 0 24 24"><path d="M13 2v8h8c0-4.42-3.58-8-8-8zm-2 0c-4.42 0-8 3.58-8 8v4h8V2zm0 14H3v4c0 4.42 3.58 8 8 8v-12zm2 0v12c4.42 0 8-3.58 8-8v-4h-8z"/></svg>`;
  const svgKey = `<svg viewBox="0 0 24 24"><path d="M20 5H4c-1.1 0-1.99.9-1.99 2L2 17c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm-9 3h2v2h-2V8zm0 3h2v2h-2v-2zM8 8h2v2H8V8zm0 3h2v2H8v-2zm-1 2H5v-2h2v2zm0-3H5V8h2v2zm9 7H8v-2h8v2zm0-4h-2v-2h2v2zm0-3h-2V8h2v2zm3 3h-2v-2h2v2zm0-3h-2V8h2v2z"/></svg>`;
  const svgText = `<svg viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>`;

  function getIcon(eventName) {
    if (eventName === 'contextmenu') return svgMouse;
    if (eventName === 'keydown') return svgKey;
    if (['selectstart', 'copy', 'paste'].includes(eventName)) return svgText;
    return svgMouse;
  }

  function getHumanLabel(eventName) {
    if (eventName === 'contextmenu') return chrome.i18n.getMessage("eventContextMenu");
    if (eventName === 'keydown') return chrome.i18n.getMessage("eventKeyDown");
    if (['selectstart', 'copy', 'paste'].includes(eventName)) return chrome.i18n.getMessage("eventCopy");
    return chrome.i18n.getMessage("eventGeneric", [eventName]);
  }

  function getTechnicalTooltip(eventName) {
    if (eventName === 'contextmenu') return chrome.i18n.getMessage("tooltipContextMenu");
    if (eventName === 'keydown') return chrome.i18n.getMessage("tooltipKeyDown");
    return chrome.i18n.getMessage("tooltipGeneric", [eventName]);
  }

  function sendMessage(msg, cb) {
    chrome.runtime.sendMessage(msg, (res) => {
      if (chrome.runtime.lastError) { cb && cb(null); return; }
      cb && cb(res);
    });
  }

  // Confirmação de reload (mostrar/ocultar)
  function showConfirm() {
    confirmBox.hidden = false;
    document.getElementById('confirm-yes').focus();
  }
  function hideConfirm() {
    confirmBox.hidden = true;
    toggleBtn.focus();
  }

  document.getElementById('confirm-yes').addEventListener('click', () => {
    pendingEnable = false;
    hideConfirm();
    doToggle(true);
  });
  document.getElementById('confirm-no').addEventListener('click', () => {
    pendingEnable = false;
    hideConfirm();
  });

  function doToggle(newState) {
    toggleBtn.disabled = true;
    sendMessage({ action: "TOGGLE_SITE", tabId: currentTabId, hostname: currentHostname, enabled: newState }, () => {
      if (newState) {
        // Popup fecha porque a aba recarrega — o estado será lido de novo ao reabrir
        window.close();
      } else {
        updateUI(false, null, false, null, true);
        toggleBtn.disabled = false;
      }
    });
  }

  // Pega a aba atual
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs || tabs.length === 0) return;
    const tab = tabs[0];
    currentTabId = tab.id;

    try {
      currentHostname = new URL(tab.url).hostname.replace(/^www\./, "");
    } catch(e) {}

    sendMessage({ action: "GET_STATE", tabId: currentTabId, hostname: currentHostname }, (state) => {
      if (!state) return;
      currentEnabled = !!state.enabled;
      updateUI(state.enabled, state.logs, state.extreme, state.stats);
    });

    toggleBtn.addEventListener('click', () => {
      const newState = !currentEnabled;
      if (newState) {
        // Ativar recarrega a página — exige confirmação explícita
        pendingEnable = true;
        showConfirm();
      } else {
        doToggle(false);
      }
    });

    extremeToggle.addEventListener('change', () => {
      extremeToggle.disabled = true;
      sendMessage({ action: "TOGGLE_EXTREME", tabId: currentTabId, hostname: currentHostname, extreme: extremeToggle.checked }, (res) => {
        extremeToggle.disabled = false;
        if (res && res.success === false) extremeToggle.checked = !extremeToggle.checked;
      });
    });

    statsReset.addEventListener('click', () => {
      sendMessage({ action: "RESET_STATS", hostname: currentHostname }, () => {
        statsText.textContent = chrome.i18n.getMessage("statsBlockedEmpty");
      });
    });
  });

  function renderStats(stats) {
    if (!currentEnabled || !stats) { statsRow.hidden = true; return; }
    statsRow.hidden = false;
    if (!stats.total || stats.total === 0) {
      statsText.textContent = chrome.i18n.getMessage("statsBlockedEmpty");
      return;
    }
    // Mostra total + top 3 tipos de evento bloqueado
    const topEvents = Object.entries(stats.events || {})
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([ev]) => getShortEventLabel(ev))
      .join(', ');
    statsText.textContent = chrome.i18n.getMessage("statsBlockedCount", [stats.total]) +
      (topEvents ? ` (${topEvents})` : '');
  }

  function getShortEventLabel(eventName) {
    if (eventName === 'contextmenu') return chrome.i18n.getMessage("eventContextMenuShort");
    if (eventName === 'keydown') return chrome.i18n.getMessage("eventKeyDownShort");
    if (eventName === 'selectstart') return chrome.i18n.getMessage("eventSelectShort");
    if (eventName === 'copy') return chrome.i18n.getMessage("eventCopyShort");
    if (eventName === 'paste') return chrome.i18n.getMessage("eventPasteShort");
    return eventName;
  }

  function updateUI(isEnabled, logs, extreme, stats, showRefreshWarning = false) {
    const statusWarn = document.getElementById('status-warn');
    if (statusWarn) statusWarn.remove();

    currentEnabled = !!isEnabled;

    if (isEnabled) {
      toggleBtn.textContent = chrome.i18n.getMessage("popupToggleOn");
      toggleBtn.classList.add('on');
      toggleBtn.classList.remove('off', 'extreme');
      if (extreme) toggleBtn.classList.add('extreme');
      toggleBtn.setAttribute('aria-checked', 'true');
    } else {
      toggleBtn.textContent = chrome.i18n.getMessage("popupToggleOff");
      toggleBtn.classList.add('off');
      toggleBtn.classList.remove('on', 'extreme');
      toggleBtn.setAttribute('aria-checked', 'false');

      if (showRefreshWarning) {
        const warn = document.createElement('div');
        warn.id = 'status-warn';
        warn.style.fontSize = '11px';
        warn.style.color = '#94a3b8';
        warn.style.marginTop = '8px';
        warn.textContent = chrome.i18n.getMessage("popupRefreshWarning");
        document.querySelector('.main-container').prepend(warn);
      }
    }

    // Seção de modo extremo só aparece com proteção ativa
    extremeSection.hidden = !isEnabled;
    extremeToggle.checked = !!extreme;

    renderStats(stats);

    // A seção de log só aparece quando existem bloqueios registrados
    const logContainer = document.querySelector('.log-container');
    if (!isEnabled || !logs || logs.length === 0) {
      if (logContainer) logContainer.hidden = true;
      return;
    }
    if (logContainer) logContainer.hidden = false;

    activityLog.innerHTML = '';

    // O log mais recente no topo
    const reversedLogs = [...logs].reverse();

    reversedLogs.forEach(log => {
      const el = document.createElement('div');
      el.className = 'log-item';
      el.title = getTechnicalTooltip(log.event);

      const iconDiv = document.createElement('div');
      iconDiv.className = 'log-icon';
      iconDiv.innerHTML = getIcon(log.event);

      const contentDiv = document.createElement('div');
      contentDiv.className = 'log-content';

      const textDiv = document.createElement('div');
      textDiv.className = 'log-text';
      textDiv.textContent = getHumanLabel(log.event);
      contentDiv.appendChild(textDiv);

      if (log.detail) {
        const detailDiv = document.createElement('div');
        detailDiv.className = 'log-detail';
        detailDiv.textContent = log.detail;
        contentDiv.appendChild(detailDiv);
      }

      const timeDiv = document.createElement('div');
      timeDiv.className = 'log-time';
      timeDiv.textContent = log.time || '';

      el.appendChild(iconDiv);
      el.appendChild(contentDiv);
      el.appendChild(timeDiv);
      activityLog.appendChild(el);
    });
  }

  // LGPD: telemetry consent must be revocable as easily as it was granted.
  // The row is a discreet opt-in prompt — × dismisses it (persisted), and the
  // what's-new/onboarding page is where the user re-enables it later. When
  // stats ARE active the row stays visible and × is hidden: the off-switch
  // for active collection can't be dismissible.
  const privacyRow = document.getElementById('privacy-row');
  const telemetryToggle = document.getElementById('telemetry-toggle');
  const telemetryDismiss = document.getElementById('telemetry-dismiss');
  if (privacyRow && telemetryToggle) {
    chrome.storage.local.get(['telemetryConsent', 'telemetryRowDismissed'], (d) => {
      const consent = d.telemetryConsent === true;
      telemetryToggle.checked = consent;
      const dismissible = !consent;
      if (telemetryDismiss) telemetryDismiss.hidden = !dismissible;
      privacyRow.hidden = !!d.telemetryRowDismissed && !consent;
    });
    telemetryToggle.addEventListener('change', () => {
      const granted = telemetryToggle.checked;
      // × only exists while stats are OFF — granting makes the row a control
      // (revoke path), revoking makes it a dismissible prompt again
      if (telemetryDismiss) telemetryDismiss.hidden = granted;
      if (granted) privacyRow.hidden = false;
      chrome.storage.local.set({ telemetryConsent: granted }, () => {
        if (granted) chrome.storage.local.set({ telemetryRowDismissed: false });
        try {
          const p = chrome.runtime.sendMessage({
            action: 'TRACK_EVENT',
            event: granted ? 'telemetry_consent_granted' : 'telemetry_consent_declined'
          });
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (e) {}
      });
    });
    if (telemetryDismiss) {
      telemetryDismiss.addEventListener('click', () => {
        privacyRow.hidden = true;
        chrome.storage.local.set({ telemetryRowDismissed: true });
      });
    }
  }

  const whatsNewBtn = document.getElementById('whats-new-link');
  const whatsNewModal = document.getElementById('whatsnew-modal');
  if (whatsNewBtn && whatsNewModal) {
    const whatsNewYes = document.getElementById('whatsnew-yes');
    const whatsNewNo = document.getElementById('whatsnew-no');

    const openWhatsNew = () => {
      chrome.tabs.create({ url: chrome.runtime.getURL('src/onboarding/onboarding.html') });
      window.close();
    };
    const showModal = () => {
      whatsNewModal.hidden = false;
      whatsNewYes.focus();
    };
    const hideModal = () => {
      whatsNewModal.hidden = true;
      whatsNewBtn.focus();
    };

    whatsNewBtn.addEventListener('click', showModal);
    whatsNewYes.addEventListener('click', openWhatsNew);
    whatsNewNo.addEventListener('click', hideModal);
    whatsNewModal.addEventListener('click', (e) => {
      if (e.target === whatsNewModal) hideModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !whatsNewModal.hidden) hideModal();
    });
  }
});
