// Lifecycle page — onboarding (first install) / what's-new (update).
// Mode is decided from storage state; the page itself marks itself seen.

const STORE_REVIEW_URLS = {
  chrome: 'https://chromewebstore.google.com/detail/devtools-enabler/pbnlbadpeblgajhidiopfbfpmkegamfh',
  edge: 'https://microsoftedge.microsoft.com/addons/detail/jjfdmnfhlchaonocgedoalbppkankcca',
  firefox: 'https://addons.mozilla.org/firefox/addon/devtools-enabler/'
};

const $ = (id) => document.getElementById(id);
const t = (key, subs) => chrome.i18n.getMessage(key, subs || []);

// chrome.* sendMessage returns a Promise in Chromium but may return
// undefined in some Firefox contexts — never call .catch on it blindly.
function trackEvent(event) {
  try {
    const p = chrome.runtime.sendMessage({ action: 'TRACK_EVENT', event });
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } catch (e) {}
}

function detectStore() {
  const ua = navigator.userAgent;
  if (/Firefox\//.test(ua)) return 'firefox';
  if (/Edg\//.test(ua)) return 'edge';
  return 'chrome';
}

async function fetchJson(name) {
  try {
    const res = await fetch(chrome.runtime.getURL(name));
    return res.ok ? await res.json() : null;
  } catch (e) {
    return null;
  }
}

function renderReleaseNotes(notes, lang, version) {
  const container = $('release-notes');
  container.innerHTML = '';
  const versions = Object.keys(notes || {});
  const target = versions.includes(version) ? version : versions.sort().reverse()[0];
  if (!target) { $('wn-empty').hidden = false; return; }
  const entry = notes[target];
  const localized = entry[lang] || entry['en'] || entry[Object.keys(entry)[0]] || '';
  const groups = {};
  for (const line of localized.split('\n')) {
    const m = line.match(/^\s*[-*]?\s*\[(\w+)\]\s*(.+)$/);
    if (m) {
      const g = m[1].toLowerCase();
      (groups[g] = groups[g] || []).push(m[2].trim());
    } else if (line.trim()) {
      (groups['other'] = groups['other'] || []).push(line.trim().replace(/^[-*]\s*/, ''));
    }
  }
  const order = ['added', 'fixed', 'changed', 'other'];
  const box = document.createElement('div');
  box.className = 'release-entry';
  const ver = document.createElement('div');
  ver.className = 'ver';
  ver.textContent = 'v' + target;
  box.appendChild(ver);
  for (const g of order) {
    if (!groups[g]) continue;
    const ul = document.createElement('ul');
    for (const item of groups[g]) {
      const li = document.createElement('li');
      li.textContent = item;
      ul.appendChild(li);
    }
    box.appendChild(ul);
  }
  container.appendChild(box);
}

function renderYourStats(blockStats) {
  const grid = $('your-stats');
  grid.innerHTML = '';
  let total = 0, sites = 0;
  for (const host of Object.keys(blockStats || {})) {
    const s = blockStats[host];
    total += s.total || 0;
    if (s.total > 0) sites++;
  }
  if (total === 0) { $('stats-section').hidden = true; return; }
  const mk = (num, lbl) => {
    const c = document.createElement('div');
    c.className = 'stat-card';
    c.innerHTML = `<div class="num">${num}</div><div class="lbl">${lbl}</div>`;
    grid.appendChild(c);
  };
  mk(total, t('statsRestored'));
  mk(sites, t('statsSites'));
}

function renderGlobalStats(metrics) {
  if (!metrics) return;
  const grid = $('global-stats');
  grid.innerHTML = '';
  let rendered = 0;
  const mk = (num, lbl) => {
    const c = document.createElement('div');
    c.className = 'stat-card';
    c.innerHTML = `<div class="num">${num}</div><div class="lbl">${lbl}</div>`;
    grid.appendChild(c);
    rendered++;
  };
  if (typeof metrics.weeklyUsers === 'number') mk(metrics.weeklyUsers.toLocaleString(), t('statsWeeklyUsers'));
  if (typeof metrics.valueDelivered30d === 'number') mk(metrics.valueDelivered30d.toLocaleString(), t('statsValue30d'));
  if (rendered > 0) {
    grid.hidden = false;
    if (metrics.asOf) {
      $('metrics-asof').textContent = t('metricsAsOf', [metrics.asOf]);
      $('metrics-asof').hidden = false;
    }
  }
}

// Product-update community band — real figures from metrics.json
// (store analytics exports, see docs/market-report-2026-12.md).
function renderCommunityBand(metrics) {
  if (!metrics) return;
  const band = $('community-band');
  const stats = $('community-stats');
  let rendered = 0;
  const mk = (num, lbl) => {
    const c = document.createElement('div');
    c.className = 'stat-card';
    c.innerHTML = `<div class="num">${num}</div><div class="lbl">${lbl}</div>`;
    stats.appendChild(c);
    rendered++;
  };
  if (typeof metrics.chromeInstalls === 'number') {
    mk(metrics.chromeInstalls.toLocaleString() + '+', t('wuStatInstalls'));
  }
  if (typeof metrics.weeklyUsers === 'number') {
    mk('~' + metrics.weeklyUsers.toLocaleString(), t('wuStatWeekly'));
  }
  if (Array.isArray(metrics.countries) && metrics.countries.length) {
    mk(metrics.countries.length + '+', t('wuStatCountries'));
  }
  if (Array.isArray(metrics.platforms) && metrics.platforms.length) {
    mk('4', t('wuStatStores'));
  }
  if (!rendered) { band.hidden = true; return; }
  band.hidden = false;

  // Country chips — flag image (flagcdn) + ISO code; img removed on error
  const cc = $('country-chips');
  cc.innerHTML = '';
  for (const code of (metrics.countries || [])) {
    const chip = document.createElement('span');
    chip.className = 'flag-chip';
    const img = document.createElement('img');
    img.src = `https://flagcdn.com/w40/${code.toLowerCase()}.png`;
    img.alt = '';
    img.loading = 'lazy';
    img.onerror = () => img.remove();
    const label = document.createElement('b');
    label.textContent = code;
    chip.appendChild(img);
    chip.appendChild(label);
    cc.appendChild(chip);
  }

  // Platform chips
  const oc = $('os-chips');
  oc.innerHTML = '';
  for (const name of (metrics.platforms || [])) {
    const chip = document.createElement('span');
    chip.className = 'os-chip';
    chip.textContent = name;
    oc.appendChild(chip);
  }
  if (metrics.osNote) {
    $('os-note').textContent = metrics.osNote;
    $('os-note').hidden = false;
  }
  if (metrics.asOf) {
    $('metrics-asof-band').textContent = t('metricsAsOf', [metrics.asOf]);
    $('metrics-asof-band').hidden = false;
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  const uiLang = (chrome.i18n.getUILanguage() || 'en').toLowerCase();
  document.documentElement.lang = uiLang;
  document.documentElement.dir = uiLang.startsWith('ar') ? 'rtl' : 'ltr';

  const manifest = chrome.runtime.getManifest();
  $('hero-icon').src = chrome.runtime.getURL('src/icons/IconeON-128.png');
  $('version-label').textContent = 'v' + manifest.version;

  const data = await chrome.storage.local.get(['onboardingCompleted', 'lastSeenVersion', 'blockStats', 'reviewCtaDismissed', 'telemetryConsent']);
  const firstRun = !data.onboardingCompleted;

  // Telemetry consent — first run only, never re-asked once decided
  if (firstRun && data.telemetryConsent === undefined) {
    $('consent-section').hidden = false;
    $('consent-yes').addEventListener('click', async () => {
      await chrome.storage.local.set({ telemetryConsent: true });
      $('consent-section').hidden = true;
      trackEvent('telemetry_consent_granted');
    });
    $('consent-no').addEventListener('click', async () => {
      await chrome.storage.local.set({ telemetryConsent: false });
      $('consent-section').hidden = true;
      trackEvent('telemetry_consent_declined');
    });
  }
  const hasUpdate = data.lastSeenVersion !== manifest.version;
  const mode = firstRun ? 'onboarding' : 'whatsnew';

  if (mode === 'onboarding') {
    $('page-title').textContent = t('obWelcomeTitle');
    $('page-subtitle').textContent = t('obWelcomeSub');
    $('onboarding-section').hidden = false;
  } else {
    $('page-title').textContent = t('wnTitle', [manifest.version]);
    $('page-subtitle').textContent = hasUpdate ? t('wnSubtitleUpdate') : t('wnSubtitleManual');
    $('whatsnew-section').hidden = false;
    const notes = await fetchJson('release-notes.json');
    renderReleaseNotes(notes, uiLang === 'pt-br' ? 'pt_BR' : uiLang.split('-')[0], manifest.version);
  }

  const metrics = await fetchJson('metrics.json');
  if (mode === 'whatsnew') {
    $('softonic-card').hidden = false;
    renderCommunityBand(metrics);
  }
  renderYourStats(data.blockStats);
  renderGlobalStats(metrics);

  // Review CTA: hidden if dismissed; secondary on first run (no value yet)
  if (!data.reviewCtaDismissed && $('stats-section').hidden === false) {
    $('review-section').hidden = false;
  } else if (!data.reviewCtaDismissed && mode === 'whatsnew' && hasUpdate) {
    $('review-section').hidden = false;
  }
  $('review-link').href = STORE_REVIEW_URLS[detectStore()];

  // Creator links + feedback: mailto carries the running version;
  // review button points at the store the user actually installed from.
  $('email-link').href = 'mailto:andredev33@gmail.com';
  $('feedback-email').href =
    'mailto:andredev33@gmail.com?subject=' +
    encodeURIComponent(`DevTools Enabler feedback — v${manifest.version}`);
  $('feedback-review').href = STORE_REVIEW_URLS[detectStore()];
  $('review-link').addEventListener('click', () => {
    trackEvent('review_cta_clicked');
    chrome.storage.local.set({ reviewCtaDismissed: true });
  });
  $('review-later').addEventListener('click', () => {
    $('review-section').hidden = true;
    chrome.storage.local.set({ reviewCtaDismissed: true });
    trackEvent('page_dismissed');
  });

  // Mark seen + telemetry
  await chrome.storage.local.set({ onboardingCompleted: true, lastSeenVersion: manifest.version });
  trackEvent(mode === 'onboarding' ? 'onboarding_shown' : 'whats_new_viewed');
});
