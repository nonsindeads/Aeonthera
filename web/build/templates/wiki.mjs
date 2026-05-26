import { h } from '../lib/render.mjs';
import { layout } from './layout.mjs';
import { entityUrl, entitySlug, typeLabel, statusLabel, statusBadgeClass, groupByType } from '../lib/canon.mjs';

// Properties that hold canon IDs (single ID or array of IDs)
const ID_PROPS = new Set([
  'controlledBy', 'affiliatedWith', 'chosenBy', 'partOf',
  'triggeredBy', 'escalatedBy', 'unknownToAtStart', 'relativeTo',
]);

// Properties that get special rendering
const SKIP_PROPS = new Set(['id', 'type', 'name', 'description', '@context', 'mapColor']);

// Display order for known properties — anything not listed comes after
const PROP_ORDER = [
  'abbreviation', 'placeType', 'controlStatus', 'controlledBy', 'affiliatedWith',
  'partOf', 'includes', 'coordinatesLat', 'coordinatesLng',
  'chosenBy', 'designation', 'hasOperationName',
  'triggeredBy', 'escalatedBy', 'unknownToAtStart',
  'relativeTo', 'timeOffsetYearsMin', 'timeOffsetYearsMax',
  'firstRevealedIn',
];

function humanProp(key) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, c => c.toUpperCase())
    .trim();
}

function renderIdRef(canon, idVal) {
  if (typeof idVal !== 'string') return h`${idVal}`;
  if (canon.entities.has(idVal)) {
    const target = canon.entities.get(idVal);
    return h`<a href="${entityUrl(idVal)}">${target.name || idVal}</a> <code class="muted">${idVal}</code>`;
  }
  return h`<code>${idVal}</code>`;
}

function renderValue(canon, key, value) {
  if (value == null) return h`<span class="muted">—</span>`;
  if (Array.isArray(value)) {
    return h.join(value.map(v => renderValue(canon, key, v)), ', ');
  }
  if (ID_PROPS.has(key) && typeof value === 'string' && value.startsWith('aeon:')) {
    return renderIdRef(canon, value);
  }
  if (key === 'controlStatus' || key === 'placeType') {
    return h`<span class="badge ${statusBadgeClass(value)}">${statusLabel(value)}</span>`;
  }
  if (key === 'coordinatesLat' || key === 'coordinatesLng') {
    return h`<code>${value}</code>`;
  }
  if (typeof value === 'string' && value.startsWith('aeon:')) {
    return canon.entities.has(value) ? renderIdRef(canon, value) : h`<code>${value}</code>`;
  }
  return h`${value}`;
}

function findBacklinks(canon, id) {
  const backs = [];
  for (const node of canon.entities.values()) {
    if (node.id === id) continue;
    for (const [k, v] of Object.entries(node)) {
      if (k === 'id' || k === 'type' || k === 'description') continue;
      const vals = Array.isArray(v) ? v : [v];
      if (vals.some(x => x === id)) {
        backs.push({ node, via: k });
        break;
      }
    }
  }
  return backs;
}

function sortedProps(node) {
  const keys = Object.keys(node).filter(k => !SKIP_PROPS.has(k));
  const ordered = [];
  for (const p of PROP_ORDER) if (keys.includes(p)) { ordered.push(p); keys.splice(keys.indexOf(p), 1); }
  return [...ordered, ...keys];
}

