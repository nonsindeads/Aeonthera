# Aeonthera — Web

Reader / Wiki / Companion site for the Aeonthera canon. Pure static output,
generated from the JSON-LD canon in `../data/`. Single Node script, no
dependencies, no bundler.

## Stack

- Node ≥18 (only for the build script, no runtime deps)
- HTML + CSS + vanilla JS in `site/`
- `topojson-client` loaded from CDN (Natural Earth 110m)
- Optional: any static file server (Caddy, nginx, GitHub Pages, etc.)

## Layout

```
web/
├── build/              ← Node generator
│   ├── build.mjs       ← entry: rebuilds site/ from ../data/
│   ├── lib/
│   │   ├── canon.mjs   ← loads + flattens JSON-LD
│   │   └── render.mjs  ← tiny escape-safe template helper
│   └── templates/
│       ├── layout.mjs  ← shared shell (nav, footer, head)
│       ├── landing.mjs
│       ├── about.mjs
│       ├── reader.mjs
│       ├── companion.mjs
│       └── wiki.mjs
└── site/               ← OUTPUT (deploy this)
    ├── index.html      ← landing
    ├── about/          ← about page
    ├── reader/         ← story (stub until first chapter ships)
    ├── companion/      ← interactive world map
    ├── wiki/           ← one page per canon entity + index (REGENERATED)
    └── assets/
        ├── css/
        ├── js/
        ├── img/        ← logo, favicon
        ├── fonts/
        └── data/
            ├── canon.json          ← slim runtime export (REGENERATED)
            └── countries-110m.json ← Natural Earth, world-atlas npm package
```

`site/wiki/` and `site/assets/data/canon.json` are fully overwritten on every
build. Everything else in `site/` is hand-maintained (CSS, JS, fonts, images,
the Natural Earth TopoJSON).

## Commands

```bash
# Generate the site
npm run build           # = node build/build.mjs

# Serve site/ locally on :8080
npm run serve

# Build + serve
npm run dev
```

## What the build does

1. Reads every `*.jsonld` under `../data/jsonld/` (skipping `schema/`,
   `_meta/`, `archive/`) and flattens their `@graph` arrays into a single
   `Map<id, entity>`.
2. Loads `../data/progression/*.json` and attaches each entry to the
   matching character.
3. Reads `../data/jsonld/_meta/version.json` for the version badge.
4. Renders landing / about / reader / companion / wiki-index pages.
5. Emits one detail page per canon entity under `site/wiki/<slug>/`,
   sorted by type with backlinks computed from the canon graph.
6. Writes `site/assets/data/canon.json` — a slim runtime export the map
   consumes (regions, places, characters with progression states, plus the
   editorial `countryBlocs` mapping used for the choropleth).

No facts are typed into templates. The only editorial strings in templates
are framing copy (taglines, section headers) — never canon facts.

## Editing & extending

### Adding a new entity
Add it to the right file under `../data/jsonld/`. The wiki regenerates
automatically on the next build. New properties on entities are picked up
without code changes. ID-typed properties (`controlledBy`, `partOf`, etc.)
become cross-links when the target exists; otherwise they render as code
spans.

### Adding a new ID-typed property
Add the property name to `ID_PROPS` in
[`build/templates/wiki.mjs`](build/templates/wiki.mjs). Optionally add it to
`PROP_ORDER` to control display order.

### Adjusting the country → bloc choropleth
The mapping lives in `COUNTRY_BLOCS` at the bottom of
[`build/build.mjs`](build/build.mjs). Keys are ISO-3166 numeric strings
(matches Natural Earth's `id` field). Values are either bloc IDs
(`aeon:bloc.*`) or status strings (`ungoverned`, `contested`, `collapsed`).

### Logo / brand
- Logo: [`site/assets/img/logo.svg`](site/assets/img/logo.svg) — inline-loaded
  in the nav, recoloured via `currentColor`.
- Favicon: [`site/assets/img/favicon.svg`](site/assets/img/favicon.svg).

## Deploy

`site/` is the deploy root. Anything static will serve it.

### Caddy (recommended for `bookbeta.budgetlove.de`)
```caddyfile
bookbeta.budgetlove.de {
    root * /srv/aeonthera-web/site
    file_server
    encode gzip zstd
    try_files {path} {path}/index.html
    header {
        X-Content-Type-Options nosniff
        Referrer-Policy same-origin
        Cache-Control "public, max-age=3600"
    }
    header /assets/* Cache-Control "public, max-age=31536000, immutable"
}
```

### GitHub Pages
Push `site/` to a `gh-pages` branch — or use a workflow that runs
`npm run build` and deploys the `web/site/` folder.

### Generic
Build, then rsync `site/` to wherever:
```bash
npm run build
rsync -av --delete site/ user@host:/srv/aeonthera-web/site/
```

## Repo split

This module lives in the same monorepo as `data/`, `work/`, `viewer/`. When
publishing, the public split is:

- `aeonthera-canon` ← public, sourced from `data/`
- `aeonthera-web` ← public, sourced from `web/`
- `aeonthera-viewer` ← public, sourced from `viewer/`
- `work/` and `private/` stay private

The build reads `../data/` via relative path — when split into a separate
repo, mount the canon as a git submodule or vendor a snapshot of
`data/jsonld/` and `data/progression/` into `web/canon/` before building.
