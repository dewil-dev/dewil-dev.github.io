# Whytezz ROMs — website

Static site for [dewil-dev.github.io](https://dewil-dev.github.io/): custom Android 17 ROMs for Redmi 13C / POCO C65 (gale / gust).
No framework and no build step — GitHub Pages serves the files as they are.

```
index.html              page shell, SEO / Open Graph, CSP, icon sprite
404.html                forwards /rom/<id> links to #/rom/<id>
assets/css/styles.css   design tokens, 6 themes + system, components
assets/js/data.js       verified ROM + release data (offline fallback)
assets/js/lib.js        pure logic: assets, filters, sorting, API merge, markdown
assets/js/github.js     GitHub Releases client (cache, ETag, rate limits)
assets/js/app.js        UI: catalog, ROM pages, search palette, themes, router
assets/img/             favicon, app icons, og-image.png
tests/                  node tests + HTML structure checks (not used by the site)
```

## Routes

| URL | View |
| --- | --- |
| `/` | Home: hero, catalog, install & support, roadmap, FAQ, community |
| `/#/rom/<id>` | ROM page (current build) — e.g. `#/rom/evolution-x` |
| `/#/rom/<id>/<tag>` | A specific release — e.g. `#/rom/evolution-x/v12.4-beta.3` |
| `/rom/<id>` | Pretty link, forwarded by `404.html` |

Old anchors (`#evo`, `#infinity-stable`, `#releases`, `#support`, …) are redirected automatically.

## GitHub integration

On load, the site requests `GET /repos/dewil-dev/<repo>/releases?per_page=20` once per ROM repository
(no token). Responses are cached in `localStorage` for 15 minutes, then revalidated with `If-None-Match`
(304 responses do not count against the 60 requests/hour unauthenticated limit). When the limit is hit,
no requests are sent until the reset time. Whatever happens, the verified data in `data.js` is shown.

- Sizes, dates, assets, SHA-256 digests and notes come from GitHub when available.
- A **newer** release with a ROM ZIP (or a Google Drive link in its notes) automatically becomes the
  current build for its variant. Tags containing `test` / `exp` are treated as **Experimental** and are
  never promoted. Only `https://github.com/dewil-dev/<repo>/releases/…` URLs are accepted.

## Publishing a new release

Nothing is required — publish the GitHub release and the site picks it up. To make the offline fallback,
testing status, changelog and known issues rich, add the release to `assets/js/data.js`:

1. Add an entry at the top of the ROM's `releases` array (copy the previous one).
2. Put its tag into `current` (DerpFest has one tag per edition: Vanilla, GApps).
3. Copy file names, sizes and `sha256` from the GitHub release asset list.
4. Only write what the release notes state. Unknown values stay `null` and show as "Not stated".
5. If the install guide changed, update `GUIDES` and add the tag to `forTags`.
6. Run the checks below.

New ROM: add an object to `ROMS` (id, name, glyph, color, repo) and a `<symbol id="g-…">` glyph in `index.html`.

## Checks

```bash
node --test tests/*.test.mjs                # logic, API failure scenarios, render of every route
MODE=api node --test tests/render.test.mjs  # same, with a simulated working API
python3 tests/check_html.py                 # HTML structure, a11y names, CSP hash, element ids
python3 -m http.server 8080                 # preview at http://localhost:8080
```

If you edit the small inline theme script in `index.html`, update its `sha256-…` hash in the
Content-Security-Policy meta tag — `check_html.py` prints the expected value.
