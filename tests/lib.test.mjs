// Run: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../assets/js/lib.js';
import { ROMS } from '../assets/js/data.js';
import { createGitHubClient, summarizeSync } from '../assets/js/github.js';

const roms = () => ROMS.map(L.normalizeRom);

test('every ROM has a current release with a primary download', () => {
  for (const rom of roms()) {
    const cur = L.currentReleases(rom);
    assert.ok(cur.length, `${rom.id} has current releases`);
    for (const r of cur) assert.ok(L.primaryDownload(r), `${rom.id} ${r.tag} has a primary download`);
  }
});

test('all 8 previously listed ROMs are preserved', () => {
  const ids = roms().map((r) => r.legacyId).sort();
  assert.deepEqual(ids, ['crdroid', 'derpfest', 'evo', 'infinity-stable', 'lineage', 'rising', 'superior', 'voltage']);
});

test('static download URLs match the verified GitHub URLs', () => {
  const rom = roms().find((r) => r.id === 'evolution-x');
  const rel = rom.releases.get('v12.4');
  assert.equal(L.primaryDownload(rel).url, 'https://github.com/dewil-dev/evolution_gale_releases/releases/download/v12.4/EvolutionX-17.0-20261201-gale-12.4-Vanilla-Unofficial.zip');
  const der = roms().find((r) => r.id === 'derpfest');
  assert.equal(L.primaryDownload(der.releases.get('v17-gapps-beta.1')).url, 'https://drive.google.com/open?id=1iXyIWKcy9YveQqCzqn1XMAg2v-IoFYrd');
  assert.equal(L.primaryDownload(roms().find((r) => r.id === 'crdroid').releases.get('telegram-13')).url, 'https://t.me/whytezz_files/36?single');
});

test('every SHA-256 is 64 hex chars and every asset has a size', () => {
  for (const rom of roms()) for (const rel of rom.releases.values()) for (const a of rel.assets) {
    assert.match(a.sha256, /^[0-9a-f]{64}$/, `${rom.id} ${a.name}`);
    assert.ok(a.bytes > 0, `${rom.id} ${a.name} size`);
  }
});

test('asset classification separates ROM, images, vbmeta and checksums', () => {
  assert.equal(L.classifyAsset('lineage-24.0-20261202-UNOFFICIAL-gale.zip').role, 'rom');
  assert.equal(L.classifyAsset('lineage-24.0-20261202-UNOFFICIAL-gale.zip.sha256sum').role, 'checksum');
  assert.equal(L.classifyAsset('lineage-24.0-20261202-UNOFFICIAL-gale.zip.sha256sum').label, 'ROM checksum');
  assert.equal(L.classifyAsset('SHA256SUMS').label, 'All checksums');
  assert.equal(L.classifyAsset('images.sha256sum').label, 'Image checksums');
  assert.equal(L.classifyAsset('boot.img').role, 'image');
  assert.equal(L.classifyAsset('dtbo.img').role, 'image');
  assert.equal(L.classifyAsset('vendor_boot.img').role, 'image');
  assert.equal(L.classifyAsset('vbmeta.img').role, 'optional');
  assert.equal(L.classifyAsset('vbmeta_system.img').role, 'optional');
});

test('formatBytes matches GitHub-style labels', () => {
  assert.equal(L.formatBytes(64 * 1024 ** 2), '64 MB');
  assert.equal(L.formatBytes(Math.round(1.31 * 1024 ** 3)), '1.31 GB');
  assert.equal(L.formatBytes(65536), '64 KB');
  assert.equal(L.formatBytes(278), '278 Bytes');
  assert.equal(L.parseSize('1.35 GB'), Math.round(1.35 * 1024 ** 3));
});

test('channel / variant / label derivation', () => {
  assert.equal(L.deriveChannel({ prerelease: true, tag: 'v12.4-isp-test.3', name: '' }), 'experimental');
  assert.equal(L.deriveChannel({ prerelease: true, tag: 'v12.4-vcodec-test.1', name: '' }), 'experimental');
  assert.equal(L.deriveChannel({ prerelease: true, tag: 'v6.4-beta.2', name: '' }), 'beta');
  assert.equal(L.deriveChannel({ prerelease: false, tag: 'v12.5', name: '' }), 'release');
  assert.equal(L.deriveVariant('v17-gapps-beta.2', ''), 'gapps');
  assert.equal(L.deriveLabel('v24.0-beta.2', 'LineageOS 24.0 | Android 17 | Beta 2', 'beta'), 'Beta 2');
  assert.equal(L.deriveLabel('v12.4-beta.3', 'Evolution X 12.4 | Beta 3 | Vanilla', 'beta'), 'Beta 3');
  assert.equal(L.deriveLabel('v9-beta.2', 'RisingOS 9 — Public Beta 2', 'beta'), 'Beta 2');
});

