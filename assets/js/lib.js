/**
 * Pure, DOM-free helpers. Unit-tested in tests/lib.test.mjs.
 */

export const OWNER = 'dewil-dev';

export const CHANNELS = {
  release: { label: 'Release', order: 0 },
  beta: { label: 'Beta', order: 1 },
  experimental: { label: 'Experimental', order: 2 },
};

export const VARIANTS = { vanilla: 'Vanilla', gapps: 'GApps' };

/* ----------------------------------------------------------------- text */

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

export function safeUrl(url) {
  try {
    const u = new URL(String(url));
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null;
  } catch {
    return null;
  }
}

/* ---------------------------------------------------------------- sizes */

const UNITS = { bytes: 1, byte: 1, b: 1, kb: 1024, mb: 1024 ** 2, gb: 1024 ** 3 };

/** GitHub shows binary sizes with "GB/MB/KB" labels — we match that. */
export function formatBytes(n) {
  if (!Number.isFinite(n) || n < 0) return '';
  if (n >= 1024 ** 3) return `${(n / 1024 ** 3).toFixed(2)} GB`;
  if (n >= 1024 ** 2) return `${Math.round(n / 1024 ** 2)} MB`;
  if (n >= 1024) return `${Math.round(n / 1024)} KB`;
  return `${n} Bytes`;
}

export function parseSize(label) {
  const m = /^\s*([\d.]+)\s*([a-z]+)\s*$/i.exec(String(label ?? ''));
  if (!m) return 0;
  return Math.round(parseFloat(m[1]) * (UNITS[m[2].toLowerCase()] ?? 0));
}

/* ---------------------------------------------------------------- dates */

