# Aeonthera – Changelog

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
- Data model only. Changelog Ende.
     Weitere infos: Verbindliches ID-Schema (Kanonregel) <namespace>:<type>.<slug>
Namespace (fix) world
Typen (kontrolliertes Vokabular – erweiterbar)| Typ        | Bedeutung                |
| ---------- | ------------------------ |
| `ai`       | Künstliche Intelligenzen |
| `state`    | Staaten / Machtblöcke    |
| `faction`  | Fraktionen               |
| `event`    | Ereignisse               |
| `arc`      | Arc / Buch               |
| `microarc` | Kurzgeschichte           |
| `location` | Orte                     |
| `concept`  | Abstrakte Konzepte       |
| Typ        | Bedeutung                |
Slug-Regeln (verbindlich)

lowercase

ASCII

[a-z0-9-]+

stabil, niemals umbenennen

keine Version im ID  Beispiel: world:ai.axiom
world:event.cascade-event
world:state.eurasian-concord
Dateiregel

Dateiname = ID

Punkt wird durch . ersetzt, Namespace durch Ordner  Beispiel: data/jsonld/entities/ai/axiom.jsonld
→ id: "world:ai.axiom"
JSON Schema – technisches Minimalgerüst, data/jsonld/schema/entity.base.schema.json