// ─── ENTITY PAGE ────────────────────────────────────────────────────────────
export function wikiEntity(canon, node) {
  const t = node.type;
  const backs = findBacklinks(canon, node.id);

  const props = sortedProps(node);

  // Map-color swatch for locations
  const swatch = node.mapColor
    ? h` <span style="display:inline-block;width:.8em;height:.8em;background:${node.mapColor};border:1px solid var(--border-2);vertical-align:middle;margin-left:.4em;" title="${node.mapColor}"></span>`
    : '';

  const body = h`
    <header class="hero">
      <div class="hero-inner">
        <div class="eyebrow">
          <a href="/wiki/" style="color:inherit">Wiki</a> ·
          <a href="/wiki/#${node.type}" style="color:inherit">${typeLabel(t)}</a>
        </div>
        <h1>${node.name || node.id}${h.raw(swatch.toString())}</h1>
        ${node.description ? h`<p class="lead">${node.description}</p>` : ''}
        <div class="meta">
          <span>ID <strong class="mono">${node.id}</strong></span>
          <span>Type <strong>${typeLabel(t)}</strong></span>
        </div>
      </div>
    </header>

    ${props.length ? h`
    <section>
      <div class="wrap-narrow">
        <h2>Properties</h2>
        <table class="props">
          <tbody>
            ${h.join(props.map(k => h`
              <tr>
                <th>${humanProp(k)}</th>
                <td>${renderValue(canon, k, node[k])}</td>
              </tr>`))}
          </tbody>
        </table>
      </div>
    </section>` : ''}

    ${backs.length ? h`
    <section>
      <div class="wrap-narrow">
        <h2>Referenced by</h2>
        <table class="props">
          <tbody>
            ${h.join(backs.map(b => h`
              <tr>
                <th>${humanProp(b.via)}</th>
                <td><a href="${entityUrl(b.node.id)}">${b.node.name || b.node.id}</a> <span class="muted">· ${typeLabel(b.node.type)}</span></td>
              </tr>`))}
          </tbody>
        </table>
      </div>
    </section>` : ''}
  `;

  return layout({
    title: node.name || node.id,
    description: node.description || `${typeLabel(t)} in the Aeonthera canon.`,
    active: 'wiki',
    canon,
    body,
  });
}

// ─── INDEX PAGE ─────────────────────────────────────────────────────────────
const TYPE_DISPLAY_ORDER = [
  'PoliticalBloc', 'SovereignState', 'ArtificialIntelligence',
  'Location', 'Settlement',
  'Character',
  'Event', 'TimelineMarker',
];

function orderedTypes(groups) {
  const types = [...groups.keys()];
  const ordered = [];
  for (const t of TYPE_DISPLAY_ORDER) if (types.includes(t)) { ordered.push(t); types.splice(types.indexOf(t), 1); }
  return [...ordered, ...types];
}

export function wikiIndex(canon) {
  const groups = groupByType(canon);
  const types = orderedTypes(groups);

  const body = h`
    <header class="hero">
      <div class="hero-inner">
        <div class="eyebrow">Canon Browser</div>
        <h1>Wiki</h1>
        <p class="lead">${canon.entities.size} entities across ${groups.size} types. Every entry is generated from the canonical JSON-LD — never typed by hand.</p>
        <div class="meta">
          <span>Canon <strong>v${canon.version.version}</strong></span>
          <span>Status <strong>${canon.version.status}</strong></span>
        </div>
      </div>
    </header>

    ${h.join(types.map(t => h`
    <section id="${t}">
      <div class="wrap">
        <div class="eyebrow">${typeLabel(t)}</div>
        <h2>${groups.get(t).length} ${groups.get(t).length === 1 ? 'entry' : 'entries'}</h2>
        <div class="grid grid-3 mt-2">
          ${h.join(groups.get(t).map(node => h`
            <a class="card" href="${entityUrl(node.id)}" style="text-decoration:none">
              <div class="card-eyebrow">${node.abbreviation || node.designation || node.placeType || node.controlStatus || ''}</div>
              <h3>${node.name || node.id}</h3>
              <p>${(node.description || '').slice(0, 140)}${node.description && node.description.length > 140 ? '…' : ''}</p>
              <div class="card-link">View →</div>
            </a>`))}
        </div>
      </div>
    </section>`))}
  `;

  return layout({
    title: 'Wiki',
    description: `Browse the Aeonthera canon — ${canon.entities.size} entries across ${groups.size} types.`,
    active: 'wiki',
    canon,
    body,
  });
}

export { entitySlug };
