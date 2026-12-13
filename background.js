// =========================================================================
// BACKGROUND.JS - V8.6 (Extreme Mode + Block Stats + Reload Confirmation)
// =========================================================================

const SUPPORTED_CHECK = (url) => {
  if (!url) return false;
  const unsupportedPrefixes = [
    'chrome://',
    'chrome-extension://',
    'moz-extension://',
    'edge://',
    'view-source:',
    'about:',
    'https://chrome.google.com/webstore',
    'https://addons.mozilla.org'
  ];
  return !unsupportedPrefixes.some(p => url.startsWith(p));
};

async function isDomainEnabled(hostname) {
  if (!hostname) return false;
  hostname = hostname.replace(/^www\./, "");
  const data = await chrome.storage.local.get('enabledSites');
  const enabledSites = data.enabledSites || {};
  return !!enabledSites[hostname];
}

async function isExtremeEnabled(hostname) {
  if (!hostname) return false;
  hostname = hostname.replace(/^www\./, "");
  const data = await chrome.storage.local.get('extremeSites');
  const extremeSites = data.extremeSites || {};
  return !!extremeSites[hostname];
}

async function setDomainState(hostname, isEnabled) {
  if (!hostname) return;
  hostname = hostname.replace(/^www\./, "");
  const data = await chrome.storage.local.get('enabledSites');
  const enabledSites = data.enabledSites || {};
  if (isEnabled) {
    enabledSites[hostname] = true;
  } else {
    delete enabledSites[hostname];
    // Desativar o site também desliga o modo extremo dele
    const exData = await chrome.storage.local.get('extremeSites');
    const extremeSites = exData.extremeSites || {};
    delete extremeSites[hostname];
    await chrome.storage.local.set({ extremeSites });
  }
  await chrome.storage.local.set({ enabledSites });
}

async function setExtremeState(hostname, isExtreme) {
  if (!hostname) return;
  hostname = hostname.replace(/^www\./, "");
  const data = await chrome.storage.local.get('extremeSites');
  const extremeSites = data.extremeSites || {};
  if (isExtreme) {
    extremeSites[hostname] = true;
  } else {
    delete extremeSites[hostname];
  }
  await chrome.storage.local.set({ extremeSites });
}

// Estatísticas de bloqueio por domínio (persistente)
async function getBlockStats(hostname) {
  if (!hostname) return { total: 0, events: {} };
  hostname = hostname.replace(/^www\./, "");
  const data = await chrome.storage.local.get('blockStats');
  const stats = (data.blockStats || {})[hostname] || { total: 0, events: {} };
  return stats;
}

async function recordBlock(hostname, eventName) {
  if (!hostname || !eventName) return;
  hostname = hostname.replace(/^www\./, "");
  const data = await chrome.storage.local.get('blockStats');
  const blockStats = data.blockStats || {};
  const entry = blockStats[hostname] || { total: 0, events: {} };
  entry.total = (entry.total || 0) + 1;
  entry.events[eventName] = (entry.events[eventName] || 0) + 1;
  blockStats[hostname] = entry;
  await chrome.storage.local.set({ blockStats });
}

async function resetBlockStats(hostname) {
  if (!hostname) return;
  hostname = hostname.replace(/^www\./, "");
  const data = await chrome.storage.local.get('blockStats');
  const blockStats = data.blockStats || {};
  delete blockStats[hostname];
  await chrome.storage.local.set({ blockStats });
}

// Logs continuam sendo gerenciados por sessão/aba
async function getTabLogs(tabId) {
  const data = await chrome.storage.session.get('tabLogs');
  const tabLogs = data.tabLogs || {};
  return tabLogs[tabId] || [];
}

async function addTabLog(tabId, logEntry) {
  const data = await chrome.storage.session.get('tabLogs');
  const tabLogs = data.tabLogs || {};
  if (!tabLogs[tabId]) tabLogs[tabId] = [];
  tabLogs[tabId].push(logEntry);
  if (tabLogs[tabId].length > 50) tabLogs[tabId].shift();
  await chrome.storage.session.set({ tabLogs });
}

async function clearTabLogs(tabId) {
  const data = await chrome.storage.session.get('tabLogs');
  const tabLogs = data.tabLogs || {};
  delete tabLogs[tabId];
  await chrome.storage.session.set({ tabLogs });
}

function hostnameFromUrl(url) {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch (e) { return null; }
}

function setVisualState(tabId, isOn, isExtreme = false) {
  const iconPrefix = isExtreme ? "IconeEX" : (isOn ? "IconeON" : "IconeOFF");
  const titleKey = isExtreme ? "titleExtreme" : (isOn ? "titleActive" : "titleInactive");
  const titleText = chrome.i18n.getMessage(titleKey);
  chrome.action.setIcon({
    path: {
      "16": `src/icons/${iconPrefix}-16.png`,
      "32": `src/icons/${iconPrefix}-32.png`,
      "48": `src/icons/${iconPrefix}-48.png`,
      "128": `src/icons/${iconPrefix}-128.png`
    },
    tabId: tabId
  });
  chrome.action.setTitle({ title: titleText, tabId: tabId });
}