export function formatDate(iso, style = 'medium') {
  if (!iso) return '';
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
  if (Number.isNaN(d.getTime())) return '';
  const opts = style === 'short'
    ? { month: 'short', day: 'numeric', timeZone: 'UTC' }
    : { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' };
  return d.toLocaleDateString('en-US', opts);
}

/** "2026-12-01" | "2026-11" → "December 2026" */
export function formatSpl(spl) {
  if (!spl) return '';
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(spl);
  if (!m) return spl;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, 1));
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function formatSplShort(spl) {
  if (!spl) return '';
  const m = /^(\d{4})-(\d{2})/.exec(spl);
  if (!m) return spl;
  return new Date(Date.UTC(+m[1], +m[2] - 1, 1)).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export const time = (iso) => (iso ? new Date(iso).getTime() || 0 : 0);

/** Short kernel label used in compact UI: "Linux 4.19.325 Mayuri" → "4.19.325" */
export function kernelShort(k) {
  const m = /(\d+\.\d+(?:\.\d+)?)/.exec(k ?? '');
  return m ? m[1] : '';
}
export function kernelSeries(k) {
  const m = /(\d+\.\d+)/.exec(k ?? '');
  return m ? m[1] : '';
}

/* --------------------------------------------------------------- assets */

/**
 * Classify a release file so the UI can clearly separate the ROM ZIP from
 * boot images, optional images and checksum files.
 */
export function classifyAsset(name) {
  const n = String(name);
  const low = n.toLowerCase();
  if (/\.(sha256sum|sha256|md5sum|md5)$/.test(low) || low === 'sha256sums' || low === 'md5sums') {
    let label = 'Checksum file';
    if (low === 'sha256sums') label = 'All checksums';
    else if (low.startsWith('images.')) label = 'Image checksums';
    else if (/\.zip\.(sha256sum|sha256)$/.test(low)) label = 'ROM checksum';
    return { role: 'checksum', label, order: 40 };
  }
  if (low.endsWith('.zip')) return { role: 'rom', label: 'ROM package', order: 0 };
  if (low === 'boot.img') return { role: 'image', label: 'Boot image', order: 10 };
  if (low === 'dtbo.img') return { role: 'image', label: 'DTBO image', order: 11 };
  if (low === 'vendor_boot.img') return { role: 'image', label: 'Vendor boot image', order: 12 };
  if (low === 'init_boot.img') return { role: 'image', label: 'Init boot image', order: 13 };
  if (/^vbmeta.*\.img$/.test(low)) {
    const part = low.replace(/\.img$/, '');
    return { role: 'optional', label: part === 'vbmeta' ? 'Verified boot metadata' : `Verified boot metadata (${part.replace('vbmeta_', '')})`, order: 30 };
  }
  if (low.endsWith('.img')) return { role: 'image', label: 'Partition image', order: 20 };
  return { role: 'other', label: 'File', order: 50 };
}

export function sortAssets(list) {
  return [...list].sort((a, b) => a.kind.order - b.kind.order || a.name.localeCompare(b.name));
}

export function assetUrl(repo, tag, name) {
  return `https://github.com/${OWNER}/${repo}/releases/download/${encodeURIComponent(tag)}/${encodeURIComponent(name)}`;
}

/** Normalise a static asset entry. */
export function normalizeAsset(a, repo, tag) {
  const bytes = a.bytes ?? parseSize(a.size);
  return {
    name: a.name,
    bytes,
    size: a.size ?? formatBytes(bytes),
    sha256: a.sha256 ?? null,
    url: a.url ?? assetUrl(repo, tag, a.name),
    kind: classifyAsset(a.name),
  };
}

/* ------------------------------------------------------------- releases */

export function deriveChannel({ prerelease, tag = '', name = '' }) {
  if (/(^|[-._ ])(test|exp|experimental|canary|debug)([-._ \d]|$)/i.test(`${tag} ${name}`)) return 'experimental';
  return prerelease ? 'beta' : 'release';
}

export function deriveVariant(tag = '', name = '') {
  return /gapps/i.test(`${tag} ${name}`) ? 'gapps' : 'vanilla';
}

export function deriveLabel(tag = '', name = '', channel = 'release') {
  const parts = String(name).split('|').map((s) => s.trim()).filter(Boolean);
  const tail = parts.slice(1).filter((p) => !/^(vanilla|gapps|android\s*\d+)$/i.test(p));
  if (tail.length) return tail[tail.length - 1];
  const m = /beta\.?(\d+)/i.exec(tag);
  if (m) return `Beta ${m[1]}`;
  return CHANNELS[channel]?.label ?? 'Release';
}

export function versionFromTag(tag = '') {
  const m = /^v?(\d+(?:\.\d+)*)/i.exec(tag);
  return m ? m[1] : tag;
}

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

/** Pull structured metadata out of a GitHub release body (only explicit statements). */
export function parseNotesMeta(body = '') {
  const text = String(body);
  const meta = {};
  const android = /android[:\s*]*\**\s*(\d{2})\b/i.exec(text);
  if (android) meta.android = android[1];
  const kernel = /kernel[:*\s]*\**\s*((?:linux\s+)?\d+\.\d+\.\d+[\w.-]*(?:\s+mayuri)?)/i.exec(text)
    || /(linux\s+\d+\.\d+\.\d+[\w.-]*(?:\s+mayuri)?)/i.exec(text)
    || /(mayuri\s+\d+\.\d+\.\d+)/i.exec(text);
  if (kernel) meta.kernel = kernel[1].replace(/^linux/i, 'Linux').trim();
  const splIso = /security patch[^\n]*?\((\d{4}-\d{2}-\d{2})\)/i.exec(text);
  const splWord = /security patch[:*\s]*\**\s*([a-z]+)\s+(\d{4})/i.exec(text) || /([a-z]+)\s+(\d{4})\s+(?:android\s+)?security patch/i.exec(text);
  if (splIso) meta.spl = splIso[1];
  else if (splWord) {
    const mi = MONTHS.indexOf(splWord[1].toLowerCase());
    if (mi >= 0) meta.spl = `${splWord[2]}-${String(mi + 1).padStart(2, '0')}`;
  }
  const bd = /build date[:*\s]*\**\s*([a-z]+)\s+(\d{1,2}),\s*(\d{4})/i.exec(text);
  if (bd) {
    const mi = MONTHS.indexOf(bd[1].toLowerCase());
    if (mi >= 0) meta.buildDate = `${bd[3]}-${String(mi + 1).padStart(2, '0')}-${bd[2].padStart(2, '0')}`;
  }
  return meta;
}

/** Extract an external ROM download link (e.g. Google Drive) from release notes. */
export function findExternalDownload(body = '') {
  const m = /\[([^\]]+)\]\((https:\/\/drive\.google\.com\/[^)\s]+)\)/i.exec(body) || /(https:\/\/drive\.google\.com\/[^\s)]+)/i.exec(body);
  if (!m) return null;
  const url = safeUrl(m[2] ?? m[1]);
  return url ? { kind: 'rom', label: 'Download from Google Drive', host: 'Google Drive', url, note: m[2] ? m[1] : '' } : null;
}

