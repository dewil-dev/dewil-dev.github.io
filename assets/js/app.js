import { SITE, ROMS, ROADMAP, CREDITS } from './data.js';
import * as L from './lib.js';
import { createGitHubClient, summarizeSync } from './github.js';

/* ------------------------------------------------------------------ utils */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const { esc } = L;
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
const reduced = () => motionQuery.matches;
const icon = (id, cls = 'ic') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const glyph = (g) => `<svg class="glyph" aria-hidden="true"><use href="#g-${esc(g)}"/></svg>`;
const mark = (rom, scoped = true) => `<span class="rom-mark${scoped ? ' rom-scope' : ''}"${scoped ? ` style="--rom:${esc(rom.color)}"` : ''} aria-hidden="true">${glyph(rom.glyph)}</span>`;
const extAttrs = 'target="_blank" rel="noopener"';
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};
const withTransition = (fn) => {
  if (document.startViewTransition && !reduced()) document.startViewTransition(fn);
  else fn();
};

/* ------------------------------------------------------------------- data */
const roms = ROMS.map(L.normalizeRom);
const byId = new Map(roms.map((r) => [r.id, r]));
const legacy = new Map(roms.map((r) => [r.legacyId, r.id]));
const LEGACY_SECTIONS = { releases: 'roms', support: 'install', about: 'community', home: '' };
const romLabel = (rom) => rom.shortName ?? rom.name;

const sync = { loading: !!roms.some((r) => r.repo), summary: null };
const ui = { variant: {}, lastHomeScroll: 0, pendingSection: null, prevIds: new Set() };

/* ================================================================== THEME */
const THEMES = [
  { id: 'system', name: 'System' },
  { id: 'amoled', name: 'AMOLED', bg: '#000000', ac: '#c9baff' },
  { id: 'midnight', name: 'Midnight', bg: '#060a16', ac: '#8fd0ff' },
  { id: 'crimson', name: 'Crimson', bg: '#0d0508', ac: '#ff93ad' },
  { id: 'aurora', name: 'Aurora', bg: '#090614', ac: '#b9a2ff' },
  { id: 'emerald', name: 'Emerald', bg: '#030b08', ac: '#7fe6bb' },
  { id: 'light', name: 'Light', bg: '#f6f6f8', ac: '#5a3fd8' },
];
const lightQuery = matchMedia('(prefers-color-scheme: light)');

function resolveTheme(pref) {
  return pref === 'system' ? (lightQuery.matches ? 'light' : 'amoled') : pref;
}

function applyTheme(pref, persist = false) {
  if (!THEMES.some((t) => t.id === pref)) pref = 'system';
  const resolved = resolveTheme(pref);
  const root = document.documentElement;
  const run = () => {
    root.dataset.theme = resolved;
    root.dataset.themePref = pref;
  };
  if (persist) withTransition(run); else run();
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.content = THEMES.find((t) => t.id === resolved)?.bg ?? '#000000';
  $$('.theme-opt').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.value === pref)));
  if (persist) store.set('whytezz-theme', pref);
}

function initTheme() {
  $('#theme-grid').innerHTML = THEMES.map((t) => `
    <button class="theme-opt" type="button" role="radio" aria-checked="false" data-value="${t.id}">
      <span class="swatch${t.id === 'system' ? ' system' : ''}" style="${t.bg ? `--sw-bg:${t.bg};--sw-ac:${t.ac}` : ''}"></span>
      ${esc(t.name)}${icon('i-check', 'ic check')}
    </button>`).join('');
  $('#theme-grid').addEventListener('click', (e) => {
    const b = e.target.closest('.theme-opt');
    if (b) applyTheme(b.dataset.value, true);
  });
  $('#theme-grid').addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    const opts = $$('.theme-opt');
    const i = opts.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    const n = opts[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length];
    n.focus();
    applyTheme(n.dataset.value, true);
  });
  applyTheme(document.documentElement.dataset.themePref || 'system');
  lightQuery.addEventListener?.('change', () => {
    if ((document.documentElement.dataset.themePref || 'system') === 'system') applyTheme('system');
  });
}

/* ================================================================= WINTER */
const WINTER_KEY = 'whytezz-winter';
const inSeason = (d = new Date()) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 10);
let winterTimer = null;

function initWinter() {
  const saved = store.get(WINTER_KEY);
  const toggle = $('#winter-toggle');
  let enabled = saved ? saved !== 'off' : inSeason();
  toggle.checked = enabled;
  toggle.addEventListener('change', () => {
    enabled = toggle.checked;
    store.set(WINTER_KEY, enabled ? 'on' : 'off');
    applyWinter(enabled);
  });
  motionQuery.addEventListener?.('change', () => applyWinter(enabled));
  document.addEventListener('visibilitychange', () => applyWinter(enabled));
  applyWinter(enabled);
}

function buildSnow() {
  const snow = $('#snow');
  if (snow.childElementCount) return;
  const n = innerWidth < 760 ? 12 : 26;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < n; i++) {
    const el = document.createElement('i');
    el.style.cssText = `--x:${(Math.random() * 100).toFixed(1)}%;--s:${(2 + Math.random() * 3).toFixed(1)}px;--o:${(0.25 + Math.random() * 0.45).toFixed(2)};--t:${(12 + Math.random() * 16).toFixed(1)}s;--d:${(-Math.random() * 28).toFixed(1)}s;--dx:${Math.round(Math.random() * 60 - 20)}px`;
    frag.append(el);
  }
  snow.append(frag);
  const garland = $('.garland');
  const colors = ['#ff8a95', '#ffe19a', '#86e8c4', '#a9d2ff'];
  for (let i = 0; i < 22; i++) {
    const b = document.createElement('i');
    b.style.cssText = `--b:${colors[i % 4]};--d:${(-(i % 7) * 0.45).toFixed(2)}s`;
    garland.append(b);
  }
}

function applyWinter(enabled) {
  const on = enabled && !reduced();
  if (on) buildSnow();
  document.documentElement.classList.toggle('winter', on);
  const chip = $('#season-chip');
  const now = new Date();
  const showChip = enabled && inSeason(now);
  chip.hidden = !showChip;
  clearInterval(winterTimer);
  if (showChip && document.visibilityState === 'visible') {
    tickCountdown();
    winterTimer = setInterval(tickCountdown, 1000);
  }
}

function tickCountdown() {
  const now = new Date();
  const el = $('#countdown');
  if (now.getMonth() === 0) { el.textContent = `Happy New Year ${now.getFullYear()}!`; return; }
  const target = new Date(now.getFullYear() + 1, 0, 1);
  let s = Math.max(0, Math.floor((target - now) / 1000));
  const d = Math.floor(s / 86400); s %= 86400;
  const pad = (n) => String(n).padStart(2, '0');
  el.textContent = `${d}d ${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)} to ${target.getFullYear()}`;
}

/* ============================================================== POPOVERS */
const popovers = [];
function bindPopover(btn, pop, { onOpen } = {}) {
  const entry = { btn, pop };
  popovers.push(entry);
  const close = (focusBtn = false) => {
    if (pop.hidden) return;
    pop.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    if (focusBtn) btn.focus();
  };
  entry.close = close;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = pop.hidden;
    popovers.forEach((p) => p !== entry && p.close());
    pop.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (open) {
      onOpen?.();
      requestAnimationFrame(() => pop.querySelector('[aria-checked="true"], button, input')?.focus());
    }
  });
  pop.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(true); } });
  document.addEventListener('click', (e) => { if (!pop.contains(e.target) && e.target !== btn) close(); });
  return entry;
}