test('release-note metadata parsing only uses explicit statements', () => {
  const m = L.parseNotesMeta('## Build information\n- Android: 17\n- Kernel: Linux 4.19.325\n- Security patch: November 2026\n- Build date: December 5, 2026');
  assert.deepEqual(m, { android: '17', kernel: 'Linux 4.19.325', spl: '2026-11', buildDate: '2026-12-05' });
  assert.equal(L.parseNotesMeta('- December 2026 security patch (2026-12-01)').spl, '2026-12-01');
  assert.equal(L.parseNotesMeta('Android 17, November 2026 security patch, Mayuri 4.19.325 kernel.').kernel, 'Mayuri 4.19.325');
  assert.deepEqual(L.parseNotesMeta('nothing here'), {});
});

test('search, filters and sorting', () => {
  const list = roms();
  const q = (s) => L.filterRoms(list, { q: s, channel: 'all', variants: new Set(), android: new Set(), kernel: new Set(), source: new Set() }).map((r) => r.id);
  assert.deepEqual(q('infinity'), ['infinity-x']);
  assert.deepEqual(q('4.19.325-cip133'), ['risingos']);
  assert.deepEqual(q('voltage-6.4-gale'), ['voltageos']);
  assert.equal(q('gale').length, 8);
  const st = (o) => L.filterRoms(list, { q: '', channel: 'all', variants: new Set(), android: new Set(), kernel: new Set(), source: new Set(), ...o }).map((r) => r.id);
  assert.deepEqual(st({ channel: 'release' }).sort(), ['crdroid', 'evolution-x', 'infinity-x']);
  assert.equal(st({ channel: 'beta' }).length, 5);
  assert.deepEqual(st({ variants: new Set(['gapps']) }), ['derpfest']);
  assert.deepEqual(st({ source: new Set(['telegram']) }), []);
  assert.equal(st({ kernel: new Set(['4.19']) }).length, 8);
  assert.equal(st({ android: new Set(['17']) }).length, 8);
  const newest = L.sortRoms(list, 'newest').map((r) => r.id);
  assert.equal(newest[0], 'crdroid');
  const rec = L.sortRoms(list, 'recommended').map((r) => L.romFacets(r).channel);
  assert.deepEqual(rec, [...rec].sort((a, b) => L.CHANNELS[a].order - L.CHANNELS[b].order));
  const size = L.sortRoms(list, 'size').map((r) => L.romFacets(r).bytes);
  assert.deepEqual(size, [...size].sort((a, b) => a - b));
  assert.deepEqual(L.sortRoms(list, 'name').map((r) => r.name), [...list.map((r) => r.name)].sort((a, b) => a.localeCompare(b)));
});

test('markdown renderer escapes HTML and blocks unsafe links', () => {
  const html = L.renderMarkdown('## Title\n<script>alert(1)</script>\n- [ok](https://x.dev)\n- [bad](javascript:alert(1))\n```\nfastboot <x>\n```');
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(html.includes('href="https://x.dev/"'));
  assert.ok(!html.includes('javascript:'));
  assert.ok(html.includes('<pre><code>fastboot &lt;x&gt;</code></pre>'));
  assert.ok(html.includes('<h4>Title</h4>'));
});

/* ---------------------------------------------------------- API merge */
const apiRel = (o) => ({ draft: false, prerelease: true, published_at: '2026-12-10T10:00:00Z', body: '', assets: [], ...o });

