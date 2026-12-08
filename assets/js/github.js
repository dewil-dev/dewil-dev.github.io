/**
 * GitHub Releases client — unauthenticated, no secrets.
 *
 * - One request per repository (`/releases?per_page=20`).
 * - Responses are cached in localStorage for TTL ms.
 * - After TTL a conditional request (If-None-Match) is sent; 304 responses
 *   do not count against GitHub's unauthenticated rate limit.
 * - When the rate limit is exhausted no requests are sent until reset.
 * - Every failure resolves (never rejects) so the UI can fall back to
 *   verified static data.
 */

import { OWNER } from './lib.js';

const API = 'https://api.github.com';
const VERSION = 'v2';
const CACHE_KEY = (repo) => `whytezz:gh:${VERSION}:${repo}`;
const LIMIT_KEY = `whytezz:gh:${VERSION}:ratelimit`;

function memoryStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

function safeStorage(storage) {
  try {
    const s = storage ?? globalThis.localStorage;
    const probe = '__whytezz_probe__';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return memoryStorage();
  }
}

function trimRelease(r) {
  return {
    tag_name: r.tag_name,
    name: r.name,
    draft: !!r.draft,
    prerelease: !!r.prerelease,
    published_at: r.published_at,
    html_url: r.html_url,
    body: typeof r.body === 'string' ? r.body.slice(0, 24000) : '',
    assets: (r.assets ?? []).map((a) => ({ name: a.name, size: a.size, browser_download_url: a.browser_download_url, digest: a.digest ?? null })),
  };
}

export function createGitHubClient({ fetchImpl, storage, now = () => Date.now(), ttl = 15 * 60 * 1000, timeout = 8000 } = {}) {
  const store = safeStorage(storage);
  const doFetch = fetchImpl ?? ((...a) => globalThis.fetch(...a));

  const read = (key) => {
    try { return JSON.parse(store.getItem(key) ?? 'null'); } catch { return null; }
  };
  const write = (key, value) => {
    try { store.setItem(key, JSON.stringify(value)); } catch { /* quota exceeded — ignore */ }
  };

  function rateLimitedUntil() {
    const v = read(LIMIT_KEY);
    return v && v.reset > now() ? v.reset : 0;
  }

  /**
   * @returns {Promise<{state:'fresh'|'cached'|'stale'|'unavailable', releases:Array|null, reason?:string, resetAt?:number, fetchedAt?:number}>}
   */
  async function releases(repo, { force = false } = {}) {
    const cache = read(CACHE_KEY(repo));
    const age = cache ? now() - cache.fetchedAt : Infinity;
    if (cache && age < ttl && !force) return { state: 'cached', releases: cache.data, fetchedAt: cache.fetchedAt };

    const fallback = (reason, extra = {}) => (cache
      ? { state: 'stale', releases: cache.data, reason, fetchedAt: cache.fetchedAt, ...extra }
      : { state: 'unavailable', releases: null, reason, ...extra });

    const limitedUntil = rateLimitedUntil();
    if (limitedUntil) return fallback('rate-limit', { resetAt: limitedUntil });

    const attempt = async (useEtag) => {
      const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), timeout) : null;
      try {
        const headers = { Accept: 'application/vnd.github+json' };
        if (useEtag && cache?.etag) headers['If-None-Match'] = cache.etag;
        return await doFetch(`${API}/repos/${OWNER}/${encodeURIComponent(repo)}/releases?per_page=20`, { headers, signal: ctrl?.signal });
      } finally {
        if (timer) clearTimeout(timer);
      }
    };

    try {
      let res;
      try {
        res = await attempt(true);
      } catch (err) {
        // A failed conditional request (e.g. a blocked CORS preflight) is retried once as a simple request.
        if (err?.name === 'AbortError' || !cache?.etag) throw err;
        res = await attempt(false);
      }

      if (res.status === 304 && cache) {
        write(CACHE_KEY(repo), { ...cache, fetchedAt: now() });
        return { state: 'fresh', releases: cache.data, fetchedAt: now() };
      }

      const remaining = res.headers?.get?.('x-ratelimit-remaining');
      if (res.status === 429 || (res.status === 403 && remaining === '0')) {
        const resetHeader = Number(res.headers?.get?.('x-ratelimit-reset'));
        const retryAfter = Number(res.headers?.get?.('retry-after'));
        const reset = resetHeader ? resetHeader * 1000 : now() + (retryAfter ? retryAfter * 1000 : 10 * 60 * 1000);
        write(LIMIT_KEY, { reset });
        return fallback('rate-limit', { resetAt: reset });
      }

      if (!res.ok) return fallback(`http-${res.status}`);

      const json = await res.json();
      if (!Array.isArray(json)) return fallback('invalid-response');
      const data = json.filter((r) => r && typeof r.tag_name === 'string').map(trimRelease);
      write(CACHE_KEY(repo), { etag: res.headers?.get?.('etag') ?? null, fetchedAt: now(), data });
      return { state: 'fresh', releases: data, fetchedAt: now() };
    } catch (err) {
      return fallback(err?.name === 'AbortError' ? 'timeout' : 'network');
    }
  }

  return { releases, rateLimitedUntil };
}

/** Summarise the outcome of several repository requests for the status line. */
export function summarizeSync(results) {
  const list = results.filter(Boolean);
  if (!list.length) return { level: 'ok', text: 'Saved release information' };
  const live = list.filter((r) => r.state === 'fresh' || r.state === 'cached').length;
  const limited = list.find((r) => r.reason === 'rate-limit');
  const newest = Math.max(0, ...list.map((r) => r.fetchedAt ?? 0));
  if (live === list.length) return { level: 'ok', text: 'Synced with GitHub', fetchedAt: newest };
  if (limited) return { level: 'warn', text: 'GitHub rate limit reached · showing saved data', resetAt: limited.resetAt };
  if (live > 0 || list.some((r) => r.state === 'stale')) return { level: 'warn', text: 'Partially synced · saved data shown where GitHub is unavailable' };
  return { level: 'warn', text: 'GitHub unavailable · showing verified saved data' };
}