/* =============================================================== CATALOG */
const state = { q: '', channel: 'all', variants: new Set(), android: new Set(), kernel: new Set(), source: new Set(), sort: 'recommended' };
const FACET_LABELS = {
  variants: { title: 'Variant', label: (v) => L.VARIANTS[v] ?? v },
  android: { title: 'Android version', label: (v) => `Android ${v}` },
  kernel: { title: 'Kernel', label: (v) => `Linux ${v}` },
  source: { title: 'Download source', label: (v) => (v === 'github' ? 'GitHub Releases' : 'Telegram') },
};

function renderSeg() {
  const counts = L.facetCounts(roms).channel;
  const opts = [['all', 'All', roms.length], ...Object.keys(L.CHANNELS).filter((c) => counts[c]).map((c) => [c, L.CHANNELS[c].label, counts[c]])];
  const colors = { release: 'var(--ch-release)', beta: 'var(--ch-beta)', experimental: 'var(--ch-exp)' };
  $('#channel-seg').innerHTML = opts.map(([v, label, n]) => `
    <button type="button" role="radio" aria-checked="${state.channel === v}" data-channel="${v}">
      ${v !== 'all' ? `<span class="dot" style="--c:${colors[v]}" aria-hidden="true"></span>` : ''}${esc(label)}<span class="n">${n}</span>
    </button>`).join('');
}

function renderFilterPop() {
  const counts = L.facetCounts(roms);
  const groups = Object.entries(FACET_LABELS).map(([key, def]) => {
    const values = Object.keys(counts[key]).sort();
    if (!values.length) return '';
    return `<div class="filter-group" role="group" aria-label="${esc(def.title)}">
      <h4>${esc(def.title)}</h4>
      <div class="filter-opts">${values.map((v) => `<button class="fopt" type="button" aria-pressed="${state[key].has(v)}" data-facet="${key}" data-value="${esc(v)}">${esc(def.label(v))}<span class="n">${counts[key][v]}</span></button>`).join('')}</div>
    </div>`;
  }).join('');
  $('#filter-pop').innerHTML = `${groups}<div class="filter-foot"><span id="filter-summary"></span><button type="button" data-reset-filters>Reset all</button></div>`;
  updateFilterSummary();
}

function activeFacetCount() {
  return ['variants', 'android', 'kernel', 'source'].reduce((n, k) => n + state[k].size, 0);
}

function updateFilterSummary() {
  const n = activeFacetCount();
  const badge = $('#filter-count');
  badge.hidden = !n;
  badge.textContent = n;
  const sum = $('#filter-summary');
  if (sum) sum.textContent = `${L.filterRoms(roms, state).length} of ${roms.length} ROMs`;
}

function renderChips() {
  const chips = [];
  if (state.q) chips.push(['q', '', `“${state.q}”`]);
  if (state.channel !== 'all') chips.push(['channel', '', L.CHANNELS[state.channel].label]);
  for (const k of ['variants', 'android', 'kernel', 'source']) for (const v of state[k]) chips.push([k, v, FACET_LABELS[k].label(v)]);
  const box = $('#active-filters');
  box.hidden = !chips.length;
  box.innerHTML = chips.map(([k, v, label]) => `<button class="chip" type="button" data-chip="${k}" data-value="${esc(v)}" aria-label="Remove filter ${esc(label)}">${esc(label)}${icon('i-close')}</button>`).join('')
    + (chips.length > 1 ? '<button class="chip clear" type="button" data-reset-filters>Clear all</button>' : '');
}

function rowHtml(rom, i, isNew) {
  const rels = L.currentReleases(rom);
  const main = rels[0];
  const f = L.romFacets(rom);
  const ver = [main.version, main.codename].filter(Boolean).join(' ');
  const variants = f.variants.map((v) => L.VARIANTS[v]).join(' / ');
  const meta = [
    ['Android', main.android],
    ['Kernel', L.kernelShort(main.kernel)],
    ['SPL', L.formatSplShort(main.spl)],
    ['Variant', variants],
  ];
  const fresh = f.published && Date.now() - f.published < 4 * 864e5;
  const date = f.published ? `<time datetime="${new Date(f.published).toISOString()}">${fresh ? '<span class="new">New · </span>' : ''}${L.formatDate(new Date(f.published).toISOString())}</time>` : `<time>${rom.repo ? '' : 'Telegram release'}</time>`;
  const chBadge = `<span class="ch ch-${main.channel}">${esc(L.CHANNELS[main.channel].label)}</span>`;
  const buttons = rels.map((rel, idx) => {
    const p = L.primaryDownload(rel);
    const cls = idx === 0 ? 'btn-dl' : 'btn-dl alt';
    if (!p) {
      return rel.url ? `<a class="${cls}" href="${esc(rel.url)}" ${extAttrs} aria-label="Open ${esc(rom.name)} ${esc(rel.label)} release on GitHub">${icon('i-external')}<span>Open release</span></a>` : '';
    }
    const label = rels.length > 1 ? (L.VARIANTS[rel.variant] ?? 'Download') : (p.host === 'Telegram' ? 'Telegram' : 'Download');
    const aria = `Download ${rom.name} ${ver}${rels.length > 1 ? ` ${L.VARIANTS[rel.variant]}` : ''}${p.external ? ` from ${p.host}` : ''}${p.size ? ` (${p.size})` : ''}`;
    return `<a class="${cls}" href="${esc(p.url)}" ${p.external ? extAttrs : ''} aria-label="${esc(aria)}">${icon(p.external ? 'i-external' : 'i-download')}<span>${esc(label)}</span>${p.size ? `<span class="sz">${esc(p.size)}</span>` : ''}</a>`;
  }).join('');
  return `<article class="rom-row rom-scope${isNew ? ' enter' : ''}" style="--rom:${esc(rom.color)};--i:${i};view-transition-name:row-${esc(rom.id)}" data-id="${esc(rom.id)}">
    ${mark(rom, false)}
    <div class="rom-id">
      <h3 class="rom-name"><a href="#/rom/${esc(rom.id)}">${esc(rom.name)}</a><span class="ver">${esc(ver)}</span><span class="ch-inline">${chBadge}${f.published ? `<time datetime="${new Date(f.published).toISOString()}">${esc(L.formatDate(new Date(f.published).toISOString(), 'short'))}</time>` : ''}</span></h3>
      <p class="rom-tagline">${esc(rom.tagline)}</p>
    </div>
    <dl class="rom-meta">${meta.map(([k, v]) => `<div><dt>${k}</dt><dd${v ? '' : ' class="na" title="Not stated in the release notes"'}>${esc(v || '—')}</dd></div>`).join('')}</dl>
    <div class="rom-state">${chBadge}${date}</div>
    <div class="rom-actions">${buttons}<a class="icon-btn" href="#/rom/${esc(rom.id)}" aria-label="${esc(rom.name)} details, files and install guide">${icon('i-arrow')}</a></div>
  </article>`;
}

