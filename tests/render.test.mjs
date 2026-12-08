// Boots the real app.js against a minimal fake DOM, walks every route and
// dumps the generated HTML to tests/out/ for structural validation.
// Run: node --test tests/  (MODE=api to simulate a working GitHub API)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const html = fs.readFileSync(path.join(dir, '..', 'index.html'), 'utf8');
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const MODE = process.env.MODE ?? 'offline';
const errors = [];

class ClassList {
  constructor() { this.s = new Set(); }
  add(...c) { c.forEach((x) => this.s.add(x)); }
  remove(...c) { c.forEach((x) => this.s.delete(x)); }
  toggle(c, f) { const on = f ?? !this.s.has(c); on ? this.s.add(c) : this.s.delete(c); return on; }
  contains(c) { return this.s.has(c); }
}
class El {
  constructor(id = '') { this.id = id; this._html = ''; this.classList = new ClassList(); this.dataset = {}; this.attrs = {}; this.listeners = {}; this.hidden = false; this.children = new Map(); this.value = ''; this.checked = false; this.open = false; this.style = { setProperty() {}, cssText: '' }; this.childElementCount = 0; this.offsetWidth = 0; this.parentElement = null; }
  set innerHTML(v) { if (typeof v !== 'string') throw new Error(`innerHTML non-string on #${this.id}`); this._html = v; }
  get innerHTML() { return this._html; }
  set textContent(v) { this._html = String(v); }
  get textContent() { return this._html; }
  set className(v) { this.attrs.class = v; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return this.attrs[k] ?? null; }
  removeAttribute(k) { delete this.attrs[k]; }
  addEventListener(t, fn) { (this.listeners[t] ??= []).push(fn); }
  querySelector(sel) { if (!this.children.has(sel)) this.children.set(sel, new El(sel)); return this.children.get(sel); }
  querySelectorAll() { return []; }
  append() { this.childElementCount++; }
  insertAdjacentHTML() {}
  contains() { return false; }
  focus() {}
  scrollIntoView() {}
  closest() { return null; }
  showModal() { this.open = true; }
  close() { this.open = false; }
  remove() {}
  select() {}
  getBoundingClientRect() { return { top: 2000, bottom: 2100 }; }
}
const registry = new Map(ids.map((id) => [id, new El(id)]));
const generic = new Map();
const docListeners = {};
const winListeners = {};
const documentStub = {
  documentElement: Object.assign(new El('html'), { dataset: { themePref: 'system', theme: 'amoled' } }),
  body: new El('body'),
  title: '',
  activeElement: null,
  visibilityState: 'visible',
  querySelector(sel) {
    const m = /^#([\w-]+)$/.exec(sel);
    if (m) {
      const dynamic = ['filter-summary', 'rom-title']; // created by the app at runtime
      if (!registry.has(m[1]) && !dynamic.includes(m[1])) errors.push(`missing element ${sel}`);
      return registry.get(m[1]) ?? null;
    }
    if (!generic.has(sel)) generic.set(sel, new El(sel));
    return generic.get(sel);
  },
  querySelectorAll() { return []; },
  getElementById(id) { return registry.get(id) ?? null; },
  addEventListener(t, fn) { (docListeners[t] ??= []).push(fn); },
  createElement() { return new El(); },
  createDocumentFragment() { return new El(); },
  execCommand() { return true; },
};
const loc = { hash: '' };
const mq = () => ({ matches: false, addEventListener() {} });
const storage = new Map();

const apiFixtures = {
  lineage_gale_releases: [{ tag_name: 'v24.0-beta.1', name: 'LineageOS 24.0 | Android 17 | Beta 1', draft: false, prerelease: true, published_at: '2026-12-02T09:38:00Z', html_url: 'https://github.com/dewil-dev/lineage_gale_releases/releases/tag/v24.0-beta.1', body: 'Initial unofficial Vanilla build for gale/gust. Android 17, November 2026 security patch, Mayuri 4.19.325 kernel. Device testing pending.', assets: [
    { name: 'lineage-24.0-20261202-UNOFFICIAL-gale.zip', size: 1138166784, browser_download_url: 'https://github.com/dewil-dev/lineage_gale_releases/releases/download/v24.0-beta.1/lineage-24.0-20261202-UNOFFICIAL-gale.zip', digest: 'sha256:00d92f01aee883b035aeaaec5ad9c86685be5e5ab70e300e822e4896148b29d1' },
    { name: 'boot.img', size: 67108864, browser_download_url: 'https://github.com/dewil-dev/lineage_gale_releases/releases/download/v24.0-beta.1/boot.img', digest: null },
  ] }, { tag_name: 'v24.0-beta.2', name: 'LineageOS 24.0 | Android 17 | Beta 2', draft: false, prerelease: true, published_at: '2026-12-09T09:38:00Z', html_url: 'https://github.com/dewil-dev/lineage_gale_releases/releases/tag/v24.0-beta.2', body: '## Build information\n- Android: 17\n- Kernel: Linux 4.19.325\n- Security patch: December 2026\n\n## Known issues\n- <b>escaped</b> [link](https://t.me/whytezz_roms)', assets: [
    { name: 'lineage-24.0-20261209-UNOFFICIAL-gale.zip', size: 1138166784, browser_download_url: 'https://github.com/dewil-dev/lineage_gale_releases/releases/download/v24.0-beta.2/lineage-24.0-20261209-UNOFFICIAL-gale.zip', digest: 'sha256:' + 'b'.repeat(64) },
    { name: 'vendor_boot.img', size: 33554432, browser_download_url: 'https://github.com/dewil-dev/lineage_gale_releases/releases/download/v24.0-beta.2/vendor_boot.img' },
  ] }],
};

