# Aeonthera – Changelog

## [0.6.0] – 2026-05-26
### Added
- context + schemas: City, Village, Settlement types; placeType, population properties
- progression schema: locatedAt property (character position per chapter)
- world.places.jsonld: David's DACH Settlement, Mei Ling's Sector 14-G, Sergei's Barracks 7, AXIOM Cell-01
- progression/david.json: locatedAt + ch02 state (System Initializing status effect)
- web/map/index.html: vollständig neu — Charakter-Marker mit Puls-Animation, Städte/Siedlungen,
  Kapitel-Selector, Layer-Toggle (Regions/Places/Characters), Charakter-Panel mit Stats/Equipment/
  Inventory/Abilities/Skills/StatusEffekte, Location-Panel mit Status-Badge

## [0.5.0] – 2026-05-26
### Added
- context + schemas: Location type; controlledBy, controlStatus, coordinatesLat/Lng, mapColor, partOf, includes properties
- world.regions.jsonld: 15 Weltregionen mit Bloc-Zuordnung, Kontrollstatus, Koordinaten, Beschreibungen
- DACH-Grauzone: Deutschland/Österreich/Schweiz als ungoverned buffer zone (alle drei AIs überwachen, keiner kontrolliert)
- events.cascade-war.jsonld: T-pre-cascade marker, bloc-consolidation event, grauzone-formation event, bloc-consolidation-complete marker
- web/map/index.html: Interaktiver Weltkarten-Stub (equirektangulare Projektion, Klick-Detail, Timeline-Umschalter)

## [0.4.0] – 2026-05-26
### Added
- context.core.jsonld + schemas: `firstRevealedIn` property (chapter-gate für Reader-Website)
- data/progression/schema/character-state.schema.json: LitRPG-Progressionsschema (stats, abilities, skills, inventory, equipment, statusEffects)
- data/progression/david.json: David — Initialzustand nach Kapitel 1 (level 0, kein System aktiv)
- tools/validate-jsonld.js: Progression-Validator erweitert (validiert progression/*.json gegen character-state-Schema)

## [0.3.0] – 2026-05-26
### Added
- context.core.jsonld: `Character` type, `designation` und `chosenBy` properties
- context.core.schema.json: Schema-Abdeckung für neue Character-Properties
- document.graph.schema.json: `designation` und `chosenBy` in @graph items
- characters.jsonld: Initiale Charakter-Kanon-Einträge — David, Mei Ling (designation 586), Sergei Ivanovich, Unnamed MicroArc 1 Protagonist
- work/microarcs/microarc-01/: Index + Kapitel 1 (Awakening)
- work/microarcs/microarc-02/: Index + Prolog (Three Worlds)

## [0.2.0] – 2026-05-26
### Fixed
- entity.base.schema.json: $id corrected (synthera.io → aeonthera.com), hasName/hasDescription → name/description
- All AGENTS.md: paths corrected to /home/nonsindeads/projects/

### Changed
- Validator: replaced hardcoded schemaMap with auto-discovery for *.jsonld files; explicit overrides only for version.json and context.core.jsonld
- AGENTS.md files consolidated — boilerplate removed, module-specific rules only
- CHANGELOG.md: ID-schema notes moved to data/docs/id-schema.md

### Added
- .gitignore (node_modules, package-lock.json, *.log, .DS_Store)
- data/docs/id-schema.md — canonical ID reference
- work/arcs/_template.arc.md and work/microarcs/_template.microarc.md
- viewer/src/index.html — minimal canon browser (static HTML)
- data/archive/ — for completed task documents
- Git repository initialized on branch main

## [0.1.5] – 2026-01-07
### Changed
- AJV validator now uses the 2020-12 build to support draft meta-schemas

## [0.1.4] – 2026-01-07
### Added
- Canon seed JSON-LD documents for universe/world, blocs, AIs, events, and publishing taxonomy
- Graph document JSON schema for validating seeded JSON-LD files

### Changed
- Core JSON-LD context updated to aeonthera.com/id/ namespace and schema.org name/description

## [0.1.3] – 2026-01-07
### Changed
- Universe name set to Aeonthera in world entity file
- Renamed world entity filename to match universe naming

## [0.1.2] – 2026-01-07
### Added
- JSON-LD entity stubs for world, geopolitics, AI, event, protocol, and publishing
- TODO placeholders for open decisions (base IRI, ID format, language strategy, versioning strategy)

### Changed
- Minimal core @context terms and placeholder base IRI
- Base entity schema aligned with required fields

## [0.1.1] – 2026-01-07
### Added
- AJV-based JSON-LD validation CLI
- Baseline schemas for core context and version metadata
- Package manifest for validation tooling

## [0.1.0] – 2026-01-07
### Added
- Initial project bootstrap
- Base JSON-LD @context (core.jsonld)
- Version metadata (_meta/version.json)

### Notes
- No canonical world facts defined.
- Data model only.