function renderList({ transition = false } = {}) {
  const list = L.sortRoms(L.filterRoms(roms, state), state.sort);
  const run = () => {
    let html = '';
    let lastCh = null;
    list.forEach((rom, i) => {
      const ch = L.romFacets(rom).channel;
      if (state.sort === 'recommended' && ch !== lastCh) {
        const n = list.filter((r) => L.romFacets(r).channel === ch).length;
        html += `<div class="group-head" role="presentation"><span class="ch ch-${ch}">${esc(L.CHANNELS[ch].label)}${ch === 'beta' ? ' builds' : 's'}</span><span>${n}</span></div>`;
        lastCh = ch;
      }
      html += rowHtml(rom, i, !ui.prevIds.has(rom.id) && !transition);
    });
    const el = $('#rom-list');
    el.innerHTML = html;
    el.classList.add('settled');
    el.hidden = !list.length;
    $('#empty').hidden = !!list.length;
    ui.prevIds = new Set(list.map((r) => r.id));
  };
  if (transition) withTransition(run); else run();
  $('#result-count').textContent = `${list.length} ${list.length === 1 ? 'ROM' : 'ROMs'} shown`;
  renderChips();
  updateFilterSummary();
  $$('#channel-seg button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.channel === state.channel)));
}

function resetFilters() {
  state.q = '';
  state.channel = 'all';
  ['variants', 'android', 'kernel', 'source'].forEach((k) => state[k].clear());
  $('#q').value = '';
  renderFilterPop();
  renderList({ transition: true });
}

function initCatalog() {
  renderSeg();
  renderFilterPop();
  renderList();
  let t;
  $('#q').addEventListener('input', (e) => {
    clearTimeout(t);
    t = setTimeout(() => { state.q = e.target.value.trim(); renderList(); }, 90);
  });
  $('#q').addEventListener('keydown', (e) => { if (e.key === 'Escape' && e.target.value) { e.target.value = ''; state.q = ''; renderList(); } });
  $('#channel-seg').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-channel]');
    if (!b || b.dataset.channel === state.channel) return;
    state.channel = b.dataset.channel;
    renderList({ transition: true });
  });
  $('#channel-seg').addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const btns = $$('#channel-seg button');
    const i = btns.findIndex((b) => b.dataset.channel === state.channel);
    const n = btns[(i + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length];
    state.channel = n.dataset.channel;
    renderList({ transition: true });
    $(`#channel-seg [data-channel="${n.dataset.channel}"]`)?.focus();
  });
  $('#sort').addEventListener('change', (e) => { state.sort = e.target.value; renderList({ transition: true }); });
  $('#filter-pop').addEventListener('click', (e) => {
    const b = e.target.closest('.fopt');
    if (!b) return;
    const set = state[b.dataset.facet];
    set.has(b.dataset.value) ? set.delete(b.dataset.value) : set.add(b.dataset.value);
    b.setAttribute('aria-pressed', String(set.has(b.dataset.value)));
    renderList({ transition: true });
  });
  $('#active-filters').addEventListener('click', (e) => {
    const c = e.target.closest('[data-chip]');
    if (!c) return;
    const k = c.dataset.chip;
    if (k === 'q') { state.q = ''; $('#q').value = ''; } else if (k === 'channel') state.channel = 'all'; else state[k].delete(c.dataset.value);
    renderFilterPop();
    renderList({ transition: true });
  });
  document.addEventListener('click', (e) => { if (e.target.closest('[data-reset-filters]')) resetFilters(); });
  bindPopover($('#filter-btn'), $('#filter-pop'), { onOpen: updateFilterSummary });
}

/* ================================================================== HERO */
function latestRelease() {
  let best = null;
  for (const rom of roms) for (const rel of L.currentReleases(rom)) {
    if (rel.published && (!best || L.time(rel.published) > L.time(best.rel.published))) best = { rom, rel };
  }
  return best;
}

function renderHero() {
  $('#orbit').innerHTML = roms.map((rom, i) => `<span class="node rom-scope" style="--a:${(360 / roms.length) * i - 90}deg;--rom:${esc(rom.color)}"><span>${glyph(rom.glyph)}</span></span>`).join('');
  const best = latestRelease();
  const html = best ? `${mark(best.rom)}<span class="lc-text"><small>Latest build</small><strong>${esc(best.rom.name)} ${esc(best.rel.version)}</strong><span>${esc(L.CHANNELS[best.rel.channel].label)} · ${esc(L.formatDate(best.rel.published))}</span></span>${icon('i-arrow')}` : '';
  for (const id of ['#latest-card', '#latest-mobile']) {
    const el = $(id);
    if (!el || !best) continue;
    el.href = `#/rom/${best.rom.id}`;
    el.className = `${id === '#latest-card' ? 'latest-card' : 'latest-mobile'} rom-scope`;
    el.style.setProperty('--rom', best.rom.color);
    el.setAttribute('aria-label', `Latest build: ${best.rom.name} ${best.rel.version}, ${L.formatDate(best.rel.published)}`);
    el.innerHTML = html;
    el.hidden = false;
  }
}

/* =========================================================== SECTIONS */
function renderGuides() {
  const withGuide = roms.filter((r) => r.guide);
  const without = roms.filter((r) => !r.guide).map(romLabel);
  $('#guide-list').innerHTML = withGuide.map((rom) => `
    <a class="guide-item rom-scope" style="--rom:${esc(rom.color)}" href="#/rom/${esc(rom.id)}" data-section="sec-install">
      ${mark(rom, false)}
      <span class="gi-text"><strong>${esc(rom.name)}</strong><span>Step-by-step on the ROM page · from INSTALLATION.md</span></span>
      ${icon('i-arrow')}
    </a>`).join('')
    + (without.length ? `<p class="guide-none">No device-specific guide has been published yet for ${esc(without.join(', ').replace(/, ([^,]*)$/, ' and $1'))} — read their release notes and ask in the community before flashing.</p>` : '');
}

