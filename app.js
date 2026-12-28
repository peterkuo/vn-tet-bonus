'use strict';

const el = id => document.getElementById(id);
const storageKey = 'vn-tet-bonus.language';
const stateKey = 'vn-tet-bonus.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  monthlySalary: 25_000_000,
  tetBonus: 25_000_000,
  dependents: 0,
  splitMonths: 2,
  taxRule: 'pit2026'
});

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
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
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

function formatVnd(amount) {
  const n = Math.round(amount);
  const abs = Math.abs(n);
  const sign = n < 0 ? '−' : '';
  if (abs >= 1_000_000) {
    const m = abs / 1_000_000;
    const str = Number.isInteger(m) ? String(m) : m.toFixed(6).replace(/\.?0+$/, '');
    return sign + str + (currentLang() === 'vi' ? 'tr ₫' : 'M ₫');
  }
  return sign + abs.toLocaleString('en-US') + ' ₫';
}

function formatVndExact(amount) {
  const n = Math.round(amount);
  const sign = n < 0 ? '−' : '';
  return sign + Math.abs(n).toLocaleString('en-US') + ' ₫';
}

function updateLawNotice() {
  const banner = el('lawWarning');
  banner.hidden = !needsLawReview();
  banner.textContent = currentLang() === 'en'
    ? 'Review due. Check the latest official guidance before using these estimates.'
    : 'Đã đến hạn rà soát. Hãy kiểm tra thông báo chính thức mới nhất trước khi dùng kết quả.';
  for (const node of document.querySelectorAll('.law-source')) {
    node.textContent = LAW_META.taxYear + ' · ' + LAW_META.authority;
    node.title = LAW_META.officialUrl;
  }
}
document.addEventListener('visibilitychange', updateLawNotice);
window.addEventListener('pageshow', updateLawNotice);