/** Normalise a static release definition. */
export function normalizeRelease(rel, rom) {
  const assets = sortAssets((rel.assets ?? []).map((a) => normalizeAsset(a, rom.repo, rel.tag)));
  return {
    ...rel,
    channel: rel.channel ?? 'release',
    assets,
    external: rel.external ?? [],
    url: rom.repo && !String(rel.tag).startsWith('telegram') ? `https://github.com/${OWNER}/${rom.repo}/releases/tag/${encodeURIComponent(rel.tag)}` : null,
    source: rel.source ?? 'static',
    body: rel.body ?? null,
  };
}

export function normalizeRom(rom) {
  const releases = new Map();
  for (const r of rom.releases) releases.set(r.tag, normalizeRelease(r, rom));
  const n = { ...rom, releases, current: [...rom.current], updated: false };
  n.order = orderReleases(n);
  return n;
}

export function orderReleases(rom) {
  return [...rom.releases.values()].sort((a, b) => time(b.published) - time(a.published)).map((r) => r.tag);
}

/** The main download of a release: ROM ZIP asset or external host. */
export function primaryDownload(rel) {
  if (!rel) return null;
  const zip = rel.assets.find((a) => a.kind.role === 'rom');
  if (zip) return { type: 'asset', label: 'Download ROM', url: zip.url, size: zip.size, bytes: zip.bytes, name: zip.name, external: false };
  const ext = rel.external.find((e) => e.kind === 'rom');
  if (ext) return { type: 'external', label: ext.label, url: ext.url, size: ext.size ?? '', bytes: parseSize(ext.size), host: ext.host, external: true, note: ext.note };
  return null;
}

export const currentReleases = (rom) => rom.current.map((t) => rom.releases.get(t)).filter(Boolean);
export const mainRelease = (rom) => currentReleases(rom)[0] ?? rom.releases.get(rom.order[0]);

/* ------------------------------------------------------ GitHub merging */

function validApiRelease(api, repo) {
  const base = `https://github.com/${OWNER}/${repo}/releases/`;
  return api && !api.draft && typeof api.tag_name === 'string' && typeof api.html_url === 'string' && api.html_url.startsWith(`${base}tag/`);
}

function apiAssets(api, repo) {
  const base = `https://github.com/${OWNER}/${repo}/releases/download/`;
  return sortAssets((api.assets ?? [])
    .filter((a) => typeof a?.browser_download_url === 'string' && a.browser_download_url.startsWith(base) && typeof a.name === 'string')
    .map((a) => ({
      name: a.name,
      bytes: Number(a.size) || 0,
      size: formatBytes(Number(a.size) || 0),
      sha256: typeof a.digest === 'string' && a.digest.startsWith('sha256:') ? a.digest.slice(7) : null,
      url: a.browser_download_url,
      kind: classifyAsset(a.name),
    })));
}

/**
 * Merge GitHub API releases into a normalised ROM (mutates and returns it).
 * - Known releases keep curated metadata; assets, sizes, dates and notes come from GitHub.
 * - New releases are added with metadata parsed only from explicit statements.
 * - For `track: 'auto'` ROMs, the newest non-experimental release that has a
 *   downloadable ROM becomes current for its variant.
 */