function renderRoadmap() {
  const betas = roms.filter((r) => L.romFacets(r).channel === 'beta').length;
  const words = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
  const hasGappsDerp = byId.get('derpfest') && L.romFacets(byId.get('derpfest')).variants.length > 1;
  $('#roadmap-note').textContent = `Development snapshot · ${new Date(`${SITE.snapshot}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}. ${words[betas] ?? betas} ROM ${betas === 1 ? 'project is' : 'projects are'} available as public betas${hasGappsDerp ? ', including DerpFest with Vanilla and GApps editions' : ''}.`;
  $('#roadmap-list').innerHTML = ROADMAP.map((p) => `
    <article class="panel road-item rom-scope" style="--rom:${esc(p.color)}">
      ${mark(p, false)}
      <div>
        <h3>${esc(p.name)}<span class="status-pill">${esc(p.status)}</span></h3>
        <p>${esc(p.text)}</p>
        ${p.romId ? `<a class="link-arrow" href="#/rom/${esc(p.romId)}">View available build${icon('i-arrow')}</a>` : ''}
      </div>
    </article>`).join('');
}

function renderCommunity() {
  const m = CREDITS.maintainer;
  $('#community-grid').innerHTML = `
    <article class="panel maint">
      <div class="maint-top">
        <img class="avatar" src="${esc(m.avatar)}" alt="" width="56" height="56" loading="lazy" decoding="async">
        <div><h3>${esc(m.name)}</h3><span class="role">Maintainer</span></div>
      </div>
      <p>${esc(m.bio)}</p>
      <div class="btns">
        <a class="btn btn-ghost btn-md" href="${esc(m.github)}">${icon('i-github')}GitHub</a>
        <a class="btn btn-ghost btn-md" href="${esc(m.telegram)}">${icon('i-telegram')}Telegram</a>
      </div>
    </article>
    <article class="panel people">
      <h3>${icon('i-users')}Testing &amp; contributions</h3>
      ${CREDITS.contributors.map((c) => `
        <div class="person">
          <span class="initial" aria-hidden="true">${esc(c.name[0].toUpperCase())}</span>
          <div>${c.url ? `<a href="${esc(c.url)}"><strong>@${esc(c.name)}</strong></a>` : `<strong>@${esc(c.name)}</strong>`}<span>${esc(c.role)}</span></div>
        </div>`).join('')}
      <p class="fine">As credited in the release notes.</p>
    </article>
    <article class="panel people">
      <h3>${icon('i-chip')}Built on the work of</h3>
      <div class="upstream">${CREDITS.upstream.map((u) => `<span class="tag">${esc(u)}</span>`).join('')}</div>
      <p class="fine">Upstream projects credited across releases. Whytezz ROMs is not affiliated with them.</p>
    </article>`;
}

/* ============================================================= ROM PAGE */
function factsHtml(rom, rel) {
  const cell = (k, v, missing = 'Not stated') => (v
    ? `<div><dt>${k}</dt><dd>${v}</dd></div>`
    : `<div><dt>${k}</dt><dd class="na">${missing}</dd></div>`);
  return `<dl class="facts">
    ${cell('Android', esc(rel.android ?? ''))}
    ${cell('Kernel', esc(rel.kernel ?? ''))}
    ${cell('Security patch', esc(L.formatSpl(rel.spl)))}
    ${cell('Build date', esc(L.formatDate(rel.buildDate)))}
    ${cell('Published', esc(L.formatDate(rel.published)), rom.repo ? 'Not stated' : 'On Telegram')}
    ${cell('Variant', esc(L.VARIANTS[rel.variant] ?? ''))}
    ${cell('Build type', esc(rel.buildType ?? ''))}
    ${cell('Maintainer', `<a href="${esc(SITE.github)}">${esc(SITE.maintainer)}</a>`)}
  </dl>`;
}

function fileRow(a) {
  const ic = { image: 'i-chip', optional: 'i-chip', checksum: 'i-shield', rom: 'i-archive', other: 'i-archive' }[a.kind.role];
  const hash = a.sha256 ? ` · <span class="hash" role="button" tabindex="0" data-copy="${esc(a.sha256)}" data-copy-label="SHA-256 of ${esc(a.name)}" title="Copy SHA-256: ${esc(a.sha256)}">sha256 ${esc(a.sha256.slice(0, 8))}…</span>` : '';
  return `<div class="file ${a.kind.role}">
    <span class="file-ic">${icon(ic)}</span>
    <span class="file-info"><strong title="${esc(a.name)}">${esc(a.name)}</strong><span>${esc(a.kind.label)}${a.size ? ` · ${esc(a.size)}` : ''}${hash}</span></span>
    <a class="file-dl" href="${esc(a.url)}" aria-label="Download ${esc(a.name)}${a.size ? ` (${esc(a.size)})` : ''}">${icon('i-download')}<span>Get</span></a>
  </div>`;
}

function guideApplies(rom, rel) {
  return !!rom.guide && rom.guide.forTags.includes(rel.tag);
}

function downloadPanel(rom, rel, viewingCurrent) {
  const rels = L.currentReleases(rom);
  const p = L.primaryDownload(rel);
  const zip = rel.assets.find((a) => a.kind.role === 'rom');
  const loadingFiles = sync.loading && rom.repo && !rel.assets.length && !p;
  const groups = { image: [], optional: [], checksum: [], other: [] };
  rel.assets.filter((a) => a.kind.role !== 'rom').forEach((a) => groups[a.kind.role]?.push(a));
  const applies = guideApplies(rom, rel);
  let html = '';
  if (viewingCurrent && rels.length > 1) {
    html += `<div class="variant-switch" role="radiogroup" aria-label="Edition">${rels.map((r) => `<button type="button" role="radio" aria-checked="${r.tag === rel.tag}" data-variant-tag="${esc(r.tag)}">${esc(L.VARIANTS[r.variant] ?? r.label)}</button>`).join('')}</div>`;
  }
  if (p) {
    html += `<a class="dl-main" href="${esc(p.url)}" ${p.external ? extAttrs : ''}>
      <span class="row"><strong>${icon(p.external ? 'i-external' : 'i-download')}${esc(p.external ? p.label : 'Download ROM')}</strong>${p.size ? `<span class="sz">${esc(p.size)}</span>` : ''}</span>
      ${p.name ? `<span class="fname">${esc(p.name)}</span>` : ''}${p.note ? `<span class="fname">${esc(p.note)}</span>` : ''}
    </a>`;
    if (p.external) html += `<p class="dl-host">Opens ${esc(p.host)} in a new tab.</p>`;
    if (zip?.sha256) html += `<div class="cmd" title="SHA-256 of the ROM ZIP"><code>sha256 ${esc(zip.sha256)}</code><button class="copy" type="button" data-copy="${esc(zip.sha256)}" data-copy-label="ROM SHA-256" aria-label="Copy ROM SHA-256">${icon('i-copy')}</button></div>`;
  } else if (loadingFiles) {
    html += '<span class="sk sk-block" aria-hidden="true"></span>';
  } else if (rel.url) {
    html += `<a class="dl-main" href="${esc(rel.url)}" ${extAttrs}><span class="row"><strong>${icon('i-external')}Open release on GitHub</strong></span><span class="fname">The file list could not be loaded here.</span></a>`;
  }
  if (groups.image.length) {
    html += `<div class="file-group"><h3>Flashing images</h3><p>${applies ? 'Required by the install guide — flash them before sideloading the ROM.' : 'Use the images from this same release.'}</p>${groups.image.map(fileRow).join('')}</div>`;
  }
  if (groups.optional.length) {
    html += `<div class="file-group optional"><h3>Optional images</h3><p>Do not flash vbmeta images unless specifically instructed.</p>${groups.optional.map(fileRow).join('')}</div>`;
  }
  if (groups.checksum.length) html += `<div class="file-group"><h3>Checksums</h3>${groups.checksum.map(fileRow).join('')}</div>`;
  if (groups.other.length) html += `<div class="file-group"><h3>Other files</h3>${groups.other.map(fileRow).join('')}</div>`;
  if (loadingFiles && p) html += '<span class="sk sk-block" aria-hidden="true"></span>';

  const links = [];
  if (rel.url) links.push([rel.url, 'i-github', 'View release on GitHub']);
  if (rom.repo) links.push([`https://github.com/${L.OWNER}/${rom.repo}/releases`, 'i-history', 'All builds']);
  if (rom.guide) links.push([rom.guide.url, 'i-book', 'INSTALLATION.md']);
  if (rel.screenshots) links.push([rel.screenshots, 'i-image', 'Screenshots']);
  if (rom.id === 'crdroid') links.push([SITE.filesChannel, 'i-telegram', 'Whytezz files channel']);
  html += `<nav class="dl-links" aria-label="${esc(rom.name)} links">${links.map(([u, ic, t]) => `<a href="${esc(u)}" ${extAttrs}><span>${icon(ic)}${esc(t)}</span>${icon('i-external')}</a>`).join('')}</nav>`;
  return `<aside class="panel dl-panel" aria-label="Downloads">${html}</aside>`;
}

