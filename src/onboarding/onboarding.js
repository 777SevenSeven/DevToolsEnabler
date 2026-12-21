// Lifecycle page — onboarding (first install) / what's-new (update).
// Mode is decided from storage state; the page itself marks itself seen.

const STORE_REVIEW_URLS = {
  chrome: 'https://chromewebstore.google.com/detail/devtools-enabler/pbnlbadpeblgajhidiopfbfpmkegamfh',
  edge: 'https://microsoftedge.microsoft.com/addons/detail/jjfdmnfhlchaonocgedoalbppkankcca',
  // AMO has a dedicated reviews page — lands the user right on the reviews
  firefox: 'https://addons.mozilla.org/firefox/addon/devtools-enabler/reviews/'
};

const $ = (id) => document.getElementById(id);
const t = (key, subs) => chrome.i18n.getMessage(key, subs || []);

// chrome.* sendMessage returns a Promise in Chromium but may return
// undefined in some Firefox contexts — never call .catch on it blindly.
function trackEvent(event, props) {
  try {
    const p = chrome.runtime.sendMessage({ action: 'TRACK_EVENT', event, props: props || null });
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } catch (e) {}
}

// Store detection — which store the user installed from, so review CTAs land
// on the right one. Firefox exposes getBrowserInfo (authoritative); Chromium
// has no API, so UA sniffing (Edg/ → Edge, else Chrome Web Store).
async function detectStore() {
  try {
    if (typeof browser !== 'undefined' && browser.runtime && browser.runtime.getBrowserInfo) {
      const info = await browser.runtime.getBrowserInfo();
      if (/firefox/i.test(info.name)) return 'firefox';
    }
  } catch (e) {}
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
  const versions = Object.keys(notes || {}).sort().reverse();
  if (!versions.length) { $('wn-empty').hidden = false; return; }
  for (const target of versions) {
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
    box.className = 'release-entry' + (target === version ? ' current' : '');
    const ver = document.createElement('div');
    ver.className = 'ver';
    let label = 'v' + target;
    if (target === version) label += ' — ' + t('wuCurrentVersion');
    if (entry.date) {
      try {
        label += ' · ' + new Date(entry.date + 'T00:00:00')
          .toLocaleDateString(lang.replace('_', '-'), { day: 'numeric', month: 'short', year: 'numeric' });
      } catch (e) {}
    }
    ver.textContent = label;
    box.appendChild(ver);
    const groupLabels = {
      added: t('rnAdded'), fixed: t('rnFixed'),
      changed: t('rnChanged'), other: t('rnOther')
    };
    for (const g of order) {
      if (!groups[g]) continue;
      const tag = document.createElement('div');
      tag.className = 'rel-tag rel-' + g;
      tag.textContent = groupLabels[g] || g;
      box.appendChild(tag);
      const ul = document.createElement('ul');
      for (const item of groups[g]) {
        const li = document.createElement('li');
        li.innerHTML = item; // release notes may carry <strong>/<em>/<kbd>
        ul.appendChild(li);
      }
      box.appendChild(ul);
    }
    container.appendChild(box);
  }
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

function flagChip(code) {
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
  return chip;
}

// Brand icons via cdn.simpleicons.org (Windows/ChromeOS have no slug there —
// trademark removals — so Windows uses an inline logo and ChromeOS uses the
// Chrome mark as homage).
const OS_ICONS = { macOS: 'apple', Linux: 'linux', ChromeOS: 'googlechrome' };
const WINDOWS_SVG = 'M3 5.5 10.4 4.3v7.2H3V5.5zM11.6 4.1 21 3v8.5h-9.4V4.1zM3 12.5h7.4v7.2L3 18.5v-6zM11.6 12.5H21V21l-9.4-1.2v-7.3z';

function osChip(name) {
  const chip = document.createElement('span');
  chip.className = 'os-chip';
  chip.title = name;
  if (name === 'Windows') {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', WINDOWS_SVG);
    path.setAttribute('fill', '#00a2ed');
    svg.appendChild(path);
    chip.appendChild(svg);
    return chip;
  }
  const slug = OS_ICONS[name];
  if (slug) {
    const img = document.createElement('img');
    img.src = `https://cdn.simpleicons.org/${slug}?color=8b949e`;
    img.alt = name;
    img.loading = 'lazy';
    img.onerror = () => {
      img.remove();
      chip.classList.add('os-fallback');
      chip.textContent = name;
    };
    chip.appendChild(img);
  } else {
    chip.classList.add('os-fallback');
    chip.textContent = name;
  }
  return chip;
}

// Header homage — country flags + OS icons next to the title (both modes),
// OS group visually separated from the flags.
function renderHeaderChips(metrics) {
  const box = $('header-chips');
  box.innerHTML = '';
  if (!metrics) return;
  for (const code of (metrics.countries || [])) box.appendChild(flagChip(code));
  const osGroup = document.createElement('span');
  osGroup.className = 'os-group';
  for (const name of (metrics.platforms || [])) osGroup.appendChild(osChip(name));
  box.appendChild(osGroup);
  box.hidden = box.children.length === 0;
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
  band.hidden = rendered === 0;
}

document.addEventListener('DOMContentLoaded', async () => {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  // Keys marked data-i18n-html carry safe inline markup (<strong>, <kbd>, <em>)
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    el.innerHTML = t(el.getAttribute('data-i18n-html'));
  });
  const uiLang = (chrome.i18n.getUILanguage() || 'en').toLowerCase();
  document.documentElement.lang = uiLang;
  document.documentElement.dir = uiLang.startsWith('ar') ? 'rtl' : 'ltr';

  const manifest = chrome.runtime.getManifest();
  $('hero-icon').src = chrome.runtime.getURL('src/icons/IconeON-128.png');
  $('version-label').textContent = 'v' + manifest.version;

  const data = await chrome.storage.local.get(['onboardingCompleted', 'lastSeenVersion', 'blockStats', 'reviewCtaDismissed', 'telemetryConsent', 'prevVersionRating']);
  const firstRun = !data.onboardingCompleted;

  // Telemetry consent — shown until the user decides, in BOTH modes.
  // (onboardingCompleted is marked on every load, so gating on firstRun
  // would permanently hide the prompt from anyone who closed the tab early.)
  if (data.telemetryConsent === undefined) {
    $('consent-section').hidden = false;
    const consentDone = (granted) => {
      const box = $('consent-section');
      const actions = box.querySelector('.review-actions');
      if (actions) actions.remove();
      const p = document.createElement('p');
      p.className = 'consent-done' + (granted ? '' : ' muted');
      p.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${granted ? 'M20 6 9 17l-5-5' : 'M18 6 6 18M6 6l12 12'}"/></svg><span></span>`;
      p.querySelector('span').textContent = t(granted ? 'consentDoneYes' : 'consentDoneNo');
      box.appendChild(p);
      setTimeout(() => box.classList.add('consent-bye'), 1100);
      setTimeout(() => { box.hidden = true; }, 1500);
    };
    $('consent-yes').addEventListener('click', async () => {
      await chrome.storage.local.set({ telemetryConsent: true });
      consentDone(true);
      trackEvent('telemetry_consent_granted');
    });
    $('consent-no').addEventListener('click', async () => {
      await chrome.storage.local.set({ telemetryConsent: false });
      consentDone(false);
      trackEvent('telemetry_consent_declined');
    });
  }
  const hasUpdate = data.lastSeenVersion !== manifest.version;
  const mode = firstRun ? 'onboarding' : 'whatsnew';

  if (mode === 'onboarding') {
    $('page-title').textContent = t('obWelcomeTitle');
    $('page-subtitle').innerHTML = t('obWelcomeSub');
    $('onboarding-section').hidden = false;
    // First run is about getting to first value — creator links and feedback
    // CTAs only make sense for returning users (what's-new mode).
    $('connect-section').hidden = true;
    $('feedback-section').hidden = true;
    document.querySelector('.layout').classList.add('solo');
  } else {
    $('page-title').textContent = t('wnTitle', [manifest.version]);
    $('page-subtitle').textContent = hasUpdate ? t('wnSubtitleUpdate') : t('wnSubtitleManual');
    $('whatsnew-section').hidden = false;
    const notes = await fetchJson('release-notes.json');
    renderReleaseNotes(notes, uiLang === 'pt-br' ? 'pt_BR' : uiLang.split('-')[0], manifest.version);
  }

  const metrics = await fetchJson('metrics.json');
  renderHeaderChips(metrics);
  if (mode === 'whatsnew') {
    renderCommunityBand(metrics);
  }
  renderYourStats(data.blockStats);
  renderGlobalStats(metrics);

  // Star-rating widget — what's-new mode targets updaters ("used the old
  // version?"). The rating is private feedback for the developer: hover
  // previews the candidate rating, click commits it (full yellow = committed,
  // re-clicking any star changes it) and persists it.
  if (mode === 'whatsnew') {
    const rateCard = $('rate-card');
    const stars = Array.from(rateCard.querySelectorAll('.rate-star'));
    const thanks = $('rate-thanks');
    const rateDesc = $('rate-desc');
    const storeLink = $('rate-store');
    storeLink.href = STORE_REVIEW_URLS[await detectStore()];
    const svgs = stars.map(s => s.querySelector('svg'));
    let selected = typeof data.prevVersionRating === 'number' ? data.prevVersionRating : 0;

    const paintCommitted = () => svgs.forEach((s, i) => {
      s.classList.toggle('lit', i < selected);
    });
    const resetStars = () => svgs.forEach(s => s.classList.remove('lit', 'pv-up', 'pv-down'));
    paintCommitted();
    thanks.hidden = selected === 0;
    rateDesc.hidden = selected > 0;
    if (selected) rateCard.classList.add('rated');

    rateCard.addEventListener('mouseleave', () => { resetStars(); paintCommitted(); });
    stars.forEach((btn, i) => {
      btn.addEventListener('mouseenter', () => {
        resetStars();
        const n = i + 1;
        svgs.forEach((s, j) => {
          if (j >= n) return;
          if (n > selected) {
            // Preview above the committed rating: kept stars stay lit,
            // the new ones glow an even darker/stronger yellow.
            if (j < selected) s.classList.add('lit');
            else s.classList.add('pv-up');
          } else {
            // Preview at/below the committed rating: fainter fill.
            s.classList.add('pv-down');
          }
        });
      });
      btn.addEventListener('click', async () => {
        const n = i + 1;
        if (n === selected) return;
        selected = n;
        resetStars();
        paintCommitted();
        thanks.hidden = false;
        rateDesc.hidden = true;
        rateCard.classList.add('rated');
        await chrome.storage.local.set({ prevVersionRating: selected });
        trackEvent('prev_version_rating', { n: selected });
      });
    });
    storeLink.addEventListener('click', () => trackEvent('review_cta_clicked'));
    rateCard.hidden = false;
  }

  // Creator links + feedback: the feedback CTA deep-links to the review
  // surface of the store the user actually installed from.
  $('email-link').href = 'mailto:andredev33@gmail.com';
  const storeLink = $('feedback-store');
  storeLink.href = STORE_REVIEW_URLS[await detectStore()];
  storeLink.addEventListener('click', () => trackEvent('review_cta_clicked'));

  // Click telemetry: store chips + creator links, so the dev sees which
  // channels actually drive engagement.
  document.querySelectorAll('.store-chip[data-store]').forEach(a => {
    a.addEventListener('click', () => trackEvent('store_chip_clicked', { s: a.dataset.store }));
  });
  document.querySelectorAll('.link-chip[data-channel]').forEach(a => {
    a.addEventListener('click', () => trackEvent('creator_link_clicked', { s: a.dataset.channel }));
  });

  // Mark seen + telemetry
  await chrome.storage.local.set({ onboardingCompleted: true, lastSeenVersion: manifest.version });
  trackEvent(mode === 'onboarding' ? 'onboarding_shown' : 'whats_new_viewed');
});
