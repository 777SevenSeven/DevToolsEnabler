document.addEventListener('DOMContentLoaded', async () => {
  track('popup_opened');
  // Inicializa i18n e idioma/direção do documento
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = chrome.i18n.getMessage(el.getAttribute('data-i18n'));
  });
  const I18N_HTML_TAGS = new Set(['STRONG', 'EM', 'KBD', 'BR']);
  function sanitizeI18nHtml(html) {
    const doc = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html');
    const root = doc.body.firstElementChild;
    const clean = (node) => {
      for (const child of [...node.childNodes]) {
        if (child.nodeType === Node.TEXT_NODE) continue;
        if (child.nodeType !== Node.ELEMENT_NODE || !I18N_HTML_TAGS.has(child.tagName)) {
          child.remove();
          continue;
        }
        clean(child);
      }
    };
    clean(root);
    return root.innerHTML;
  }
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    el.innerHTML = sanitizeI18nHtml(chrome.i18n.getMessage(el.getAttribute('data-i18n-html')));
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

  const svgCache = {};
  function getIconNode(eventName) {
    const markup = getIcon(eventName);
    if (!svgCache[markup]) {
      svgCache[markup] = new DOMParser().parseFromString(markup, 'image/svg+xml').documentElement;
    }
    return svgCache[markup].cloneNode(true);
  }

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

  function track(event, props) {
    try {
      const p = chrome.runtime.sendMessage({ action: 'TRACK_EVENT', event, props: props || null });
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (e) {}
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
    track('protection_toggled', { s: newState ? 'on' : 'off' });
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

    fetchState();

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

    automodeToggle.addEventListener('change', () => {
      track('automode_toggled', { s: automodeToggle.checked ? 'on' : 'off' });
      automodeToggle.disabled = true;
      sendMessage({ action: "SET_AUTOMODE", enabled: automodeToggle.checked }, () => {
        automodeToggle.disabled = false;
      });
    });

    extremeToggle.addEventListener('change', () => {
      track('extreme_toggled', { s: extremeToggle.checked ? 'on' : 'off' });
      extremeToggle.disabled = true;
      sendMessage({ action: "TOGGLE_EXTREME", tabId: currentTabId, hostname: currentHostname, extreme: extremeToggle.checked }, (res) => {
        extremeToggle.disabled = false;
        if (res && res.success === false) extremeToggle.checked = !extremeToggle.checked;
      });
    });

    statsReset.addEventListener('click', () => {
      sendMessage({ action: "RESET_STATS", hostname: currentHostname, tabId: currentTabId }, () => {
        // Re-renderiza tudo: contador zera E logs somem (o box se oculta
        // quando não há mais nada para exibir)
        fetchState();
      });
    });
  });

  function renderStats(stats, hasLogs = false, logCount = 0) {
    // O box some só quando não há contador NEM logs para exibir.
    // Se stats estiver vazio mas houver logs, o número cai para a
    // contagem dos logs — os números SÃO a contagem deles.
    const total = (stats && stats.total) || (hasLogs ? logCount : 0) || 0;
    if (!currentEnabled || !total) { statsRow.hidden = true; return; }
    statsRow.hidden = false;
    if (!stats || !stats.total) {
      statsText.textContent = chrome.i18n.getMessage("statsBlockedCount", [total]);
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

  const detectedRow = document.getElementById('detected-row');
  const detectedText = document.getElementById('detected-text');
  const detectedHosts = document.getElementById('detected-hosts');
  const automodeToggle = document.getElementById('automode-toggle');
  const sitesBox = document.getElementById('sites-box');
  const sitesList = document.getElementById('sites-list');

  function renderDetected(detected) {
    if (!detected || !detected.count) { detectedRow.hidden = true; return; }
    detectedRow.hidden = false;
    detectedText.textContent = chrome.i18n.getMessage('popupDetectedSites', [String(detected.count)]);
    const hosts = detected.hosts || [];
    const shown = hosts.slice(0, 5).join(' · ');
    const extra = hosts.length > 5 ? ` +${hosts.length - 5}` : '';
    detectedHosts.textContent = shown + extra;
    detectedHosts.title = hosts.join('\n');
  }

  function renderSites(enabledHosts, detected) {
    const on = enabledHosts || [];
    const detectedHostsList = (detected && detected.hosts) || [];
    const all = [...new Set([...on, ...detectedHostsList])];
    if (!all.length) { sitesBox.hidden = true; return; }
    sitesBox.hidden = false;
    sitesList.innerHTML = '';
    all.forEach(h => {
      const isOn = on.includes(h);
      const row = document.createElement('div');
      row.className = 'site-row';
      const name = document.createElement('span');
      name.className = 'site-host';
      name.textContent = h;
      const badge = document.createElement('span');
      badge.className = 'site-badge' + (isOn ? ' on' : '');
      badge.textContent = chrome.i18n.getMessage(isOn ? 'siteBadgeOn' : 'siteBadgeDetected');
      const btn = document.createElement('button');
      btn.className = 'site-action';
      btn.type = 'button';
      btn.textContent = chrome.i18n.getMessage(isOn ? 'siteRemove' : 'siteEnable');
      btn.addEventListener('click', () => {
        track('site_managed', { s: isOn ? 'remove' : 'enable' });
        btn.disabled = true;
        sendMessage({ action: isOn ? 'REMOVE_SITE' : 'ENABLE_SITE', hostname: h }, () => {
          fetchState();
        });
      });
      row.append(name, badge, btn);
      sitesList.appendChild(row);
    });
  }

  function renderAutoMode(autoMode) {
    automodeToggle.checked = autoMode !== false;
  }

  function fetchState() {
    sendMessage({ action: "GET_STATE", tabId: currentTabId, hostname: currentHostname }, (state) => {
      if (!state) return;
      currentEnabled = !!state.enabled;
      updateUI(state.enabled, state.logs, state.extreme, state.stats, false, state.detected);
      renderSites(state.enabledHosts, state.detected);
      renderAutoMode(state.autoMode);
    });
  }

  function updateUI(isEnabled, logs, extreme, stats, showRefreshWarning = false, detected) {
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

    const hasLogs = isEnabled && Array.isArray(logs) && logs.length > 0;
    renderStats(stats, hasLogs, hasLogs ? logs.length : 0);
    if (detected !== undefined) renderDetected(detected);

    // Logs ficam dentro do box do contador — seção interna só com dados
    const logContainer = document.querySelector('.log-container');
    if (!hasLogs) {
      if (logContainer) logContainer.hidden = true;
      activityLog.innerHTML = '';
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
      iconDiv.appendChild(getIconNode(log.event));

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
