// Loads every JSON-LD file in data/jsonld/ (skipping schema/, _meta/, archive/),
// flattens their @graph nodes into a single Map<id, entity>, and bundles the
// version meta. The wiki + landing templates read exclusively from this map —
// no inline canon facts in templates.

import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const SKIP_DIRS = new Set(['schema', '_meta', 'archive']);

async function* walkJsonLd(dir) {
  for (const entry of await readdir(dir)) {
    const full = path.join(dir, entry);
    const s = await stat(full);
    if (s.isDirectory()) {
      if (SKIP_DIRS.has(entry)) continue;
      yield* walkJsonLd(full);
    } else if (entry.endsWith('.jsonld')) {
      yield full;
    }
  }
}

export async function loadCanon(dataDir) {
  const entities = new Map();
  const sources = new Map();

  for await (const file of walkJsonLd(path.join(dataDir, 'jsonld'))) {
    const doc = JSON.parse(await readFile(file, 'utf8'));
    const graph = Array.isArray(doc['@graph']) ? doc['@graph'] : [];
    for (const node of graph) {
      if (!node.id) continue;
      entities.set(node.id, node);
      sources.set(node.id, path.relative(dataDir, file));
    }
  }

  // Version meta
  let version = { version: 'unknown', status: 'unknown', lastUpdated: null };
  try {
    version = JSON.parse(
      await readFile(path.join(dataDir, 'jsonld', '_meta', 'version.json'), 'utf8')
    );
  } catch {}

  // Character progression (LitRPG)
  const progression = new Map();
  try {
    const progDir = path.join(dataDir, 'progression');
    for (const entry of await readdir(progDir)) {
      if (!entry.endsWith('.json')) continue;
      const data = JSON.parse(await readFile(path.join(progDir, entry), 'utf8'));
      if (data.characterId) progression.set(data.characterId, data);
    }
  } catch {}

  return { entities, sources, version, progression };
}

// Group entities by their `type` field
export function groupByType(canon) {
  const groups = new Map();
  for (const node of canon.entities.values()) {
    const t = node.type || 'Unknown';
    if (!groups.has(t)) groups.set(t, []);
    groups.get(t).push(node);
  }
  for (const arr of groups.values()) {
    arr.sort((a, b) => (a.name || a.id).localeCompare(b.name || b.id));
  }
  return groups;
}

// Generate a relative URL for an entity's wiki page
export function entityUrl(id, lang = 'en') {
  if (!id) return '#';
  const prefix = lang === 'de' ? '/de' : '';
  return `${prefix}/wiki/${id.replace(/^aeon:/, '').replace(/[.#]/g, '-')}/`;
}

// Generate filesystem-friendly slug for an entity
export function entitySlug(id) {
  return id.replace(/^aeon:/, '').replace(/[.#]/g, '-');
}

// Human label for a type
const TYPE_LABELS = {
  SovereignState: 'Sovereign State',
  PoliticalBloc: 'Political Bloc',
  ArtificialIntelligence: 'Sovereign AI',
  Location: 'Region',
  Settlement: 'Settlement',
  Character: 'Character',
  Event: 'Event',
  TimelineMarker: 'Timeline Marker',
};
const TYPE_LABELS_DE = {
  SovereignState: 'Souveräner Staat',
  PoliticalBloc: 'Politischer Block',
  ArtificialIntelligence: 'Souveräne KI',
  Location: 'Region',
  Settlement: 'Siedlung',
  Character: 'Charakter',
  Event: 'Ereignis',
  TimelineMarker: 'Zeitmarker',
};
export function typeLabel(t, lang = 'en') {
  return (lang === 'de' ? TYPE_LABELS_DE[t] : TYPE_LABELS[t]) || t;
}

// Human label for a control status
const STATUS_LABELS = {
  'bloc-territory': 'Bloc Territory',
  'ungoverned': 'Ungoverned',
  'contested': 'Contested',
  'collapsed': 'Collapsed',
  'facility': 'Facility',
  'residential-sector': 'Residential Sector',
  'military-compound': 'Military Compound',
  'small-city': 'Small City',
};
const STATUS_LABELS_DE = {
  'bloc-territory': 'Blockgebiet',
  'ungoverned': 'Ungesteuert',
  'contested': 'Umkämpft',
  'collapsed': 'Kollabiert',
  'facility': 'Anlage',
  'residential-sector': 'Wohnsektor',
  'military-compound': 'Militärkomplex',
  'small-city': 'Kleinstadt',
};
export function statusLabel(s, lang = 'en') {
  return (lang === 'de' ? STATUS_LABELS_DE[s] : STATUS_LABELS[s]) || s || '—';
}

// Badge CSS class for a control status
export function statusBadgeClass(s) {
  switch (s) {
    case 'bloc-territory':
    case 'residential-sector':
    case 'military-compound':
      return 'b-bloc';
    case 'ungoverned':   return 'b-ungov';
    case 'contested':    return 'b-contest';
    case 'collapsed':    return 'b-collapse';
    case 'facility':     return 'b-facility';
    default:             return '';
  }
}