Object.assign(globalThis, {
  document: documentStub,
  window: globalThis,
  matchMedia: mq,
  localStorage: { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, String(v)), removeItem: (k) => storage.delete(k) },
  location: loc,
  history: { replaceState(_, __, url) { loc.hash = url; } },
  innerWidth: 1440, innerHeight: 900, scrollY: 0,
  scrollTo() {},
  addEventListener(t, fn) { (winListeners[t] ??= []).push(fn); },
  requestAnimationFrame: (fn) => fn(),
  setInterval: () => 0, // countdown timer would keep the process alive
  requestIdleCallback: (fn) => setTimeout(fn, 0),
  IntersectionObserver: class { observe() {} },
  CSS: { escape: (s) => s },
  fetch: async (url) => {
    if (MODE !== 'api') throw new TypeError('Failed to fetch');
    const repo = /repos\/dewil-dev\/([^/]+)\//.exec(url)[1];
    const body = apiFixtures[repo];
    if (!body) return { status: 403, ok: false, headers: { get: (k) => ({ 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': String(Math.floor(Date.now() / 1000) + 600) })[k] ?? null }, json: async () => ({}) };
    return { status: 200, ok: true, headers: { get: (k) => (k === 'etag' ? '"x"' : null) }, json: async () => body };
  },
});
Object.defineProperty(globalThis, 'navigator', { value: { clipboard: { writeText: async () => {} } }, configurable: true });
const origError = console.error;
console.error = (...a) => { errors.push(a.join(' ')); origError(...a); };
process.on('unhandledRejection', (e) => errors.push(`unhandledRejection: ${e?.stack ?? e}`));

const out = path.join(dir, 'out', MODE);
fs.mkdirSync(out, { recursive: true });
const dump = (name, s) => fs.writeFileSync(path.join(out, `${name}.html`), s);
const go = (hash) => { loc.hash = hash; (winListeners.hashchange ?? []).forEach((fn) => fn()); };
const view = () => registry.get('view-rom').innerHTML;
const BAD = /\bundefined\b|\bNaN\b|\[object |>null<|\bnull ·/;

test(`app boots and renders every route (${MODE})`, async () => {
  const { ROMS } = await import('../assets/js/data.js');
  await import('../assets/js/app.js');
  await new Promise((r) => setTimeout(r, 60)); // let GitHub sync settle

  const list = registry.get('rom-list').innerHTML;
  dump('home-list', list);
  for (const rom of ROMS) assert.ok(list.includes(`data-id="${rom.id}"`), `${rom.id} row rendered`);
  assert.equal((list.match(/class="rom-row/g) ?? []).length, ROMS.length);
  for (const id of ['orbit', 'guide-list', 'roadmap-list', 'community-grid', 'channel-seg', 'filter-pop', 'theme-grid', 'latest-card']) {
    const h = registry.get(id).innerHTML;
    assert.ok(h.length > 20, `#${id} rendered`);
    assert.doesNotMatch(h, BAD, `#${id} has no undefined/null text`);
    dump(`home-${id}`, h);
  }
  assert.doesNotMatch(list, BAD);
  const sync = registry.get('sync-status').querySelector('.sync-text').textContent;
  console.log(`  sync status (${MODE}): ${sync}`);

  for (const rom of ROMS) {
    go(`#/rom/${rom.id}`);
    const h = view();
    assert.ok(h.includes(`id="rom-title"`), `${rom.id} page renders`);
    assert.doesNotMatch(h, BAD, `${rom.id} page has no undefined/null text`);
    dump(`rom-${rom.id}`, h);
    for (const rel of rom.releases) {
      go(`#/rom/${rom.id}/${encodeURIComponent(rel.tag)}`);
      const hr = view();
      assert.ok(hr.includes('id="rom-title"'), `${rom.id} ${rel.tag} renders`);
      assert.doesNotMatch(hr, BAD, `${rom.id} ${rel.tag} no undefined`);
      dump(`rom-${rom.id}--${rel.tag}`, hr);
    }
  }
  // legacy anchors from the previous site
  for (const [old, id] of [['#evo', 'evolution-x'], ['#infinity-stable', 'infinity-x'], ['#lineage', 'lineageos']]) {
    go(old);
    assert.equal(loc.hash, `#/rom/${id}`, `${old} redirects to ${id}`);
    assert.ok(view().includes('id="rom-title"'));
  }
  go('#releases');
  assert.equal(loc.hash, '#roms');
  go('#/rom/does-not-exist');
  assert.match(view(), /ROM not found/);
  go('#/rom/lineageos/v0-missing');
  assert.match(view(), /not found/);
  go('#/');
  assert.equal(registry.get('view-rom').hidden, true);

  if (MODE === 'api') {
    go('#/rom/lineageos');
    const h = view();
    assert.match(h, /Beta 2/, 'newer API release is promoted to current');
    assert.match(h, /vendor_boot\.img/, 'vendor_boot listed as flashing image');
    assert.match(h, /&lt;b&gt;escaped&lt;\/b&gt;/, 'release notes are escaped');
    dump('api-lineage-current', h);
    assert.match(sync, /rate limit|Partially/i);
  } else {
    assert.match(sync, /GitHub unavailable/);
  }
  assert.deepEqual(errors, [], 'no console errors / missing elements');
});