export function mergeApiReleases(rom, apiList) {
  if (!rom.repo || !Array.isArray(apiList)) return rom;
  for (const api of apiList) {
    if (!validApiRelease(api, rom.repo)) continue;
    const tag = api.tag_name;
    const assets = apiAssets(api, rom.repo);
    const body = typeof api.body === 'string' ? api.body : '';
    const existing = rom.releases.get(tag);
    if (existing) {
      if (assets.length) {
        // keep curated checksums if the API does not expose digests
        for (const a of assets) {
          const old = existing.assets.find((o) => o.name === a.name);
          if (!a.sha256 && old?.sha256) a.sha256 = old.sha256;
        }
        existing.assets = assets;
      }
      if (api.published_at) existing.published = api.published_at;
      if (api.name) existing.title = api.name;
      existing.body = body || existing.body;
      existing.url = api.html_url;
      existing.source = 'github';
      const meta = parseNotesMeta(body);
      for (const k of ['android', 'kernel', 'spl', 'buildDate']) if (existing[k] == null && meta[k]) existing[k] = meta[k];
      if (!existing.external.length && !assets.some((a) => a.kind.role === 'rom')) {
        const ext = findExternalDownload(body);
        if (ext) existing.external = [ext];
      }
    } else {
      const channel = deriveChannel({ prerelease: !!api.prerelease, tag, name: api.name ?? '' });
      const meta = parseNotesMeta(body);
      const ext = assets.some((a) => a.kind.role === 'rom') ? null : findExternalDownload(body);
      rom.releases.set(tag, {
        tag,
        title: api.name || tag,
        version: versionFromTag(tag),
        label: deriveLabel(tag, api.name ?? '', channel),
        channel,
        variant: deriveVariant(tag, api.name ?? ''),
        published: api.published_at ?? null,
        buildDate: meta.buildDate ?? null,
        android: meta.android ?? null,
        kernel: meta.kernel ?? null,
        spl: meta.spl ?? null,
        buildType: null,
        assets,
        external: ext ? [ext] : [],
        url: api.html_url,
        body,
        source: 'github',
        discovered: true,
      });
    }
  }
  rom.order = orderReleases(rom);

  if (rom.track === 'auto') {
    rom.current = rom.current.map((tag) => {
      const cur = rom.releases.get(tag);
      if (!cur) return tag;
      const candidate = rom.order
        .map((t) => rom.releases.get(t))
        .find((r) => r.variant === cur.variant && r.channel !== 'experimental' && primaryDownload(r));
      if (candidate && candidate.tag !== tag && time(candidate.published) > time(cur.published)) {
        rom.updated = true;
        return candidate.tag;
      }
      return tag;
    });
  }
  return rom;
}

/* ------------------------------------------------------- catalog logic */

export function romFacets(rom) {
  const rels = currentReleases(rom);
  const main = rels[0] ?? {};
  const variants = [...new Set(rels.map((r) => r.variant).filter(Boolean))];
  const prim = primaryDownload(main);
  return {
    channel: main.channel ?? 'release',
    android: main.android ?? null,
    kernel: kernelSeries(main.kernel) || null,
    variants,
    source: rom.repo ? 'github' : 'telegram',
    published: rels.reduce((m, r) => Math.max(m, time(r.published)), 0),
    bytes: prim?.bytes ?? 0,
  };
}

export function searchText(rom) {
  const rels = currentReleases(rom);
  return [
    rom.name, rom.shortName, rom.id, rom.tagline,
    ...rels.flatMap((r) => [r.version, r.label, r.codename, r.tag, r.android && `android ${r.android}`, r.kernel, r.variant, r.channel, r.buildType, ...r.assets.map((a) => a.name)]),
    'gale gust redmi 13c poco c65',
  ].filter(Boolean).join(' ').toLowerCase();
}

