'use strict';

const el = id => document.getElementById(id);
const storageKey = 'ch-rent-ref.language';
const stateKey = 'ch-rent-ref.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_CONFIG);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_CONFIG);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_CONFIG);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatChf(amount, signed = false) {
  const abs = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  if (!signed) return 'CHF ' + abs;
  if (amount < -0.005) return '−CHF ' + abs;
  if (amount > 0.005) return '+CHF ' + abs;
  return 'CHF 0.00';
}

function formatPct(pct, signed = true) {
  const abs = Math.abs(pct).toFixed(2) + '%';
  if (!signed) return abs;
  if (pct < -0.005) return '−' + abs;
  if (pct > 0.005) return '+' + abs;
  return '0.00%';
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'ch-rent-ref', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderImpactSvg(result, t) {
  const svg = el('impactSvg');
  if (!svg) return;
  const W = 640;
  const H = 132;
  const labelW = 148;
  const rightPad = 92;
  const plotW = W - labelW - rightPad;
  const maxAbs = Math.max(4, Math.abs(result.interestPct), Math.abs(result.cpiSharePct + result.costPct), Math.abs(result.totalPct)) * 1.15;
  const zeroX = labelW + plotW / 2;
  const scale = (plotW / 2) / maxAbs;

  const nodes = [];
  // Zero vertical baseline
  nodes.push(svgEl('line', {
    x1: zeroX, y1: 12, x2: zeroX, y2: H - 12,
    stroke: '#c6c3b6', 'stroke-width': 1.5, 'stroke-dasharray': '3 3'
  }));

  const rows = [
    {
      label: t.chartLegendInterest,
      pct: result.interestPct,
      y: 22,
      color: result.interestPct < 0 ? '#2f5746' : '#a63429'
    },
    {
      label: t.chartLegendOffsets,
      pct: result.cpiSharePct + result.costPct,
      y: 56,
      color: '#9a5b13'
    },
    {
      label: t.chartLegendNet,
      pct: result.totalPct,
      y: 90,
      color: result.totalPct < -0.05 ? '#2f5746' : result.totalPct > 0.05 ? '#a63429' : '#58635c'
    }
  ];

  for (const row of rows) {
    nodes.push(svgEl('text', {
      x: 12, y: row.y + 15,
      fill: '#58635c', 'font-size': 12, 'font-weight': 600
    }, row.label));

    nodes.push(svgEl('rect', {
      x: labelW, y: row.y, width: plotW, height: 22, rx: 6,
      fill: '#ebe8dd'
    }));

    const barW = Math.max(row.pct === 0 ? 2 : 4, Math.abs(row.pct) * scale);
    const barX = row.pct < 0 ? zeroX - barW : zeroX;
    nodes.push(svgEl('rect', {
      x: barX, y: row.y, width: barW, height: 22, rx: 6,
      fill: row.color
    }));

    nodes.push(svgEl('text', {
      x: W - 12, y: row.y + 15,
      'text-anchor': 'end', fill: '#222a26', 'font-size': 12, 'font-weight': 700
    }, formatPct(row.pct)));
  }

  svg.replaceChildren(...nodes);
}

function renderLadder(result, t) {
  const list = el('ladderList');
  if (!list) return;
  const rows = buildRateLadder(state);
  const buttons = rows.map(row => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ladder-row';
    btn.dataset.rate = row.rate.toFixed(2);
    btn.setAttribute('aria-pressed', String(row.isSelected));

    const head = document.createElement('strong');
    head.textContent = row.rate.toFixed(2) + '%' + (row.isCurrentBwo ? ' · BWO' : '');
    const sub = document.createElement('small');
    sub.textContent = formatChf(row.deltaMonthly, true) + ' ' + t.perMonth + ' · ' + formatChf(row.newNetRent);
    btn.append(head, sub);
    btn.onclick = () => {
      state = normalizeConfig({ ...state, newRate: row.rate });
      saveState();
      render();
    };
    return btn;
  });
  list.replaceChildren(...buttons);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const result = calculateRentAdjustment(state);
  state = result.config;

  const pill = el('statusPill');
  const statusMap = {
    reduction: t.statusReduction,
    increase: t.statusIncrease,
    neutral: t.statusNeutral
  };
  pill.dataset.status = result.status;
  pill.textContent = statusMap[result.status];

  el('monthlyDelta').textContent = formatChf(result.deltaMonthly, true) + ' ' + t.perMonth;
  const yrRounded = (result.deltaAnnual < -0.5 ? '−' : result.deltaAnnual > 0.5 ? '+' : '') +
    'CHF ' + Math.round(Math.abs(result.deltaAnnual)).toLocaleString('en-US');
  el('annualDelta').textContent = `${yrRounded} ${t.perYear} (${formatPct(result.totalPct)})`;
  el('newRentValue').textContent = formatChf(result.newNetRent) + ' ' + t.perMonth;

  // Sync inputs without clobbering active typing
  const syncInput = (id, val) => {
    const node = el(id);
    if (node && document.activeElement !== node) node.value = String(val);
  };
  syncInput('netRent', state.netRent);
  syncInput('oldRate', state.oldRate.toFixed(2));
  syncInput('newRate', state.newRate.toFixed(2));
  syncInput('cpiDelta', state.cpiDeltaPct);
  syncInput('years', state.years);

  el('cpiShareReadout').textContent = `${t.cpiSharePrefix} ${formatPct(result.cpiSharePct)}`;
  el('costTotalReadout').textContent = `${t.costTotalPrefix} ${formatPct(result.costPct)}`;

  for (const btn of document.querySelectorAll('[data-cost-rate]')) {
    const active = Math.abs(Number(btn.dataset.costRate) - state.costAnnualPct) < 0.001;
    btn.setAttribute('aria-pressed', String(active));
  }

  el('bdInterest').textContent = formatPct(result.interestPct);
  el('bdInterestChf').textContent = formatChf(result.interestChf, true);
  el('bdCpi').textContent = formatPct(result.cpiSharePct);
  el('bdCpiChf').textContent = formatChf(result.cpiChf, true);
  el('bdCost').textContent = formatPct(result.costPct);
  el('bdCostChf').textContent = formatChf(result.costChf, true);
  el('bdTotal').textContent = formatPct(result.totalPct);
  el('bdTotal').className = 'num ' + (result.status === 'increase' ? 'danger-text' : 'accent-text');
  el('bdTotalChf').textContent = formatChf(result.deltaMonthly, true);

  renderImpactSvg(result, t);
  renderLadder(result, t);
}

