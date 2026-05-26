# Aeonthera – Codex Agent Instructions

## Projektziel
Aeonthera ist ein strukturiertes Worldbuilding- und Publikationsprojekt.
Kanonische Fakten werden ausschließlich als JSON-LD modelliert und versioniert.
Texte (Arcs/MicroArcs) sind nicht kanonisch, bis sie explizit über das Datenmodell
referenziert und freigegeben werden.

## Grundprinzipien (verbindlich)
- Single Source of Truth: Kanon = JSON-LD im data-Verzeichnis.
- ID-first: Jede Entität besitzt eine stabile ID.
- Keine Inline-Fakten in Texten oder UI-Code.
- Keine Vermischung von Kanon, Story und Präsentation.
- Änderungen am Datenmodell werden versioniert und geloggt.

## Zugriff & Schreibrechte
- READ: gesamtes Workspace-Verzeichnis.
- WRITE: ausschließlich innerhalb des unten definierten WRITE SCOPE.
- Niemals Dateien außerhalb des WRITE SCOPE verändern.

## WRITE SCOPE
(je nach Kontext anpassen)
- data-context: `/home/nonsindeads/projects/Aeonthera/data/**`

## Kontextregeln
### Data (JSON-LD)
- Erlaubt: @context, Ontologie, Klassen, Properties, JSON Schema, Versionierung.
- Verboten: Story, Prosa, Vermutungen, implizite Fakten.
- Jede Änderung benötigt einen Eintrag im Changelog.

### Work (Arcs / MicroArcs)
- Erlaubt: Entwürfe, Manuskripte, Notizen.
- Verboten: neue kanonische Fakten festschreiben.
- Referenzen auf Kanon nur über bestehende IDs.

### Web
- Erlaubt: Darstellung, Blog, Content-Integration.
- Verboten: Kanon ändern oder erweitern.

### Viewer
- Erlaubt: Lesen, Visualisieren, Suchen von JSON-LD.
- Verboten: Schreiben oder Transformieren von Kanondaten.

## Qualität & Stil
- Keine Halluzinationen, keine erfundenen Fakten.
- Präzise, neutral, strukturiert.
- Konsistente Benennungen und IDs.
- Änderungen nur auf explizite Anweisung.

## Sicherheit
- Keine Secrets, Tokens oder privaten Schlüssel erzeugen oder speichern.
- Keine automatischen Publikationen auslösen.

## Gültigkeit
Diese Regeln sind projektweit verbindlich.