test('API merge updates sizes, keeps curated metadata, rejects foreign URLs', () => {
  const rom = roms().find((r) => r.id === 'voltageos');
  L.mergeApiReleases(rom, [apiRel({
    tag_name: 'v6.4-beta.1', name: 'VoltageOS 6.4 | Android 17 | Public Beta 1', published_at: '2026-12-04T02:34:10Z',
    html_url: 'https://github.com/dewil-dev/voltage_gale_releases/releases/tag/v6.4-beta.1',
    assets: [
      { name: 'voltage-6.4-gale-20261203-2323-UNOFFICIAL.zip', size: 1256000000, browser_download_url: 'https://github.com/dewil-dev/voltage_gale_releases/releases/download/v6.4-beta.1/voltage-6.4-gale-20261203-2323-UNOFFICIAL.zip', digest: 'sha256:' + 'a'.repeat(64) },
      { name: 'evil.zip', size: 1, browser_download_url: 'https://evil.example/evil.zip' },
    ],
  })]);
  const rel = rom.releases.get('v6.4-beta.1');
  assert.equal(rel.assets.length, 1);
  assert.equal(rel.assets[0].size, L.formatBytes(1256000000));
  assert.equal(rel.spl, '2026-11');
  assert.equal(rel.source, 'github');
});

test('API merge ignores releases with a foreign html_url and drafts', () => {
  const rom = roms().find((r) => r.id === 'lineageos');
  L.mergeApiReleases(rom, [
    apiRel({ tag_name: 'v99', html_url: 'https://evil.example/releases/tag/v99' }),
    apiRel({ tag_name: 'v98', draft: true, html_url: 'https://github.com/dewil-dev/lineage_gale_releases/releases/tag/v98' }),
  ]);
  assert.ok(!rom.releases.has('v99'));
  assert.ok(!rom.releases.has('v98'));
});

test('a newer beta with a ROM ZIP is auto-promoted; experimental builds are not', () => {
  const rom = roms().find((r) => r.id === 'lineageos');
  const base = 'https://github.com/dewil-dev/lineage_gale_releases/releases/';
  L.mergeApiReleases(rom, [
    apiRel({ tag_name: 'v24.0-test.1', name: 'LineageOS 24.0 | Kernel Test 1', published_at: '2026-12-12T00:00:00Z', html_url: `${base}tag/v24.0-test.1`, assets: [{ name: 'lineage-test.zip', size: 10, browser_download_url: `${base}download/v24.0-test.1/lineage-test.zip` }] }),
    apiRel({ tag_name: 'v24.0-beta.2', name: 'LineageOS 24.0 | Android 17 | Beta 2', published_at: '2026-12-10T00:00:00Z', html_url: `${base}tag/v24.0-beta.2`, body: '- Security patch: December 2026', assets: [{ name: 'lineage-24.0-20261210-UNOFFICIAL-gale.zip', size: 1100000000, browser_download_url: `${base}download/v24.0-beta.2/lineage-24.0-20261210-UNOFFICIAL-gale.zip` }] }),
  ]);
  assert.deepEqual(rom.current, ['v24.0-beta.2']);
  const r = rom.releases.get('v24.0-beta.2');
  assert.equal(r.discovered, true);
  assert.equal(r.spl, '2026-12');
  assert.equal(r.label, 'Beta 2');
  assert.equal(rom.releases.get('v24.0-test.1').channel, 'experimental');
  assert.equal(rom.order[0], 'v24.0-test.1');
});

test('DerpFest variants are promoted independently; Drive links are picked up from notes', () => {
  const rom = roms().find((r) => r.id === 'derpfest');
  const base = 'https://github.com/dewil-dev/derpfest_gale_releases/releases/';
  L.mergeApiReleases(rom, [
    apiRel({ tag_name: 'v17-gapps-beta.2', name: 'DerpFest 17 | Android 17 | GApps Beta 2', published_at: '2026-12-11T00:00:00Z', html_url: `${base}tag/v17-gapps-beta.2`, body: '## Downloads\n[Google Drive — ROM and installation files](https://drive.google.com/open?id=NEWID)' }),
  ]);
  assert.deepEqual(rom.current, ['v17-beta.1', 'v17-gapps-beta.2']);
  assert.equal(L.primaryDownload(rom.releases.get('v17-gapps-beta.2')).url, 'https://drive.google.com/open?id=NEWID');
});

/* -------------------------------------------------------- GitHub client */
function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m };
}
const res = (status, body, headers = {}) => ({
  status, ok: status >= 200 && status < 300,
  headers: { get: (k) => headers[k.toLowerCase()] ?? null },
  json: async () => body,
});

test('client: fresh fetch, then cache hit without network', async () => {
  let calls = 0;
  let t = 1000;
  const c = createGitHubClient({ storage: fakeStorage(), now: () => t, fetchImpl: async () => { calls++; return res(200, [{ tag_name: 'v1', assets: [] }], { etag: 'W/"abc"' }); } });
  assert.equal((await c.releases('x')).state, 'fresh');
  t += 1000;
  assert.equal((await c.releases('x')).state, 'cached');
  assert.equal(calls, 1);
});

