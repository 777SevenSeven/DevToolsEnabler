// =========================================================================
// TELEMETRY — anonymous aggregate counters only (LGPD-safe by design)
// =========================================================================
// Only lifecycle/product counters are sent: install, update, value delivered,
// version rating. NO per-user events, NO persistent identifier — the GA4
// client_id is generated fresh per flush batch, so events are unlinkable
// anonymous statistics (outside LGPD personal-data scope). Destination
// defaults to the built-in GA4 Measurement Protocol endpoint; a custom
// `telemetryEndpoint` in storage.local overrides it. No URLs, hostnames,
// page content or identifiers are ever sent.
const TELEMETRY_MAX_QUEUE = 100;
const TELEMETRY_FLUSH_AT = 10;

// GA4 Measurement Protocol — built-in default so real installs report without
// any user config. The api_secret is visible in source by necessity (extension
// pages can't run gtag.js under MV3 CSP); it only permits event spam, never
// data access. Rotate it in GA4 if abused. A custom `telemetryEndpoint` in
// storage.local overrides this entirely.
const GA4_MP_URL = 'https://www.google-analytics.com/mp/collect?measurement_id=G-7Q5S6HEQ46&api_secret=-aOelbE1TiKV3kVJRdlVsw';

let _telemetry = { endpoint: null, provider: null, queue: [], unblockPending: 0 };

async function telemetryInit() {
  const data = await chrome.storage.local.get(['telemetryEndpoint', 'telemetryQueue']);
  _telemetry.queue = Array.isArray(data.telemetryQueue) ? data.telemetryQueue.slice(-TELEMETRY_MAX_QUEUE) : [];
  _telemetry.unblockPending = 0;
  // One-time cleanup of the retired consent/id model
  chrome.storage.local.remove(['telemetryId', 'telemetryConsent', 'telemetryRowDismissed']).catch(() => {});

  if (typeof data.telemetryEndpoint === 'string' && data.telemetryEndpoint) {
    _telemetry.endpoint = data.telemetryEndpoint;
  } else {
    _telemetry.endpoint = GA4_MP_URL;
  }
  _telemetry.provider = _telemetry.endpoint ? 'generic' : null;
}

function telemetryBaseProps() {
  const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  const browser = /Firefox\//.test(ua) ? 'firefox' : /Edg\//.test(ua) ? 'edge' : 'chrome';
  return {
    v: chrome.runtime.getManifest().version,
    b: browser,
    l: chrome.i18n.getUILanguage() || 'en'
  };
}

async function telemetryTrack(event, extraProps) {
  // Anonymous counters only — events queue locally (cap) and flush to the
  // endpoint. No consent gate: payloads carry no identifier, so they are
  // anonymous aggregate statistics, not personal data.
  _telemetry.queue.push({
    e: String(event).slice(0, 50),
    t: Date.now(),
    p: Object.assign(telemetryBaseProps(), extraProps || {})
  });
  if (_telemetry.queue.length > TELEMETRY_MAX_QUEUE) {
    _telemetry.queue = _telemetry.queue.slice(-TELEMETRY_MAX_QUEUE);
  }
  await chrome.storage.local.set({ telemetryQueue: _telemetry.queue });
  if (_telemetry.queue.length >= TELEMETRY_FLUSH_AT) await telemetryFlush();
}

async function telemetrySendGeneric(endpoint, id, events) {
  // GA4 Measurement Protocol: /mp/collect?measurement_id=...&api_secret=...
  if (endpoint.includes('/mp/collect')) {
    const body = {
      client_id: id,
      events: events.map(ev => {
        const p = ev.p || {};
        const params = {
          version: String(p.v || ''),
          browser: String(p.b || ''),
          locale: String(p.l || '')
        };
        if (typeof p.n === 'number') params.rating = p.n;
        if (typeof p.s === 'string' && p.s) params.detail = p.s;
        const out = { name: String(ev.e).replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 40) || 'event', params };
        if (typeof ev.t === 'number') out.timestamp_micros = ev.t * 1000;
        return out;
      })
    };
    await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    return;
  }
  await fetch(endpoint, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify({ id, events })
  });
}