function updateState(patch) {
  state = normalizeConfig({ ...state, ...patch });
  saveState();
  render();
}

// Event wiring
el('rentDown').onclick = () => updateState({ netRent: state.netRent - 100 });
el('rentUp').onclick = () => updateState({ netRent: state.netRent + 100 });
el('netRent').oninput = () => {
  const v = Number(el('netRent').value);
  if (Number.isFinite(v) && v >= 100) updateState({ netRent: v });
};
el('netRent').onblur = () => { el('netRent').value = String(state.netRent); };

el('oldRateDown').onclick = () => updateState({ oldRate: state.oldRate - 0.25 });
el('oldRateUp').onclick = () => updateState({ oldRate: state.oldRate + 0.25 });
el('oldRate').onchange = () => {
  const v = Number(el('oldRate').value);
  if (Number.isFinite(v)) updateState({ oldRate: v });
};
el('oldRate').onblur = () => { el('oldRate').value = state.oldRate.toFixed(2); };

el('newRateDown').onclick = () => updateState({ newRate: state.newRate - 0.25 });
el('newRateUp').onclick = () => updateState({ newRate: state.newRate + 0.25 });
el('newRate').onchange = () => {
  const v = Number(el('newRate').value);
  if (Number.isFinite(v)) updateState({ newRate: v });
};
el('newRate').onblur = () => { el('newRate').value = state.newRate.toFixed(2); };

el('setBwoNow').onclick = () => updateState({ newRate: BWO_CURRENT_RATE });

el('cpiDown').onclick = () => updateState({ cpiDeltaPct: state.cpiDeltaPct - 0.2 });
el('cpiUp').onclick = () => updateState({ cpiDeltaPct: state.cpiDeltaPct + 0.2 });
el('cpiDelta').oninput = () => {
  const v = Number(el('cpiDelta').value);
  if (Number.isFinite(v)) updateState({ cpiDeltaPct: v });
};
el('cpiDelta').onblur = () => { el('cpiDelta').value = String(state.cpiDeltaPct); };

el('yearsDown').onclick = () => updateState({ years: state.years - 0.5 });
el('yearsUp').onclick = () => updateState({ years: state.years + 0.5 });
el('years').oninput = () => {
  const v = Number(el('years').value);
  if (Number.isFinite(v) && v >= 0) updateState({ years: v });
};
el('years').onblur = () => { el('years').value = String(state.years); };

for (const btn of document.querySelectorAll('[data-cost-rate]')) {
  btn.onclick = () => updateState({ costAnnualPct: Number(btn.dataset.costRate) });
}

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = calculateRentAdjustment(state);
  const text = t.summaryTemplate
    .replace('{rent}', res.config.netRent.toFixed(2))
    .replace('{oldRate}', res.config.oldRate.toFixed(2))
    .replace('{newRate}', res.config.newRate.toFixed(2))
    .replace('{intPct}', formatPct(res.interestPct).replace('%', ''))
    .replace('{intChf}', res.interestChf.toFixed(2))
    .replace('{cpiRaw}', res.config.cpiDeltaPct.toFixed(1))
    .replace('{cpiPct}', formatPct(res.cpiSharePct).replace('%', ''))
    .replace('{cpiChf}', res.cpiChf.toFixed(2))
    .replace('{costRate}', res.config.costAnnualPct.toFixed(1))
    .replace('{years}', String(res.config.years))
    .replace('{costPct}', formatPct(res.costPct).replace('%', ''))
    .replace('{costChf}', res.costChf.toFixed(2))
    .replace('{totalPct}', formatPct(res.totalPct).replace('%', ''))
    .replace('{deltaMo}', res.deltaMonthly.toFixed(2))
    .replace('{deltaYr}', res.deltaAnnual.toFixed(0))
    .replace('{newRent}', res.newNetRent.toFixed(2));
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_CONFIG);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
