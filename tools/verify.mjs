import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const { messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const calc = createRequire(import.meta.url)('../calc.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A)-class VN-only vi + en languages, complete labels and primary language fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'vi']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], lang + ' ' + field);
  }
  assert.equal(detectLanguage(['vi-VN', 'en-US']), 'vi');
  assert.equal(detectLanguage(['en-GB', 'vi']), 'en');
  assert.equal(detectLanguage(['zh-TW', 'vi']), 'en');
  assert.equal(detectLanguage(['pl-PL', 'vi']), 'en');
  assert.equal(detectLanguage([], 'vi'), 'vi');
});

test('Vietnam PIT calculation engine: SHUI caps, bonus exemption, lump-sum spike vs split & annual settlement', () => {
  // 2026 SHUI check: at 60M salary, BHXH+BHYT capped at 50.6M (9.5% = 4,807,000), BHTN at 60M (1% = 600,000) -> 5,407,000
  const shui60 = calc.computeMonthlyShui(60_000_000, 'pit2026');
  assert.equal(shui60.bhxh, Math.round(50_600_000 * 0.08));
  assert.equal(shui60.bhyt, Math.round(50_600_000 * 0.015));
  assert.equal(shui60.bhtn, 600_000);
  assert.equal(shui60.total, 5_407_000);

  // Zero bonus edge case
  const zero = calc.analyzeBonusTax({ monthlySalary: 25_000_000, tetBonus: 0, dependents: 0, splitMonths: 2, taxRule: 'pit2026' });
  assert.equal(zero.lump.bonusPit, 0);
  assert.equal(zero.lump.bonusNet, 0);
  assert.equal(zero.annual.overWithheldRefund, 0);
  assert.equal(zero.status, 'zero');

  // Lump-sum spike vs 2-month split vs annual settlement (2026 5-tier model)
  // Salary 25M, Bonus 50M (2x), 0 dependents:
  // SHUI = 2.625M; family ded = 15.5M -> regular taxable = 6.875M (5% bracket)
  // Lump sum month taxable = 56.875M (hits 20% bracket!)
  const spike26 = calc.analyzeBonusTax({ monthlySalary: 25_000_000, tetBonus: 50_000_000, dependents: 0, splitMonths: 2, taxRule: 'pit2026' });
  assert.equal(spike26.regular.topRate, 0.05);
  assert.equal(spike26.lump.topRate, 0.20);
  assert.equal(spike26.status, 'spike');
  assert.ok(spike26.split.bonusPit < spike26.lump.bonusPit, 'Splitting across 2 months lowers immediate PIT');
  assert.ok(spike26.annual.bonusPit <= spike26.split.bonusPit, 'Annual settlement PIT <= split PIT');
  assert.ok(spike26.annual.overWithheldRefund > 0, 'Refund expected at annual finalization');

  // Unused monthly deduction offset in annual settlement:
  // Salary 15M, 0 dependents (2026): 15M - 1.575M - 15.5M = -2.075M/mo unused deduction -> -24.9M/yr!
  // 25M Tet bonus lump sum triggers 1.7925M PIT in bonus month, but annual taxable is only 100,000 VND (5,000 VND PIT)!
  const lowSal = calc.analyzeBonusTax({ monthlySalary: 15_000_000, tetBonus: 25_000_000, dependents: 0, splitMonths: 2, taxRule: 'pit2026' });
  assert.ok(lowSal.lump.bonusPit > 1_700_000);
  assert.equal(lowSal.annual.bonusPit, 5_000);
  assert.ok(lowSal.annual.overWithheldRefund > 1_700_000);

  // 2025 7-tier baseline check (personal 11M, dependent 4.4M)
  const r25 = calc.analyzeBonusTax({ monthlySalary: 25_000_000, tetBonus: 25_000_000, dependents: 1, splitMonths: 3, taxRule: 'pit2025' });
  assert.ok(r25.lump.bonusPit > spike26.regular.pit);
  assert.ok(r25.split.bonusPit <= r25.lump.bonusPit);
  assert.ok(r25.annual.bonusPit <= r25.split.bonusPit);
});