async function telemetryFlush() {
  if (!_telemetry.endpoint || !_telemetry.queue.length) return;
  const batch = _telemetry.queue.splice(0, _telemetry.queue.length);
  await chrome.storage.local.set({ telemetryQueue: _telemetry.queue });

  // Fresh random client_id per batch — events are unlinkable by design.
  const batchId = `${Date.now()}.${Math.floor(Math.random() * 1e10)}`;
  try {
    await telemetrySendGeneric(_telemetry.endpoint, batchId, batch);
  } catch (e) {
    // Network failures are silent — requeue a capped tail for next flush
    _telemetry.queue = batch.concat(_telemetry.queue).slice(-TELEMETRY_MAX_QUEUE);
    await chrome.storage.local.set({ telemetryQueue: _telemetry.queue });
  }
}

// Aggregated value-delivered counter — flushed as a single event, never per-interception
async function telemetryNoteUnblock() {
  if (!_telemetry.endpoint) return;
  _telemetry.unblockPending += 1;
  if (_telemetry.unblockPending >= 5) {
    const n = _telemetry.unblockPending;
    _telemetry.unblockPending = 0;
    await telemetryTrack('value_delivered', { n });
  }
}

async function telemetryNoteUnblockFlush() {
  if (!_telemetry.endpoint || !_telemetry.unblockPending) return;
  const n = _telemetry.unblockPending;
  _telemetry.unblockPending = 0;
  await telemetryTrack('value_delivered', { n });
}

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

// =========================================================================
// AUTO-MODE — passive detection → automatic per-domain activation
// =========================================================================
// autoMode defaults to ON. autoBlockedSites[hostname] = user opted out of
// auto-activation for that domain (manual enable clears the entry).

async function isAutoModeEnabled() {
  const data = await chrome.storage.local.get('autoMode');
  return data.autoMode !== false;
}

async function isAutoBlocked(hostname) {
  if (!hostname) return false;
  hostname = hostname.replace(/^www\./, "");
  const data = await chrome.storage.local.get('autoBlockedSites');
  return !!(data.autoBlockedSites || {})[hostname];
}

async function addAutoBlocked(hostname) {
  if (!hostname) return;
  hostname = hostname.replace(/^www\./, "");
  const data = await chrome.storage.local.get('autoBlockedSites');
  const blocked = data.autoBlockedSites || {};
  blocked[hostname] = { at: Date.now(), source: 'user' };
  await chrome.storage.local.set({ autoBlockedSites: blocked });
}

async function clearAutoBlocked(hostname) {
  if (!hostname) return;
  hostname = hostname.replace(/^www\./, "");
  const data = await chrome.storage.local.get('autoBlockedSites');
  const blocked = data.autoBlockedSites || {};
  if (blocked[hostname]) {
    delete blocked[hostname];
    await chrome.storage.local.set({ autoBlockedSites: blocked });
  }
}

async function setAutoMode(enabled) {
  await chrome.storage.local.set({ autoMode: enabled !== false });
}

async function listEnabledSites() {
  const data = await chrome.storage.local.get('enabledSites');
  return Object.keys(data.enabledSites || {});
}

// Domínio gerenciado manualmente pela UI (sem aba associada): ativa a proteção
// para aquele host a partir da próxima navegação.
async function enableSiteByName(hostname) {
  if (!hostname) return;
  hostname = hostname.replace(/^www\./, "");
  await setDomainState(hostname, true);
  await clearAutoBlocked(hostname);
}

// Remove o domínio da lista de protegidos e bloqueia auto-ativação futura.
async function removeSiteByName(hostname) {
  if (!hostname) return;
  hostname = hostname.replace(/^www\./, "");
  await setDomainState(hostname, false);
  await addAutoBlocked(hostname);
}

// Histórico de domínios detectados como bloqueadores onde a proteção ficou OFF
// (auto-mode desligado ou usuário optou por não ativar naquele site).
async function recordDetectedSite(hostname) {
  if (!hostname) return;
  hostname = hostname.replace(/^www\./, "");
  const data = await chrome.storage.local.get('detectedSites');
  const sites = data.detectedSites || {};
  const entry = sites[hostname] || { count: 0, lastSeen: 0 };
  entry.count = (entry.count || 0) + 1;
  entry.lastSeen = Date.now();
  sites[hostname] = entry;
  await chrome.storage.local.set({ detectedSites: sites });
}