test('client: conditional request after TTL, 304 keeps data', async () => {
  let t = 0;
  let sent;
  const st = fakeStorage();
  const c = createGitHubClient({ storage: st, now: () => t, ttl: 10, fetchImpl: async (u, o) => { sent = o.headers; return sent['If-None-Match'] ? res(304, null) : res(200, [{ tag_name: 'v1' }], { etag: '"e1"' }); } });
  await c.releases('x');
  t = 100;
  const r = await c.releases('x');
  assert.equal(sent['If-None-Match'], '"e1"');
  assert.equal(r.state, 'fresh');
  assert.equal(r.releases[0].tag_name, 'v1');
});

test('client: rate limit → stale data, no further requests until reset', async () => {
  let t = 0;
  let calls = 0;
  const st = fakeStorage();
  const fetchImpl = async () => { calls++; return calls === 1 ? res(200, [{ tag_name: 'v1' }]) : res(403, { message: 'rate limit' }, { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '5000' }); };
  const c = createGitHubClient({ storage: st, now: () => t, ttl: 10, fetchImpl });
  await c.releases('x');
  t = 100;
  const r1 = await c.releases('x');
  assert.equal(r1.state, 'stale');
  assert.equal(r1.reason, 'rate-limit');
  assert.equal(r1.resetAt, 5000 * 1000);
  const r2 = await c.releases('y');
  assert.equal(r2.state, 'unavailable');
  assert.equal(calls, 2, 'no request while rate limited');
});

test('client: network error, HTTP 500, invalid JSON shape and timeout all resolve gracefully', async () => {
  const mk = (impl, timeout) => createGitHubClient({ storage: fakeStorage(), fetchImpl: impl, timeout });
  assert.deepEqual(await mk(async () => { throw new TypeError('Failed to fetch'); }).releases('x'), { state: 'unavailable', releases: null, reason: 'network' });
  assert.equal((await mk(async () => res(500, {})).releases('x')).reason, 'http-500');
  assert.equal((await mk(async () => res(200, { message: 'oops' })).releases('x')).reason, 'invalid-response');
  const slow = (u, o) => new Promise((resolve, reject) => { o.signal.addEventListener('abort', () => { const e = new Error('aborted'); e.name = 'AbortError'; reject(e); }); });
  assert.equal((await mk(slow, 30).releases('x')).reason, 'timeout');
});

test('client: works when localStorage throws (private mode)', async () => {
  const broken = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); }, removeItem() {} };
  const c = createGitHubClient({ storage: broken, fetchImpl: async () => res(200, [{ tag_name: 'v1' }]) });
  assert.equal((await c.releases('x')).state, 'fresh');
});

test('client: failed conditional request retries once without ETag', async () => {
  let t = 0;
  const seen = [];
  const st = fakeStorage();
  const c = createGitHubClient({ storage: st, now: () => t, ttl: 10, fetchImpl: async (u, o) => { seen.push(!!o.headers['If-None-Match']); if (o.headers['If-None-Match']) throw new TypeError('preflight blocked'); return res(200, [{ tag_name: 'v2' }], { etag: '"e"' }); } });
  await c.releases('x');
  t = 100;
  const r = await c.releases('x');
  assert.deepEqual(seen, [false, true, false]);
  assert.equal(r.releases[0].tag_name, 'v2');
});

test('sync summary wording', () => {
  assert.equal(summarizeSync([{ state: 'fresh' }, { state: 'cached' }]).text, 'Synced with GitHub');
  assert.match(summarizeSync([{ state: 'fresh' }, { state: 'stale', reason: 'rate-limit', resetAt: 1 }]).text, /rate limit/);
  assert.match(summarizeSync([{ state: 'unavailable', reason: 'network' }]).text, /GitHub unavailable/);
});

test('crDroid 13.2 is the current GitHub release', () => {
  const rom = roms().find(r => r.id === 'crdroid');
  assert.deepEqual(rom.current, ['v13.2']);
  const rel = rom.releases.get('v13.2');
  assert.equal(rel.channel, 'release');
  assert.equal(rel.variant, 'vanilla');
  assert.equal(L.primaryDownload(rel).url,
    'https://github.com/dewil-dev/crdroid_gale_releases/releases/download/v13.2/crDroidAndroid-17.0-20261209-gale-v13.2.zip');
  assert.ok(rom.releases.has('telegram-13'));
});
