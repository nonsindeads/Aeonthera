# Aeonthera — Claude Module Map

Strukturiertes Worldbuilding-Projekt. Kanon = JSON-LD in `data/`, getrennt von Story (`work/`), Web und Viewer. Pro Modul gilt das jeweilige `AGENTS.md`.

## Module und Write-Scope

| Modul | Zweck | Write erlaubt? |
|---|---|---|
| `data/` | JSON-LD-Kanon: @context, Ontologie, Klassen, Properties, Schema, Versionierung | **Ja**, im data-Kontext. Changelog Pflicht. |
| `work/` | Arcs / MicroArcs: Manuskripte, Entwürfe | Nur Story-Texte. **Keine** neuen Kanon-Fakten. Referenzen nur via bestehende IDs. |
| `web/` | Darstellung, Blog, Content-Integration | Präsentation. Kanon **nicht** ändern. |
| `viewer/` | JSON-LD lesen, visualisieren, suchen | **Read-only** auf Kanon. |
| `private/` | Persönliche Notizen | Nicht für Veröffentlichung. |

## Verbindliche Prinzipien
- **Single Source of Truth**: Kanon nur in `data/`.
- **ID-first**: Jede Entität stabile ID.
- Keine Inline-Fakten in Story/UI.
- Kanon-Änderungen versionieren und im Changelog protokollieren.
- Keine Halluzinationen, keine erfundenen Fakten — nur explizit gegebene.

## Vorgehen
1. Vor jeder Änderung Modul/Kontext identifizieren.
2. Write-Scope respektieren (nichts außerhalb anfassen).
3. Kanon-Erweiterung: Schema + ID + Changelog.
4. Story-Arbeit: ausschließlich bestehende IDs referenzieren.

Details: `data/AGENTS.md`, `work/AGENTS.md`, `web/AGENTS.md`, `viewer/AGENTS.md`.