async function getDetectedSummary() {
  const data = await chrome.storage.local.get('detectedSites');
  const sites = data.detectedSites || {};
  const hosts = Object.keys(sites)
    .sort((a, b) => (sites[b].lastSeen || 0) - (sites[a].lastSeen || 0));
  return { count: hosts.length, hosts: hosts.slice(0, 50) };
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

// Logs continuam sendo gerenciados por sessão/aba.
// Logs de atividade são por HOSTNAME em storage.local — mesmo escopo e
// ciclo de vida do contador (blockStats): os números SÃO a contagem
// deles, então não podem viver em chaves diferentes. Antes eram por
// tabId em storage.session: o contador (persistente, por host) mostrava
// totais de sessões/abas anteriores enquanto a área de logs ficava vazia.
const siteLogKey = (hostname) => `siteLog_${hostname}`;

// Mutações do mesmo host passam por fila para não perder entradas concorrentes.
const siteLogLocks = new Map();
function enqueueSiteLog(hostname, fn) {
  const prev = siteLogLocks.get(hostname) || Promise.resolve();
  const p = prev.then(fn, fn);
  siteLogLocks.set(hostname, p.catch(() => {}));
  return p;
}

async function getSiteLogs(hostname) {
  const k = siteLogKey(hostname);
  const data = await chrome.storage.local.get(k);
  return data[k] || [];
}

function addSiteLog(hostname, logEntry) {
  return enqueueSiteLog(hostname, async () => {
    const k = siteLogKey(hostname);
    const data = await chrome.storage.local.get(k);
    const logs = data[k] || [];
    logs.push(logEntry);
    if (logs.length > 50) logs.shift();
    await chrome.storage.local.set({ [k]: logs });
  });
}

function clearSiteLogs(hostname) {
  return chrome.storage.local.remove(siteLogKey(hostname));
}

// Limpa chaves legadas `tabLog_<id>` (sessão) de versões anteriores.
async function clearLegacyTabLogs() {
  const all = await chrome.storage.session.get(null);
  const keys = Object.keys(all).filter((k) => k.startsWith('tabLog_'));
  if (keys.length) await chrome.storage.session.remove(keys);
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
  return ['LOG_ACTIVITY', 'GET_STATE', 'TOGGLE_SITE', 'TOGGLE_EXTREME', 'RESET_STATS', 'TRACK_EVENT', 'OBSERVER_REPORT', 'AUTO_BLOCK_SITE', 'SET_AUTOMODE', 'ENABLE_SITE', 'REMOVE_SITE'].includes(message.action);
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
      const host = hostnameFromUrl(sender.tab.url || sender.tab.pendingUrl);
      addSiteLog(host || 'unknown', entry);
      recordBlock(host, entry.event);
      telemetryNoteUnblock();
    }
    return;
  }

  if (message.action === "GET_STATE") {
    const hostname = typeof message.hostname === 'string' ? message.hostname : '';
    Promise.all([
      isDomainEnabled(hostname),
      isExtremeEnabled(hostname),
      getSiteLogs(hostname || 'unknown'),
      getBlockStats(hostname),
      isAutoModeEnabled(),
      isAutoBlocked(hostname),
      getDetectedSummary(),
      listEnabledSites()
    ]).then(([enabled, extreme, logs, stats, autoMode, autoBlocked, detected, enabledHosts]) => {
      sendResponse({ enabled, extreme, logs, stats, autoMode, autoBlocked, detected, enabledHosts });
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
        // Ação manual explícita sempre vence o bloqueio de auto-ativação
        await clearAutoBlocked(hostname);
        const extreme = await isExtremeEnabled(hostname);
        chrome.tabs.reload(tabId, () => {
          sendResponse({ success: true });
        });
      } else {
        // OFF manual = opt-out do auto-mode naquele domínio (não re-ativa sozinho)
        await addAutoBlocked(hostname);
        // Se desativou, não recarrega (destrutivo). Apenas cancela a flag ativa e altera UI
        setVisualState(tabId, false, false);
        try { await chrome.action.setBadgeText({ text: '', tabId }); } catch (e) {}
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
    // Zerar o contador zera também os logs do site — os números são a
    // contagem deles, não faz sentido um ficar sem o outro.
    Promise.all([
      resetBlockStats(hostname),
      clearSiteLogs(hostname || 'unknown')
    ]).then(() => sendResponse({ success: true }));
    return true;
  }

  if (message.action === "OBSERVER_REPORT") {
    const tab = sender.tab;
    const tabId = tab && Number.isInteger(tab.id) ? tab.id : null;
    const url = tab && (tab.url || tab.pendingUrl);
    if (!tabId || !url || !SUPPORTED_CHECK(url)) { sendResponse({ success: false }); return; }
    const hostname = hostnameFromUrl(url);
    if (!hostname) { sendResponse({ success: false }); return; }

    const counts = message.counts && typeof message.counts === 'object' ? message.counts : {};
    const total = ['contextmenu', 'selectstart', 'copy', 'paste', 'keydown']
      .reduce((sum, k) => sum + (Number(counts[k]) || 0), 0);

    (async () => {
      // Proteção ON → não entra no histórico (o usuário aderiu)
      if (await isDomainEnabled(hostname)) { sendResponse({ success: false, reason: 'already_enabled' }); return; }
      // Detecção com proteção OFF = usuário deixou OFF naquele site → histórico
      if (!(await isAutoModeEnabled())) { await recordDetectedSite(hostname); sendResponse({ success: false, reason: 'auto_mode_off' }); return; }
      if (await isAutoBlocked(hostname)) { await recordDetectedSite(hostname); sendResponse({ success: false, reason: 'auto_blocked' }); return; }

      await setDomainState(hostname, true);
      await clearAutoBlocked(hostname);
      const extreme = await isExtremeEnabled(hostname);
      setVisualState(tabId, true, extreme);
      try {
        await chrome.action.setBadgeText({ text: '!', tabId });
        await chrome.action.setBadgeBackgroundColor({ color: '#f59e0b', tabId });
      } catch (e) {}
      await injectProtection(tabId, extreme);
      sendResponse({ success: true });
    })();
    return true; // Async
  }

  if (message.action === "SET_AUTOMODE") {
    const enabled = message.enabled === true;
    setAutoMode(enabled).then(() => sendResponse({ success: true }));
    return true;
  }

  if (message.action === "ENABLE_SITE") {
    const hostname = typeof message.hostname === 'string' ? message.hostname : '';
    if (!hostname) { sendResponse({ success: false }); return; }
    enableSiteByName(hostname).then(() => sendResponse({ success: true }));
    return true;
  }

  if (message.action === "REMOVE_SITE") {
    const hostname = typeof message.hostname === 'string' ? message.hostname : '';
    if (!hostname) { sendResponse({ success: false }); return; }
    removeSiteByName(hostname).then(() => sendResponse({ success: true }));
    return true;
  }

  if (message.action === "AUTO_BLOCK_SITE") {
    const hostname = typeof message.hostname === 'string' ? message.hostname : '';
    const tabId = Number.isInteger(message.tabId) ? message.tabId : null;
    if (!hostname || !tabId) { sendResponse({ success: false }); return; }

    (async () => {
      await addAutoBlocked(hostname);
      await setDomainState(hostname, false); // also clears extremeSites for the domain
      setVisualState(tabId, false, false);
      try {
        await chrome.action.setBadgeText({ text: '', tabId });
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
    })();
    return true; // Async
  }

  if (message.action === "TRACK_EVENT") {
    const event = typeof message.event === 'string' ? message.event.slice(0, 50) : '';
    // Anonymous aggregate counters only — page-view/clickstream events are rejected here.
    const allowed = [
      'prev_version_rating',
      'popup_opened', 'protection_toggled', 'extreme_toggled', 'automode_toggled',
      'site_managed', 'onboarding_started', 'onboarding_completed',
      'whatsnew_opened', 'review_cta_clicked'
    ];
    if (allowed.includes(event)) {
      // Whitelisted props only: n = numeric (rating), s = short string
      // (store/channel). Anything else is dropped before queuing.
      const props = {};
      if (message.props && typeof message.props === 'object') {
        if (typeof message.props.n === 'number') props.n = Math.min(5, Math.max(1, Math.round(message.props.n)));
        if (typeof message.props.s === 'string') props.s = message.props.s.slice(0, 24);
      }
      telemetryTrack(event, Object.keys(props).length ? props : undefined).then(() => telemetryFlush());
    }
    sendResponse({ success: true });
    return;
  }
});

async function injectProtection(tabId, extreme) {
  try {
    // Define as flags no mundo MAIN antes dos scripts da página — o
    // sentinel.js (document_start) lê essas flags em tempo de evento.
    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      world: "MAIN",
      func: (val) => {
        window.__devtools_enabler_active = true;
        window.__devtools_enabler_extreme = val;
      },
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

// Uninstall survey — public page hosted on GitHub Pages (docs/ -> /uninstall/).
// The browser opens this URL once, after removal; all context must ride in
// the query string (<=1023 chars): version, install age in weeks, browser,
// locale. No PII, no URLs, no hostnames.
const UNINSTALL_URL = 'https://777sevenseven.github.io/DevToolsEnabler/uninstall/';

async function refreshUninstallUrl() {
  try {
    const { installedAt } = await chrome.storage.local.get('installedAt');
    const weeks = installedAt ? Math.max(0, Math.floor((Date.now() - installedAt) / 604800000)) : 0;
    const brands = (navigator.userAgentData && navigator.userAgentData.brands || []).map(b => b.brand);
    const browser = brands.find(b => /Edge|Chrome|Firefox|Opera|Brave/i.test(b)) || 'other';
    const params = new URLSearchParams({
      v: chrome.runtime.getManifest().version,
      age: String(weeks),
      b: browser,
      l: chrome.i18n.getUILanguage()
    });
    await chrome.runtime.setUninstallURL(`${UNINSTALL_URL}?${params}`);
  } catch (e) {}
}

// Inicializa a limpeza de sessão ao instalar e abre a página de lifecycle
chrome.runtime.onInstalled.addListener((details) => {
  clearLegacyTabLogs();
  // Lifecycle counters: install vs update (browser self-updates are noise)
  if (details.reason === 'install' || details.reason === 'update') {
    telemetryTrack(details.reason === 'install' ? 'extension_installed' : 'extension_updated')
      .then(() => telemetryFlush());
  }
  refreshUninstallUrl();

  if (details.reason === 'install') {
    chrome.storage.local.get('installedAt', (d) => {
      if (!d.installedAt) chrome.storage.local.set({ installedAt: Date.now() });
    });
  }

  if (details.reason === 'install') {
    // install -> onboarding sempre (primeira execução do usuário)
    try {
      const p = chrome.tabs.create({ url: chrome.runtime.getURL('src/onboarding/onboarding.html') });
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (e) {}
  } else if (details.reason === 'update') {
    // update -> what's-new: NO MÁXIMO 1x por dia. Updates no mesmo dia
    // (ou reloads da extensão em dev) não reabrem a página.
    chrome.storage.local.get(['lastSeenVersion', 'whatsNewAutoShownAt'], (d) => {
      const manifestVersion = chrome.runtime.getManifest().version;
      const isNewVersion = d.lastSeenVersion !== manifestVersion;
      const lastShown = d.whatsNewAutoShownAt || 0;
      const ONE_DAY = 24 * 60 * 60 * 1000;
      if (!isNewVersion || Date.now() - lastShown < ONE_DAY) return;
      chrome.storage.local.set({ whatsNewAutoShownAt: Date.now() });
      try {
        const p = chrome.tabs.create({ url: chrome.runtime.getURL('src/onboarding/onboarding.html') });
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (e) {}
    });
  }
});

// Boot: load telemetry config and flush whatever is queued
telemetryInit().then(() => {
  telemetryNoteUnblockFlush().then(() => telemetryFlush());
});

// Keep the uninstall URL fresh (version/age change over time)
chrome.runtime.onStartup.addListener(refreshUninstallUrl);

// Re-read config if the endpoint is set/changed at runtime
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.telemetryEndpoint) {
    telemetryInit().then(() => telemetryFlush());
  }
});