const listHtml = (items, cls = '') => `<ul class="list ${cls}">${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;

function statusBlock(rel) {
  const parts = [];
  if (rel.statusList?.length) {
    parts.push(`<div><h3>Build status</h3><ul class="list">${rel.statusList.map((st) => `<li class="${st.ok ? 'is-ok' : 'is-pending'}">${esc(st.text)}</li>`).join('')}</ul></div>`);
  }
  if (rel.working?.length) parts.push(`<div><h3>Tested and working</h3>${listHtml(rel.working, 'ok')}</div>`);
  if (rel.features?.length) parts.push(`<div><h3>Features</h3>${listHtml(rel.features, 'ok')}</div>`);
  if (rel.compatibility?.length) parts.push(`<div><h3>Tested compatibility</h3>${listHtml(rel.compatibility, 'ok')}</div>`);
  if (rel.untested?.length) parts.push(`<div><h3>Untested</h3>${listHtml(rel.untested, 'pending')}</div>`);
  let issues = '';
  if (rel.knownIssues?.length) {
    issues = `<div class="issue-box"><h3>${icon('i-alert')}Known issues</h3>${listHtml(rel.knownIssues, 'bad')}</div>`;
  } else if (rel.knownIssuesNote) {
    issues = `<div class="issue-box none"><h3>${icon('i-check')}Known issues</h3><p>${esc(rel.knownIssuesNote)}</p></div>`;
  }
  if (!parts.length && !issues) return '';
  return `<section class="panel block" id="sec-status" aria-labelledby="h-status">
    <div class="block-head"><h2 id="h-status">${icon('i-shield')}Testing status</h2><span class="src">From the release notes</span></div>
    ${parts.length ? `<div class="status-grid">${parts.join('')}</div>` : ''}
    ${issues ? `<div class="issues-wrap${parts.length ? ' spaced' : ''}">${issues}</div>` : ''}
  </section>`;
}

function notesBlock(rel) {
  const notes = [...(rel.notes ?? []), ...(rel.warnings ?? [])];
  if (!notes.length && !rel.links?.length) return '';
  return `<section class="panel block" id="sec-notes" aria-labelledby="h-notes">
    <div class="block-head"><h2 id="h-notes">${icon('i-info')}Notes</h2></div>
    ${notes.length ? listHtml([...new Set(notes)], 'warn') : ''}
    ${rel.links?.length ? `<div class="link-stack" style="margin-top:14px">${rel.links.map((l) => `<a class="link-arrow" href="${esc(l.url)}" ${extAttrs}>${esc(l.label)}${icon('i-external')}</a>`).join('')}</div>` : ''}
  </section>`;
}

function guideBlock(rom, rel) {
  const g = rom.guide;
  if (!g) {
    return `<section class="panel block" id="sec-install" aria-labelledby="h-install">
      <div class="block-head"><h2 id="h-install">${icon('i-book')}Installation</h2></div>
      <div class="no-guide">${icon('i-info')}<div>
        <p><strong>No device-specific install guide has been published for ${esc(rom.name)} yet.</strong></p>
        <p>To avoid incorrect instructions, this page does not show generic flashing steps. Read the release notes, use the ROM and images from the same release, and ask in the community if you are unsure.</p>
        <div class="btns">
          <a class="btn btn-ghost btn-md" href="${esc(SITE.telegram)}">${icon('i-telegram')}Ask in Telegram</a>
          ${rel.url ? `<a class="btn btn-ghost btn-md" href="${esc(rel.url)}" ${extAttrs}>Release notes${icon('i-external')}</a>` : ''}
        </div>
      </div></div>
    </section>`;
  }
  const applies = guideApplies(rom, rel);
  const zip = rel.assets.find((a) => a.kind.role === 'rom')?.name;
  const z = applies && zip ? zip : null;
  const cmd = (c) => {
    const line = z ? c.replace('{zip}', z) : c.replace('{zip}', '<ROM ZIP from this release>');
    return `<div class="cmd"><code>${esc(line)}</code><button class="copy" type="button" data-copy="${esc(line)}" aria-label="Copy command">${icon('i-copy')}</button></div>`;
  };
  const caveat = !applies
    ? `<p class="callout" style="margin:0 0 16px">${icon('i-alert')}<span>This guide was written for ${esc(g.forTags.join(' / '))}. Check the release notes of ${esc(rel.label || rel.tag)} for differences before flashing.</span></p>`
    : (g.writtenFor && g.writtenFor !== rel.tag ? `<p class="callout info" style="margin:0 0 16px">${icon('i-info')}<span>The guide was written for ${esc(g.writtenFor)} and is linked from the ${esc(rel.tag)} release notes. File names below match this release.</span></p>` : '');
  return `<section class="panel block" id="sec-install" aria-labelledby="h-install">
    <div class="block-head"><h2 id="h-install">${icon('i-book')}Installation</h2><a class="link-arrow" href="${esc(g.url)}" ${extAttrs}>INSTALLATION.md${icon('i-external')}</a></div>
    ${caveat}
    <h3>Requirements</h3>
    <ul class="list ok req">${g.requirements.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
    ${g.warning ? `<p class="callout" style="margin:0 0 18px">${icon('i-alert')}<span><strong>Warning:</strong> ${esc(g.warning)}</span></p>` : ''}
    <h3>Clean installation</h3>
    <ol class="steps">${g.steps.map((s) => `<li><p>${esc(s.text)}</p>${s.cmd ? `<div class="cmds">${s.cmd.map(cmd).join('')}</div>` : ''}</li>`).join('')}</ol>
    ${(g.extras ?? []).map((x) => `<div class="extra"><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p>${x.steps ? `<ol>${x.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}${x.after ? `<p style="margin-top:8px">${esc(x.after)}</p>` : ''}${x.link ? `<a class="link-arrow" href="${esc(x.link.url)}" ${extAttrs}>${esc(x.link.label)}${icon('i-external')}</a>` : ''}</div>`).join('')}
    ${g.notes?.length ? `<h3>Important</h3>${listHtml(g.notes, 'warn')}` : ''}
    ${g.logcat ? `<h3>Reporting bugs</h3><p style="margin-bottom:8px">Include your device codename, ROM version, kernel version, steps to reproduce and a logcat:</p>${cmd(g.logcat)}` : ''}
  </section>`;
}

function changelogBlock(rel) {
  const md = rel.body ? L.renderMarkdown(rel.body) : '';
  if (rel.changelog?.length) {
    return `<section class="panel block" id="sec-changelog" aria-labelledby="h-changelog">
      <div class="block-head"><h2 id="h-changelog">${icon('i-history')}Changelog</h2><span class="src">${esc(rel.label)}</span></div>
      ${rel.changelog.map((g) => `<div class="change-group"><h3>${esc(g.title)}</h3>${listHtml(g.items, g.items.length > 8 ? 'cols' : '')}${g.note ? `<p class="note">${esc(g.note)}</p>` : ''}${g.link ? `<a class="link-arrow" style="margin-top:8px" href="${esc(g.link.url)}" ${extAttrs}>${esc(g.link.label)}${icon('i-external')}</a>` : ''}</div>`).join('')}
      ${md ? `<details class="disclosure"><summary>Full release notes from GitHub${icon('i-chevron')}</summary><div class="md">${md}</div></details>` : ''}
    </section>`;
  }
  if (md) {
    return `<section class="panel block" id="sec-changelog" aria-labelledby="h-changelog">
      <div class="block-head"><h2 id="h-changelog">${icon('i-history')}Release notes</h2><span class="src">From GitHub</span></div>
      <div class="md">${md}</div>
    </section>`;
  }
  if (sync.loading && rel.source === 'static' && rel.url && !rel.summary) {
    return `<section class="panel block" aria-hidden="true"><span class="sk sk-line"></span><span class="sk sk-block" style="margin-top:14px"></span></section>`;
  }
  if (rel.summary) {
    return `<section class="panel block" id="sec-changelog" aria-labelledby="h-changelog">
      <div class="block-head"><h2 id="h-changelog">${icon('i-history')}Release notes</h2></div>
      <p>${esc(rel.summary)}</p>
      ${rel.url ? `<a class="link-arrow" style="margin-top:12px" href="${esc(rel.url)}" ${extAttrs}>Full notes on GitHub${icon('i-external')}</a>` : ''}
    </section>`;
  }
  return '';
}

function historyBlock(rom, rel) {
  if (rom.order.length < 2) return '';
  return `<section class="panel block" id="sec-history" aria-labelledby="h-history">
    <div class="block-head"><h2 id="h-history">${icon('i-history')}Release history</h2><span class="src">${rom.order.length} releases</span></div>
    <ul class="history">${rom.order.map((tag) => {
      const r = rom.releases.get(tag);
      const isCur = rom.current.includes(tag);
      return `<li class="${tag === rel.tag ? 'is-current' : ''}">
        <div class="h-main">
          <span class="h-title">${esc(r.label || r.title)}<span class="mono">${esc(tag)}</span><span class="ch ch-${r.channel}">${esc(L.CHANNELS[r.channel].label)}</span>${isCur ? '<span class="tag">Current</span>' : ''}</span>
          <span class="h-sum">${esc([L.formatDate(r.published), r.summary].filter(Boolean).join(' · '))}</span>
        </div>
        <div class="h-act">
          ${tag !== rel.tag ? `<a class="btn btn-ghost btn-sm" href="#/rom/${esc(rom.id)}/${encodeURIComponent(tag)}">View</a>` : ''}
          ${r.url ? `<a class="icon-btn" href="${esc(r.url)}" ${extAttrs} aria-label="${esc(r.title)} on GitHub">${icon('i-external')}</a>` : ''}
        </div>
      </li>`;
    }).join('')}</ul>
  </section>`;
}

function creditsBlock(rel) {
  if (!rel.credits?.length) return '';
  return `<section class="panel block" id="sec-credits" aria-labelledby="h-credits">
    <div class="block-head"><h2 id="h-credits">${icon('i-users')}Credits</h2></div>
    <div class="credit-list">${rel.credits.map((c) => `<span class="tag">${esc(c)}</span>`).join('')}</div>
    <p class="fine" style="margin-top:14px">Maintained by <a href="${esc(SITE.github)}">${esc(SITE.maintainer)}</a>.</p>
  </section>`;
}

function renderRom(id, tag) {
  const view = $('#view-rom');
  const rom = byId.get(id);
  if (!rom) {
    document.title = 'ROM not found — Whytezz ROMs';
    view.innerHTML = `<div class="container not-found"><h1>ROM not found</h1><p>This ROM does not exist or has moved.</p><a class="btn btn-primary btn-md" href="#roms">Browse all ROMs${icon('i-arrow')}</a></div>`;
    return;
  }
  const rels = L.currentReleases(rom);
  let rel;
  let viewingCurrent = true;
  if (tag && rom.current.includes(tag)) {
    ui.variant[rom.id] = tag;
    tag = null;
  }
  if (tag) {
    rel = rom.releases.get(tag);
    viewingCurrent = rom.current.includes(tag);
    if (!rel) {
      view.innerHTML = `<div class="container not-found"><h1>Release ${esc(tag)} not found</h1><p>${sync.loading ? 'Still checking GitHub…' : 'It may have been removed, or GitHub is unavailable right now.'}</p><a class="btn btn-primary btn-md" href="#/rom/${esc(rom.id)}">Current ${esc(rom.name)} build${icon('i-arrow')}</a></div>`;
      return;
    }
  } else {
    const pick = ui.variant[rom.id];
    rel = rels.find((r) => r.tag === pick) ?? rels[0];
  }
  const main = rels[0];
  const ver = [rel.version, rel.codename].filter(Boolean).join(' ');
  document.title = `${rom.name} ${rel.version} for Redmi 13C & POCO C65 — Whytezz ROMs`;

  const banner = !viewingCurrent
    ? `<p class="callout older-banner">${icon('i-history')}<span>You are viewing an older release (${esc(rel.label)}). The current build is <a href="#/rom/${esc(rom.id)}"><strong>${esc(rom.name)} ${esc(main.version)} · ${esc(main.label)}</strong></a>.</span></p>`
    : (rel.discovered ? `<p class="callout info older-banner">${icon('i-info')}<span>This build was published on GitHub after this site's saved data was last updated. Details below come directly from its release notes.</span></p>` : '');

  view.innerHTML = `<article class="container rom-page rom-scope" style="--rom:${esc(rom.color)}">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="#roms">${icon('i-back')}All ROMs</a><span aria-hidden="true">/</span><span aria-current="page">${esc(rom.name)}</span></nav>
    <header class="rom-hero">
      <div class="rh-top">
        ${mark(rom, false)}
        <div class="rh-title">
          <h1 tabindex="-1" id="rom-title">${esc(rom.name)}<span class="ver">${esc(ver)}${rel.label && rel.label !== 'Release' ? ` · ${esc(rel.label)}` : ''}</span></h1>
          <div class="rh-sub">
            <span class="ch ch-${rel.channel}">${esc(L.CHANNELS[rel.channel].label)}</span>
            ${rel.variant ? `<span class="tag">${esc(L.VARIANTS[rel.variant])}</span>` : ''}
            ${rel.status ? `<span class="tag">${esc(rel.status)}</span>` : ''}
            <span class="tag mono">gale / gust</span>
          </div>
          <p class="rh-tagline">${esc(rel.summary || rom.tagline)}</p>
        </div>
      </div>
      ${factsHtml(rom, rel)}
      ${banner}
    </header>
    <div class="rom-layout">
      <div class="rom-main">
        ${statusBlock(rel)}
        ${notesBlock(rel)}
        ${guideBlock(rom, rel)}
        ${changelogBlock(rel)}
        ${historyBlock(rom, rel)}
        ${creditsBlock(rel)}
      </div>
      ${downloadPanel(rom, rel, viewingCurrent)}
    </div>
  </article>`;

}

/* ================================================================ ROUTER */
function parseRoute() {
  const h = decodeURIComponent(location.hash || '');
  if (h.startsWith('#/rom/')) {
    const parts = h.slice(6).split('/');
    return { view: 'rom', id: parts[0], tag: parts.slice(1).join('/') || null };
  }
  const anchor = h.replace(/^#\/?/, '');
  if (legacy.has(anchor)) return { view: 'rom', id: legacy.get(anchor), tag: null, replace: true };
  if (anchor in LEGACY_SECTIONS) return { view: 'home', anchor: LEGACY_SECTIONS[anchor], replace: true };
  return { view: 'home', anchor };
}

let currentView = 'home';
function route() {
  const r = parseRoute();
  if (r.replace) {
    history.replaceState(null, '', r.view === 'rom' ? `#/rom/${r.id}` : (r.anchor ? `#${r.anchor}` : '#/'));
  }
  const home = $('#view-home');
  const romView = $('#view-rom');
  const from = currentView;
  const go = () => {
    if (r.view === 'rom') {
      if (from === 'home') ui.lastHomeScroll = scrollY;
      home.hidden = true;
      romView.hidden = false;
      renderRom(r.id, r.tag);
      romView.classList.remove('view-in');
      void romView.offsetWidth;
      romView.classList.add('view-in');
      currentView = 'rom';
      const target = ui.pendingSection && document.getElementById(ui.pendingSection);
      ui.pendingSection = null;
      if (target) target.scrollIntoView({ behavior: 'instant', block: 'start' });
      else window.scrollTo({ top: 0, behavior: 'instant' });
      $('#rom-title')?.focus({ preventScroll: true });
    } else {
      romView.hidden = true;
      romView.innerHTML = '';
      home.hidden = false;
      document.title = 'Whytezz ROMs — Custom Android 17 ROMs for Redmi 13C & POCO C65';
      currentView = 'home';
      const el = r.anchor && document.getElementById(r.anchor);
      if (from === 'rom') {
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
        else window.scrollTo({ top: ui.lastHomeScroll, behavior: 'instant' });
      } else if (!r.anchor && location.hash === '#/') {
        window.scrollTo({ top: 0, behavior: reduced() ? 'instant' : 'smooth' });
      } else if (el && r.replace) {
        el.scrollIntoView({ block: 'start' });
      }
    }
    updateDock();
  };
  if (from !== r.view) withTransition(go); else go();
}

/* ============================================================ NAV STATE */
function initNavSpy() {
  const sections = ['roms', 'install', 'roadmap', 'faq', 'community'].map((id) => document.getElementById(id)).filter(Boolean);
  const set = (id) => {
    $$('.main-nav a').forEach((a) => a.setAttribute('aria-current', String(a.dataset.nav === id)));
    ui.activeSection = id;
    updateDock();
  };
  const io = new IntersectionObserver((entries) => {
    const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
    if (visible) set(visible.target.id);
    else if (scrollY < 200) set('');
  }, { rootMargin: '-35% 0px -55% 0px' });
  sections.forEach((s) => io.observe(s));
  const header = $('#site-header');
  const onScroll = () => {
    header.classList.toggle('scrolled', scrollY > 8);
    if (scrollY < 200 && currentView === 'home') set('');
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function updateDock() {
  const active = currentView === 'rom' ? 'roms' : ({ roms: 'roms', install: 'install' }[ui.activeSection] ?? (ui.activeSection ? '' : 'home'));
  $$('.dock [data-dock]').forEach((a) => a.setAttribute('aria-current', String(a.dataset.dock === active)));
}

/* ============================================================== DIALOGS */
function initMenu() {
  const dlg = $('#mobile-menu');
  const btn = $('#menu-btn');
  btn.addEventListener('click', () => { dlg.showModal(); btn.setAttribute('aria-expanded', 'true'); });
  dlg.addEventListener('close', () => btn.setAttribute('aria-expanded', 'false'));
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg || e.target.closest('[data-close]') || e.target.closest('a')) dlg.close();
  });
}

let paletteItems = [];
let paletteIndex = 0;
function paletteSource() {
  const items = [];
  for (const rom of roms) {
    const rels = L.currentReleases(rom);
    const main = rels[0];
    items.push({ group: 'ROMs', type: 'rom', rom, title: rom.name, sub: `${main.version} · ${L.CHANNELS[main.channel].label}${main.android ? ` · Android ${main.android}` : ''}`, href: `#/rom/${rom.id}`, text: L.searchText(rom) });
  }
  for (const rom of roms) {
    for (const rel of L.currentReleases(rom)) {
      const p = L.primaryDownload(rel);
      if (!p) continue;
      const variant = L.currentReleases(rom).length > 1 ? ` ${L.VARIANTS[rel.variant]}` : '';
      items.push({ group: 'Downloads', type: 'download', rom, title: `Download ${rom.name} ${rel.version}${variant}`, sub: p.external ? `${p.host}${p.size ? ` · ${p.size}` : ''}` : `${p.name} · ${p.size}`, href: p.url, external: p.external, text: `download ${L.searchText(rom)} ${variant}`.toLowerCase() });
    }
  }
  for (const rom of roms.filter((r) => r.guide)) {
    items.push({ group: 'Guides', type: 'guide', rom, title: `Install guide · ${rom.name}`, sub: 'Step-by-step instructions', href: `#/rom/${rom.id}`, section: 'sec-install', text: `install guide flash how ${rom.name}`.toLowerCase() });
  }
  items.push(
    { group: 'Links', icon: 'i-book', title: 'Install & support', sub: 'Requirements, checksums, logs', href: '#install', text: 'install support help checksum verify logs bug root gapps' },
    { group: 'Links', icon: 'i-info', title: 'FAQ', sub: 'Frequently asked questions', href: '#faq', text: 'faq questions bootloader data' },
    { group: 'Links', icon: 'i-telegram', title: 'Join Telegram', sub: 't.me/whytezz_roms', href: SITE.telegram, external: true, text: 'telegram community chat support' },
    { group: 'Links', icon: 'i-github', title: 'dewil-dev on GitHub', sub: 'Repositories and kernel source', href: SITE.github, external: true, text: 'github source kernel repositories maintainer' },
  );
  return items;
}

function renderPalette(q) {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const all = paletteSource();
  paletteItems = all.filter((it) => {
    if (!terms.length) return it.group === 'ROMs' || it.group === 'Links';
    const hay = `${it.title} ${it.sub} ${it.text ?? ''}`.toLowerCase();
    return terms.every((t) => hay.includes(t));
  }).slice(0, 30);
  paletteIndex = 0;
  const list = $('#palette-list');
  if (!paletteItems.length) {
    list.innerHTML = `<li class="palette-empty" role="presentation">No results for “${esc(q)}”</li>`;
    $('#palette-input').removeAttribute('aria-activedescendant');
    return;
  }
  let html = '';
  let group = '';
  paletteItems.forEach((it, i) => {
    if (it.group !== group) { group = it.group; html += `<li class="palette-group" role="presentation">${esc(group)}</li>`; }
    const lead = it.rom ? mark(it.rom) : `<span class="pi-icon">${icon(it.icon)}</span>`;
    html += `<li class="palette-item" role="option" id="pi-${i}" data-i="${i}" aria-selected="${i === 0}">${lead}<span class="pi-main"><span>${esc(it.title)}</span><span class="pi-sub">${esc(it.sub)}</span></span>${icon(it.external ? 'i-external' : it.type === 'download' ? 'i-download' : 'i-arrow', 'ic pi-go')}</li>`;
  });
  list.innerHTML = html;
  $('#palette-input').setAttribute('aria-activedescendant', 'pi-0');
}

function movePalette(delta) {
  if (!paletteItems.length) return;
  paletteIndex = (paletteIndex + delta + paletteItems.length) % paletteItems.length;
  $$('.palette-item').forEach((el) => el.setAttribute('aria-selected', String(+el.dataset.i === paletteIndex)));
  const el = $(`#pi-${paletteIndex}`);
  el?.scrollIntoView({ block: 'nearest' });
  $('#palette-input').setAttribute('aria-activedescendant', `pi-${paletteIndex}`);
}

function runPalette(i) {
  const it = paletteItems[i];
  if (!it) return;
  $('#search-dialog').close();
  if (it.external) { window.open(it.href, '_blank', 'noopener'); return; }
  if (it.type === 'download') { location.href = it.href; return; }
  if (it.section) ui.pendingSection = it.section;
  if (location.hash === it.href) route(); else location.hash = it.href;
}

function openPalette(prefill = '') {
  const dlg = $('#search-dialog');
  if (dlg.open) return;
  popovers.forEach((p) => p.close());
  $('#mobile-menu').open && $('#mobile-menu').close();
  const input = $('#palette-input');
  input.value = prefill;
  renderPalette(prefill);
  dlg.showModal();
  input.focus();
}

function initPalette() {
  const dlg = $('#search-dialog');
  const input = $('#palette-input');
  $('#open-search').addEventListener('click', () => openPalette());
  $('.dock [data-dock="search"]').addEventListener('click', () => openPalette());
  input.addEventListener('input', () => renderPalette(input.value));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); movePalette(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); movePalette(-1); }
    else if (e.key === 'Enter') { e.preventDefault(); runPalette(paletteIndex); }
  });
  $('#palette-list').addEventListener('click', (e) => {
    const li = e.target.closest('.palette-item');
    if (li) runPalette(+li.dataset.i);
  });
  $('#palette-list').addEventListener('mousemove', (e) => {
    const li = e.target.closest('.palette-item');
    if (li && +li.dataset.i !== paletteIndex) movePalette(+li.dataset.i - paletteIndex);
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); openPalette(); }
    else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      if (currentView === 'home' && $('#q').getBoundingClientRect().top < innerHeight && $('#q').getBoundingClientRect().bottom > 0) $('#q').focus();
      else openPalette();
    } else if (e.key === 'Escape') popovers.forEach((p) => p.close(true));
  });
}