function translate() {
  updateLawNotice();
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
    const params = new URLSearchParams({ app: 'vn-tet-bonus', v: ver, lang: code });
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

function renderChart(res) {
  const svg = el('taxSvg');
  if (!svg) return;
  const t = messages[currentLang()];
  const W = 640;
  const H = 198;
  const pad = { top: 20, right: 18, bottom: 18, left: 164 };
  const barAreaW = W - pad.left - pad.right;
  const bonus = Math.max(1, res.config.tetBonus);

  const rows = [
    { label: t.rowLump, net: res.lump.bonusNet, pit: res.lump.bonusPit },
    { label: t.rowSplit.replace('{k}', String(res.split.months)), net: res.split.bonusNet, pit: res.split.bonusPit },
    { label: t.rowAnnual, net: res.annual.bonusNet, pit: res.annual.bonusPit }
  ];

  const nodes = [];
  const rowH = 34;
  const gap = 18;

  rows.forEach((row, idx) => {
    const y = pad.top + idx * (rowH + gap);
    nodes.push(svgEl('text', {
      x: pad.left - 10,
      y: y + rowH / 2 + 4,
      'text-anchor': 'end',
      fill: '#252f28',
      'font-size': 12.5,
      'font-weight': 600
    }, row.label));

    const netW = res.config.tetBonus > 0 ? Math.max(0, (row.net / bonus) * barAreaW) : 0;
    const pitW = res.config.tetBonus > 0 ? Math.max(0, (row.pit / bonus) * barAreaW) : 0;

    // Background track
    nodes.push(svgEl('rect', {
      x: pad.left, y, width: barAreaW, height: rowH, rx: 7,
      fill: '#ebe8dd'
    }));

    if (res.config.tetBonus > 0) {
      if (netW > 0.5) {
        nodes.push(svgEl('rect', {
          x: pad.left, y, width: netW, height: rowH, rx: 7,
          fill: '#2f5746'
        }));
      }
      if (pitW > 0.5) {
        nodes.push(svgEl('rect', {
          x: pad.left + netW, y, width: pitW, height: rowH, rx: 4,
          fill: '#c56a52'
        }));
      }
    }

    // Value label inside or right of bar
    const netLabel = formatVnd(row.net);
    const pitLabel = row.pit > 0 ? ` (−${formatVnd(row.pit)})` : '';
    const fullText = netLabel + pitLabel;
    const inside = netW > 130;
    nodes.push(svgEl('text', {
      x: inside ? pad.left + 10 : pad.left + Math.min(barAreaW - 6, netW + 8),
      y: y + rowH / 2 + 4,
      'text-anchor': 'start',
      fill: inside ? '#fffef9' : '#252f28',
      'font-size': 11.5,
      'font-weight': 700
    }, fullText));
  });

  svg.replaceChildren(...nodes);
}

function validateAmounts() {
  const bad = document.querySelector('input[type=number]:invalid');
  const error = el('entryError');
  error.hidden = !bad;
  document.querySelector('.hero-card').hidden = !!bad;
  document.querySelector('.chart-card').hidden = !!bad;
  el('copySummary').disabled = !!bad;

  if (bad) {
    const label = document.querySelector('label[for="' + bad.id + '"]');
    error.textContent = (label?.textContent || bad.id) + ' · ' + bad.min + '–' + bad.max;
  }
}

function render() {
  const t = messages[currentLang()];
  const res = analyzeBonusTax(state);
  state = res.config;

  // Hero card
  const pill = el('statusPill');
  pill.dataset.status = res.status;
  if (res.status === 'zero') {
    pill.textContent = t.statusZero;
  } else if (res.status === 'low') {
    pill.textContent = t.statusLow;
  } else {
    pill.textContent = t.statusSpike
      .replace('{r1}', String(Math.round(res.regular.topRate * 100)))
      .replace('{r2}', String(Math.round(res.lump.topRate * 100)));
  }

  el('netBonusValue').textContent = formatVnd(res.lump.bonusNet);
  el('effRateLine').textContent = t.effRateLine
    .replace('{pit}', formatVnd(res.lump.bonusPit))
    .replace('{pct}', (res.lump.effectiveRate * 100).toFixed(1))
    .replace('{rate}', String(Math.round(res.lump.topRate * 100)));

  el('refundDiffValue').textContent = res.annual.overWithheldRefund > 0
    ? '+' + formatVnd(res.annual.overWithheldRefund)
    : formatVnd(0);

  // Sync pressed buttons
  for (const btn of document.querySelectorAll('[data-split]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.split) === state.splitMonths));
  }
  for (const btn of document.querySelectorAll('[data-dep]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.dep) === state.dependents));
  }
  for (const btn of document.querySelectorAll('[data-tax-rule]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.taxRule === state.taxRule));
  }
  for (const btn of document.querySelectorAll('[data-mult]')) {
    const targetBonus = Math.round(state.monthlySalary * Number(btn.dataset.mult));
    btn.setAttribute('aria-pressed', String(state.tetBonus === targetBonus));
  }

  // Sync numeric inputs (without clobbering active typing)
  const salM = +(state.monthlySalary / 1_000_000).toFixed(6);
  const bonM = +(state.tetBonus / 1_000_000).toFixed(6);
  const salIn = el('salary');
  if (document.activeElement !== salIn) salIn.value = String(salM);
  const slider = el('salaryRange');
  const bounds = sliderBounds(salM);
  slider.min = String(bounds.min + 1);
  slider.max = String(Math.max(Number(slider.max), bounds.max));
  slider.value = String(salM);
  const bonIn = el('bonus');
  if (document.activeElement !== bonIn) bonIn.value = String(bonM);

  el('shuiSub').textContent = t.shuiSub
    .replace('{shui}', formatVnd(res.shui.total))
    .replace('{pit}', formatVnd(res.regular.pit));

  // Breakdown cells
  el('bdLumpNet').textContent = formatVnd(res.lump.bonusNet);
  el('bdLumpPit').textContent = '−' + formatVnd(res.lump.bonusPit);
  el('bdSplitSave').textContent = res.split.savedVsLump > 0 ? '+' + formatVnd(res.split.savedVsLump) : formatVnd(0);
  el('bdRefund').textContent = res.annual.overWithheldRefund > 0 ? '+' + formatVnd(res.annual.overWithheldRefund) : formatVnd(0);

  renderChart(res);
  validateAmounts();
}

// Event wiring
function updateSalaryM(millions) {
  state = normalizeConfig({ ...state, monthlySalary: Math.round(millions * 1_000_000) });
  saveState();
  render();
}

function updateBonusM(millions) {
  state = normalizeConfig({ ...state, tetBonus: Math.round(millions * 1_000_000) });
  saveState();
  render();
}

el('salaryDown').onclick = () => updateSalaryM(Math.max(1, state.monthlySalary / 1_000_000 - 5));
el('salaryUp').onclick = () => updateSalaryM(Math.min(500, state.monthlySalary / 1_000_000 + 5));
el('salary').oninput = () => {
  if (!el('salary').validity.valid) return validateAmounts();
  const v = Number(el('salary').value);
  if (Number.isFinite(v) && v >= 1) updateSalaryM(v);
};
el('salaryRange').oninput = () => updateSalaryM(Number(el('salaryRange').value));

el('bonusDown').onclick = () => updateBonusM(Math.max(0, state.tetBonus / 1_000_000 - 5));
el('bonusUp').onclick = () => updateBonusM(Math.min(1500, state.tetBonus / 1_000_000 + 5));
el('bonus').oninput = () => {
  if (!el('bonus').validity.valid) return validateAmounts();
  const v = Number(el('bonus').value);
  if (Number.isFinite(v) && v >= 0) updateBonusM(v);
};

for (const btn of document.querySelectorAll('[data-mult]')) {
  btn.onclick = () => {
    const mult = Number(btn.dataset.mult);
    state = normalizeConfig({ ...state, tetBonus: Math.round(state.monthlySalary * mult) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-dep]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, dependents: Number(btn.dataset.dep) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-split]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, splitMonths: Number(btn.dataset.split) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-tax-rule]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, taxRule: btn.dataset.taxRule });
    saveState();
    render();
  };
}

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = analyzeBonusTax(state);
  const text = t.summaryTemplate
    .replace('{rule}', state.taxRule === 'pit2025' ? '2025' : '2026')
    .replace('{salary}', formatVndExact(state.monthlySalary))
    .replace('{bonus}', formatVndExact(state.tetBonus))
    .replace('{dep}', String(state.dependents))
    .replace('{lumpNet}', formatVndExact(res.lump.bonusNet))
    .replace('{lumpPit}', formatVndExact(res.lump.bonusPit))
    .replace('{pct}', (res.lump.effectiveRate * 100).toFixed(1))
    .replace('{k}', String(res.split.months))
    .replace('{splitNet}', formatVndExact(res.split.bonusNet))
    .replace('{saved}', formatVndExact(res.split.savedVsLump))
    .replace('{annualNet}', formatVndExact(res.annual.bonusNet))
    .replace('{refund}', formatVndExact(res.annual.overWithheldRefund));

  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
      return;
    }
    showToast(t.copyFallback);
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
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