export function matchesQuery(rom, q) {
  const terms = String(q ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return true;
  const hay = searchText(rom);
  return terms.every((t) => hay.includes(t));
}

/**
 * state = { q, channel: 'all'|'release'|'beta'|'experimental', variants:Set, android:Set, kernel:Set, source:Set, sort }
 */
export function filterRoms(roms, state) {
  return roms.filter((rom) => {
    const f = romFacets(rom);
    if (state.channel && state.channel !== 'all' && f.channel !== state.channel) return false;
    if (state.variants?.size && !f.variants.some((v) => state.variants.has(v))) return false;
    if (state.android?.size && !state.android.has(f.android)) return false;
    if (state.kernel?.size && !state.kernel.has(f.kernel)) return false;
    if (state.source?.size && !state.source.has(f.source)) return false;
    return matchesQuery(rom, state.q);
  });
}

export function sortRoms(roms, sort = 'recommended') {
  const list = [...roms];
  const by = {
    recommended: (a, b) => CHANNELS[romFacets(a).channel].order - CHANNELS[romFacets(b).channel].order || romFacets(b).published - romFacets(a).published,
    newest: (a, b) => romFacets(b).published - romFacets(a).published,
    name: (a, b) => a.name.localeCompare(b.name),
    size: (a, b) => romFacets(a).bytes - romFacets(b).bytes,
  }[sort] ?? (() => 0);
  return list.sort((a, b) => by(a, b) || a.name.localeCompare(b.name));
}

export function facetCounts(roms) {
  const counts = { channel: {}, variants: {}, android: {}, kernel: {}, source: {} };
  for (const rom of roms) {
    const f = romFacets(rom);
    counts.channel[f.channel] = (counts.channel[f.channel] ?? 0) + 1;
    for (const v of f.variants) counts.variants[v] = (counts.variants[v] ?? 0) + 1;
    if (f.android) counts.android[f.android] = (counts.android[f.android] ?? 0) + 1;
    if (f.kernel) counts.kernel[f.kernel] = (counts.kernel[f.kernel] ?? 0) + 1;
    counts.source[f.source] = (counts.source[f.source] ?? 0) + 1;
  }
  return counts;
}

/* -------------------------------------------------------------- markdown */

function inline(md) {
  let s = esc(md);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, text, href) => {
    const raw = href.replace(/&amp;/g, '&');
    const url = safeUrl(raw);
    return url ? `<a href="${esc(url)}" rel="noopener" target="_blank">${text}</a>` : text;
  });
  s = s.replace(/(^|[\s>])(https:\/\/[^\s<]+)/g, (m, pre, href) => {
    const url = safeUrl(href.replace(/&amp;/g, '&'));
    return url ? `${pre}<a href="${esc(url)}" rel="noopener" target="_blank">${href}</a>` : m;
  });
  return s;
}

/** Minimal, safe Markdown → HTML for GitHub release notes. Input is escaped first. */
export function renderMarkdown(md) {
  const lines = String(md ?? '').replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let list = null;
  let para = [];
  let code = null;
  const flushPara = () => { if (para.length) { out.push(`<p>${para.map(inline).join('<br>')}</p>`); para = []; } };
  const flushList = () => { if (list) { out.push(`<${list.type}>${list.items.map((i) => `<li>${inline(i)}</li>`).join('')}</${list.type}>`); list = null; } };
  for (const raw of lines) {
    const line = raw.replace(/\s+$/, '');
    if (code) {
      if (/^```/.test(line.trim())) { out.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`); code = null; } else code.push(raw);
      continue;
    }
    if (/^```/.test(line.trim())) { flushPara(); flushList(); code = []; continue; }
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) { flushPara(); flushList(); const lvl = Math.min(6, h[1].length + 2); out.push(`<h${lvl}>${inline(h[2])}</h${lvl}>`); continue; }
    const li = /^\s*(?:[-*+]|(\d+)[.)])\s+(.*)$/.exec(line);
    if (li) {
      flushPara();
      const type = li[1] ? 'ol' : 'ul';
      if (!list || list.type !== type) { flushList(); list = { type, items: [] }; }
      list.items.push(li[2]);
      continue;
    }
    if (/^\s*(?:---|\*\*\*)\s*$/.test(line)) { flushPara(); flushList(); out.push('<hr>'); continue; }
    if (!line.trim()) { flushPara(); flushList(); continue; }
    if (list && /^\s{2,}\S/.test(raw)) { list.items[list.items.length - 1] += ` ${line.trim()}`; continue; }
    flushList();
    para.push(line.trim());
  }
  if (code) out.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`);
  flushPara();
  flushList();
  return out.join('');
}