/* ================================================================ COPY */
let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.innerHTML = `${icon('i-check')}${esc(msg)}`;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;opacity:0;left:-9999px';
    document.body.append(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    return ok;
  }
}

function initCopy() {
  const handle = async (el) => {
    const ok = await copyText(el.dataset.copy);
    toast(ok ? `Copied${el.dataset.copyLabel ? ` ${el.dataset.copyLabel}` : ''}` : 'Select the text to copy it');
    if (ok && el.classList.contains('copy')) {
      el.classList.add('done');
      el.innerHTML = icon('i-check');
      setTimeout(() => { el.classList.remove('done'); el.innerHTML = icon('i-copy'); }, 1400);
    }
  };
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-copy]');
    if (el) { e.preventDefault(); handle(el); }
    const g = e.target.closest('[data-section]');
    if (g) ui.pendingSection = g.dataset.section;
  });
  document.addEventListener('keydown', (e) => {
    const el = e.target.closest?.('.hash[data-copy]');
    if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); handle(el); }
  });
}

/* ========================================================== ROM VIEW UI */
function initRomView() {
  $('#view-rom').addEventListener('click', (e) => {
    const b = e.target.closest('[data-variant-tag]');
    if (!b) return;
    const id = parseRoute().id;
    ui.variant[id] = b.dataset.variantTag;
    if (parseRoute().tag) history.replaceState(null, '', `#/rom/${id}`);
    const y = scrollY;
    withTransition(() => { renderRom(id, null); window.scrollTo({ top: y, behavior: 'instant' }); });
    requestAnimationFrame(() => $(`[data-variant-tag="${CSS.escape(b.dataset.variantTag)}"]`)?.focus());
  });
}

