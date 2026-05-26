# Aeonthera – data/ Agent Instructions

## WRITE SCOPE
- `/home/nonsindeads/projects/Aeonthera/data/**`

## Modulregeln
- Erlaubt: @context, Ontologie, Klassen, Properties, JSON Schema, Versionierung.
- Verboten: Story, Prosa, Vermutungen, implizite Fakten.
- Jede Kanon-Änderung erfordert einen Changelog-Eintrag in `data/changelog/CHANGELOG.md`.
- Neue JSON-LD-Dateien: ID nach Schema `aeon:<type>.<slug>`, Dateiname = ID.
- Schema-Änderungen: `data/jsonld/schema/` aktualisieren + `data/jsonld/_meta/version.json` bumpen.

Übergreifende Prinzipien: siehe `/home/nonsindeads/projects/Aeonthera/CLAUDE.md`.
