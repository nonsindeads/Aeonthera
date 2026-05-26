# Aeonthera – ID-Schema (verbindlich)

## Format

```
aeon:<type>.<slug>
```

- **Namespace:** `aeon` (fest, maps auf `https://aeonthera.com/id/`)
- **Typ:** kontrolliertes Vokabular (siehe Tabelle)
- **Slug:** `[a-z0-9-]+`, lowercase, ASCII, stabil — niemals umbenennen, keine Versionsnummer im ID

## Typen

| Typ            | Bedeutung                    |
|----------------|------------------------------|
| `universe`     | Meta-Universum               |
| `world`        | Welten / Realitätsebenen     |
| `ai`           | Künstliche Intelligenzen     |
| `bloc`         | Staaten / Machtblöcke        |
| `faction`      | Fraktionen                   |
| `event`        | Ereignisse                   |
| `marker`       | Timeline-Marker              |
| `arc`          | Arc / Buch                   |
| `microarc`     | Kurzgeschichte               |
| `location`     | Orte                         |
| `concept`      | Abstrakte Konzepte           |
| `publishingclass` | Publishing-Taxonomie      |
| `character`    | Figuren                      |

## Dateiregel

Dateiname entspricht dem Inhalt (Thema), nicht 1:1 der ID:

```
data/jsonld/ai.entities.jsonld       → enthält aeon:ai.*
data/jsonld/geopolitics.blocs.jsonld → enthält aeon:bloc.*
```

## Beispiele

```
aeon:ai.axiom
aeon:event.cascade
aeon:bloc.ec
aeon:marker.t0
aeon:arc.sythera-prime-1
```

## Schema-Referenz

Basis-Entity-Schema: `data/jsonld/schema/entity.base.schema.json`  
Graph-Dokument-Schema: `data/jsonld/schema/document.graph.schema.json`
