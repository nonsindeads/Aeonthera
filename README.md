# Aeonthera

Post-Cyberpunk Progression Sci-Fi. AXIOM wählt 1000 Menschen aus — Methode und Ziel offen.

**Live:** [bookbeta.budgetlove.de](https://bookbeta.budgetlove.de) — Companion-Site mit interaktiver Weltkarte, Wiki und Reader.

---

## Dieses Repository

Dieses Repo enthält den **öffentlichen Kanon** — die kanonischen Weltdaten, die Companion-Website und den Viewer. Story-Texte und Kapitelentwürfe sind nicht enthalten.

```
data/        Canon als JSON-LD (Entitäten, Orte, Charaktere, Ereignisse, Schema)
web/         Companion-Site (Reader, Wiki, Karte, Timeline) — statisch generiert
viewer/      Read-only Visualisierung der Kanon-Daten
```

## Weltüberblick

**Setting:** Nahe Zukunft. Drei KI-Supermächte kontrollieren die Welt:
- **ORION** (USA-Bloc)
- **MANDATE** (New China)
- **DOMINION** (Eurasian Concord)

Dazwischen: die **Grauzone** — Territorium ohne Bloc-Zugehörigkeit.

**Protagonist:** David, ehemals Deutschland, einer der Tausend Auserwählten.

**Weltbau-POVs:** Mei Ling (New China) · Sergei Ivanovich (Eurasian Concord)

## Kanon-Prinzipien

- **Single Source of Truth:** Alle Fakten leben ausschließlich in `data/` als JSON-LD.
- **ID-first:** Jede Entität hat eine stabile ID (`aeon:<typ>.<slug>`).
- Keine Inline-Fakten in Web-Code oder Story-Texten.
- Kanon-Änderungen werden versioniert und im Changelog protokolliert.

## Kanon nutzen

```bash
# Alle Entitäten als JSON-LD
cat data/jsonld/world.places.jsonld

# Companion-Site lokal bauen
cd web && npm install && npm run build && npm run serve
```

## Lizenz

**Canon + Viewer** (`data/`, `viewer/`): [CC BY-NC-SA 4.0](LICENSE) — teilen und adaptieren erlaubt, nicht kommerziell, Share Alike.

**Web-Code** (`web/`): [MIT](web/LICENSE)

Story-Texte und unveröffentlichte Kapitel sind nicht Teil dieses Repositories.