// Validação mínima de mensagens vindas das páginas da extensão
function isValidMessage(message) {
  if (!message || typeof message !== 'object') return false;
  if (typeof message.action !== 'string') return false;
  return ['LOG_ACTIVITY', 'GET_STATE', 'TOGGLE_SITE', 'TOGGLE_EXTREME', 'RESET_STATS'].includes(message.action);
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!isValidMessage(message)) return;

  if (message.action === "LOG_ACTIVITY") {
    if (sender.tab) {
      const entry = {
        event: typeof message.event === 'string' ? message.event.slice(0, 50) : 'unknown',
        detail: typeof message.detail === 'string' ? message.detail.slice(0, 100) : '',
        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
      };
      addTabLog(sender.tab.id, entry);
      const host = hostnameFromUrl(sender.tab.url || sender.tab.pendingUrl);
      recordBlock(host, entry.event);
    }
    return;
  }

  if (message.action === "GET_STATE") {
    const hostname = typeof message.hostname === 'string' ? message.hostname : '';
    Promise.all([
      isDomainEnabled(hostname),
      isExtremeEnabled(hostname),
      getTabLogs(message.tabId),
      getBlockStats(hostname)
    ]).then(([enabled, extreme, logs, stats]) => {
      sendResponse({ enabled, extreme, logs, stats });
    });
    return true; // Async
  }

  if (message.action === "TOGGLE_SITE") {
    const enabled = message.enabled === true;
    const hostname = typeof message.hostname === 'string' ? message.hostname : '';
    const tabId = Number.isInteger(message.tabId) ? message.tabId : null;
    if (!tabId) { sendResponse({ success: false }); return; }

    setDomainState(hostname, enabled).then(async () => {
      if (enabled) {
        const extreme = await isExtremeEnabled(hostname);
        chrome.tabs.reload(tabId, () => {
          sendResponse({ success: true });
        });
      } else {
        // Se desativou, não recarrega (destrutivo). Apenas cancela a flag ativa e altera UI
        setVisualState(tabId, false, false);
        try {
          chrome.scripting.executeScript({
            target: { tabId: tabId },
            world: "MAIN",
            func: () => {
              window.__devtools_enabler_active = false;
              window.__devtools_enabler_extreme = false;
            }
          });
        } catch (e) {}
        sendResponse({ success: true });
      }
    });
    return true; // Async
  }

  if (message.action === "TOGGLE_EXTREME") {
    const extreme = message.extreme === true;
    const hostname = typeof message.hostname === 'string' ? message.hostname : '';
    const tabId = Number.isInteger(message.tabId) ? message.tabId : null;
    if (!tabId) { sendResponse({ success: false }); return; }

    setExtremeState(hostname, extreme).then(async () => {
      const enabled = await isDomainEnabled(hostname);
      setVisualState(tabId, enabled, extreme && enabled);
      try {
        chrome.scripting.executeScript({
          target: { tabId: tabId },
          world: "MAIN",
          func: (val) => { window.__devtools_enabler_extreme = val; },
          args: [extreme]
        });
      } catch (e) {}
      sendResponse({ success: true });
    });
    return true; // Async
  }

  if (message.action === "RESET_STATS") {
    const hostname = typeof message.hostname === 'string' ? message.hostname : '';
    resetBlockStats(hostname).then(() => sendResponse({ success: true }));
    return true;
  }
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  await clearTabLogs(tabId);
});

async function injectProtection(tabId, extreme) {
  try {
    // Define a flag do modo extremo no mundo MAIN antes dos scripts
    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      world: "MAIN",
      func: (val) => { window.__devtools_enabler_extreme = val; },
      args: [extreme === true]
    });

    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ["isolated.js"],
      world: "ISOLATED",
      injectImmediately: true
    });

    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ["inject.js"],
      world: "MAIN",
      injectImmediately: true
    });
    console.log(`DevTools Enabler: protection injected (tab ${tabId}, extreme=${extreme === true}).`);
  } catch (err) {
    console.error("DevTools Enabler injection error:", err);
  }
}

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'loading') {
    if (!SUPPORTED_CHECK(tab.url)) {
      setVisualState(tabId, false);
      return;
    }

    try {
      const urlObj = new URL(tab.url);
      const enabled = await isDomainEnabled(urlObj.hostname);
      const extreme = enabled && await isExtremeEnabled(urlObj.hostname);

      if (enabled) {
        setVisualState(tabId, true, extreme);
        await injectProtection(tabId, extreme);
      } else {
        setVisualState(tabId, false);
      }
    } catch(e) {
      setVisualState(tabId, false);
    }
  }
});

// Inicializa a limpeza de sessão ao instalar
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.session.set({ tabLogs: {} });
});