/* ================================================================ SYNC */
function setSync(level, text) {
  const el = $('#sync-status');
  el.dataset.level = level;
  $('.sync-text', el).textContent = text;
}

function relTime(ms) {
  const s = Math.round((Date.now() - ms) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  return `${Math.round(s / 3600)} h ago`;
}

async function syncGitHub() {
  const client = createGitHubClient();
  const repos = roms.filter((r) => r.repo);
  const results = await Promise.all(repos.map(async (rom) => {
    const res = await client.releases(rom.repo);
    if (res.releases) {
      try { L.mergeApiReleases(rom, res.releases); } catch (err) { console.warn('[whytezz] could not merge', rom.repo, err); }
    }
    return res;
  }));
  sync.loading = false;
  const s = summarizeSync(results);
  sync.summary = s;
  let text = s.text;
  if (s.fetchedAt) text += ` · ${relTime(s.fetchedAt)}`;
  if (s.resetAt) text += ` · retry after ${new Date(s.resetAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  setSync(s.level, text);

  renderSeg();
  renderFilterPop();
  renderList();
  renderHero();
  if (currentView === 'rom') {
    const active = document.activeElement;
    const keepFocus = active && $('#view-rom').contains(active) && active !== $('#rom-title');
    const r = parseRoute();
    const y = scrollY;
    if (!keepFocus) { renderRom(r.id, r.tag); window.scrollTo({ top: y, behavior: 'instant' }); }
    else active.addEventListener('blur', () => { if (currentView === 'rom') { const yy = scrollY; renderRom(r.id, r.tag); window.scrollTo({ top: yy, behavior: 'instant' }); } }, { once: true });
  }
}

/* ================================================================ BOOT */
function boot() {
  initTheme();
  initWinter();
  bindPopover($('#theme-btn'), $('#theme-menu'));
  renderHero();
  initCatalog();
  renderGuides();
  renderRoadmap();
  renderCommunity();
  initMenu();
  initPalette();
  initCopy();
  initRomView();
  initNavSpy();
  addEventListener('hashchange', route);
  route();
  if (roms.some((r) => r.repo)) {
    const start = () => syncGitHub().catch((err) => {
      sync.loading = false;
      console.warn('[whytezz] GitHub sync failed', err);
      setSync('warn', 'GitHub unavailable · showing verified saved data');
    });
    if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 1200 }); else setTimeout(start, 200);
  } else {
    sync.loading = false;
    setSync('ok', 'Saved release information');
  }
}

boot();