test('one portable file with same version, full license, and dual-link whitelist', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.match(read('version.js').trim(), /^const RELEASE = 'v(?:\d{3}|[1-9]\d{3,})';$/);
  assert.ok(html.includes(read('version.js').trim()));
  const stripped = html
    .replace(/<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer" data-text="moreApps">[^<]*<\/a>/g, '')
    .replace(/<a id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"]*" target="_blank" rel="noopener noreferrer" data-text="feedback">[^<]*<\/a>/g, '');
  assert.doesNotMatch(stripped, /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=vn-tet-bonus&amp;lang=en"/);
  assert.match(read('index.html'), /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="share"[\s\S]*?id="moreApps"[\s\S]*?<\/dialog>/);
  assert.doesNotMatch(read('index.html').replace(/<dialog\b[\s\S]*?<\/dialog>/, ''), /id="moreApps"|id="share"|https:\/\/peterkuo\.github\.io\/webApps\//);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline\.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), { document: {
    addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
    getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
  } });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true, window: { caches: {} }, navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: { match: async (url, options) => {
        assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
        return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
      } },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = { registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting() {}, clients: { claim() {} } };
  runInNewContext(read('sw.js'), { self, Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); } });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and reloads only when dialog is open', async () => {
  for (const dialogOpen of [true, false]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = { update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} } };
    const document = { documentElement: { lang: 'en' }, visibilityState: 'visible',
      getElementById: id => elements[id],
      querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: dialogOpen } : null };
    const active = { postMessage(message, [port]) {
      assert.equal(message, 'check-and-update');
      checks++;
      port.postMessage(10);
    } };
    const navigator = { standalone: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } };
    runInNewContext(read('site.js'), { document, navigator, messages, RELEASE: 'v009',
      matchLanguage: () => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ } });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.en.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, dialogOpen ? 1 : 0);
    assert.equal(elements.updateStatus.textContent, messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names cover all 18 languages', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.deepEqual(Object.keys(names).sort(),
    'en zh-TW zh-CN ja ko es pt fr de it ru tr ar hi bn id vi th'.split(' ').sort());
  validateDirectoryNames(names, 'vn-tet-bonus');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), { self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); } });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=vi'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/vn-tet-bonus/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=vi&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/vn-tet-bonus/');
    assert.equal(u.searchParams.get('t'), 'vn-tet-bonus');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///vn-tet-bonus/index.html', 'http://localhost/vn-tet-bonus/',
    'https://example.org/vn-tet-bonus/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
        'pastLoading', 'pastEmpty', 'pastUnavailable']) assert.ok(t[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|indexedDB|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/localStorage\.\w+\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:vn-tet-bonus:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html + 'fetch(url)', version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html + 'localStorage.clear()', version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});

