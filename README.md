# Aeonthera

Post-Cyberpunk Progression Sci-Fi. AXIOM selects 1,000 humans — method and purpose unknown.

**Live:** [bookbeta.budgetlove.de](https://bookbeta.budgetlove.de) — companion site with interactive world map, wiki, and reader.

---

## This Repository

This repo contains the **public canon** — the canonical world data, the companion website, and the viewer. Story texts and chapter drafts are not included.

```
data/        Canon as JSON-LD (entities, locations, characters, events, schema)
web/         Companion site (Reader, Wiki, Map, Timeline) — statically generated
viewer/      Read-only visualization of canon data
```

## World Overview

**Setting:** Near future. Three AI superpowers control the world:
- **ORION** (USA Bloc)
- **MANDATE** (New China)
- **DOMINION** (Eurasian Concord)

Between them: the **Grauzone** — territory without bloc affiliation.

**Protagonist:** David, formerly Germany, one of the Thousand Chosen.

**Worldbuilding POVs:** Mei Ling (New China) · Sergei Ivanovich (Eurasian Concord)

## Canon Principles

- **Single Source of Truth:** All facts live exclusively in `data/` as JSON-LD.
- **ID-first:** Every entity has a stable ID (`aeon:<type>.<slug>`).
- No inline facts in web code or story texts.
- Canon changes are versioned and recorded in the changelog.

## Using the Canon

```bash
# Browse all entities as JSON-LD
cat data/jsonld/world.places.jsonld

# Build the companion site locally
cd web && npm install && npm run build && npm run serve
```

## Contribute & Write Your Own Stories

Aeonthera is an open world — and it thrives when people push it further.

You are explicitly invited to:

- **Write your own stories** set in this world — different characters, different blocs, different perspectives on the same events.
- **Expand the canon** — new locations, factions, technologies, or events via pull request.
- **Fork the companion site** and adapt it for your own worldbuilding project.

If you want something to become canon: open a PR against `data/` with a short note on why it fits the world. Decisions are based on story consistency, not on who submits.

Everything you create based on this canon falls under CC BY-NC-SA — keeping the world open and preventing anyone from locking it down.

## License

**Canon + Viewer** (`data/`, `viewer/`): [CC BY-NC-SA 4.0](LICENSE) — share and adapt freely, non-commercial, share alike.

**Web code** (`web/`): [MIT](web/LICENSE)

Story texts and unpublished chapters are not part of this repository.