test('single-engine calculator-kit adapter matches independent oracle dataset and invariants', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  const desc = JSON.parse(read('tools/calculator-kit/descriptor.json'));
  assert.equal(oracleDoc.appId, 'vn-tet-bonus');
  assert.equal(calc.LAW_META.reviewDue, desc.LAW_META.reviewDue);
  assert.equal(calc.LAW_META.region, 'VN');
  for (const oc of oracleDoc.cases) {
    const taxRule = oc.ruleVersion === 'vn-2025' ? 'pit2025' : 'pit2026';
    const res = calc.analyzeBonusTax({
      monthlySalary: Number(oc.input.monthlySalary),
      tetBonus: Number(oc.input.tetBonus),
      dependents: Number(oc.input.dependents),
      splitMonths: Number(oc.input.splitMonths),
      taxRule
    });
    assert.equal(res.bonusBhxh, 0, oc.id + ' bonusBhxh');
    assert.equal(res.lump.bonusNet + res.lump.bonusPit, res.config.tetBonus, oc.id + ' lump conservation');
    assert.equal(res.split.bonusNet + res.split.bonusPit, res.config.tetBonus, oc.id + ' split conservation');
    assert.equal(res.annual.bonusNet + res.annual.bonusPit, res.config.tetBonus, oc.id + ' annual conservation');
    const flat = {
      tetBonusOut: String(res.config.tetBonus),
      bonusBhxh: String(res.bonusBhxh),
      bhxh: String(res.shui.bhxh),
      bhyt: String(res.shui.bhyt),
      bhtn: String(res.shui.bhtn),
      shuiTotal: String(res.shui.total),
      familyDed: String(res.familyDed),
      regularTaxable: String(res.regular.taxable),
      regularPit: String(res.regular.pit),
      regularTopRateBps: String(Math.round(res.regular.topRate * 10000)),
      lumpTaxable: String(res.lump.taxable),
      lumpMonthPit: String(res.lump.monthPit),
      lumpBonusPit: String(res.lump.bonusPit),
      lumpBonusNet: String(res.lump.bonusNet),
      lumpTopRateBps: String(Math.round(res.lump.topRate * 10000)),
      splitBonusPit: String(res.split.bonusPit),
      splitBonusNet: String(res.split.bonusNet),
      splitSavedVsLump: String(res.split.savedVsLump),
      annualBonusPit: String(res.annual.bonusPit),
      annualBonusNet: String(res.annual.bonusNet),
      annualOverWithheldRefund: String(res.annual.overWithheldRefund),
      isZeroTax: res.status === 'zero',
      isBracketJump: res.lump.topRate > res.regular.topRate,
      isSpike: res.status === 'spike'
    };
    for (const [k, v] of Object.entries(oc.expected)) {
      assert.deepEqual(flat[k], v, `${oc.id}.${k}`);
    }
  }
});

test('progressivePit and computeMonthlyShui compatibility exports stay exact', () => {
  assert.deepEqual(calc.progressivePit(0, 'pit2026'), { tax: 0, topRate: 0 });
  assert.deepEqual(calc.progressivePit(10_000_000, 'pit2026'), { tax: 500_000, topRate: 0.05 });
  assert.deepEqual(calc.progressivePit(22_400_000, 'pit2026'), { tax: 1_740_000, topRate: 0.1 });
  assert.deepEqual(calc.progressivePit(5_000_000, 'pit2025'), { tax: 250_000, topRate: 0.05 });
  assert.equal(calc.computeMonthlyShui(500_000, 'pit2026').total, 52_500);
  assert.equal(calc.computeMonthlyShui(50_600_000, 'pit2026').bhxh, 4_048_000);
  assert.equal(calc.computeMonthlyShui(106_200_000, 'pit2026').bhtn, 1_062_000);
});

test('vn-tet-bonus.state.v1 storage format preserves data across normalize and rollback', () => {
  const savedV1 = { schemaVersion: 1, monthlySalary: 30_000_000, tetBonus: 45_000_000, dependents: 2, splitMonths: 3, taxRule: 'pit2025' };
  const loaded = calc.normalizeConfig(savedV1);
  assert.deepEqual(loaded, { monthlySalary: 30_000_000, tetBonus: 45_000_000, dependents: 2, splitMonths: 3, taxRule: 'pit2025' });
  const roundTripped = calc.normalizeConfig(JSON.parse(JSON.stringify({ ...loaded, schemaVersion: 1 })));
  assert.deepEqual(roundTripped, loaded);
  const corrupt = calc.normalizeConfig({ monthlySalary: NaN, tetBonus: -50, dependents: 99, splitMonths: 9, taxRule: 'bad' });
  assert.deepEqual(corrupt, { monthlySalary: 25_000_000, tetBonus: 0, dependents: 10, splitMonths: 4, taxRule: 'pit2026' });
});
