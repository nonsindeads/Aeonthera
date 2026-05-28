import { h } from '../lib/render.mjs';
import { layout } from './layout.mjs';
import { entityUrl, entitySlug, typeLabel, statusLabel, statusBadgeClass, groupByType } from '../lib/canon.mjs';

// ─── RAW PROPS TO HIDE ───────────────────────────────────────────────────────
const SKIP_ALWAYS = new Set([
  'id', 'type', 'name', 'description', '@context', 'mapColor',
  'coordinatesLat', 'coordinatesLng',
  'firstRevealedIn',
]);

// These are rendered by the type-specific sections, not the props table.
const SKIP_IF_TYPE_SECTION = {
  Character:           new Set(['chosenBy', 'affiliatedWith', 'designation', 'spouse']),
  ArtificialIntelligence: new Set(['affiliatedWith', 'hasOperationName', 'unknownToAtStart']),
  Location:            new Set(['controlledBy', 'controlStatus', 'includes', 'partOf']),
  Settlement:          new Set(['controlledBy', 'controlStatus', 'partOf', 'placeType']),
  Event:               new Set(['triggeredBy', 'escalatedBy']),
  TimelineMarker:      new Set(['relativeTo', 'timeOffsetYearsMin', 'timeOffsetYearsMax']),
};

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function entityCard(canon, id, lang) {
  if (!canon.entities.has(id)) return h`<code class="muted">${id}</code>`;
  const e = canon.entities.get(id);
  const color = blocColor(e.id) || '#3a3a4f';
  return h`
    <a class="rel-card" href="${entityUrl(id, lang)}" style="--rel-color:${color}">
      <span class="rel-type">${typeLabel(e.type, lang)}</span>
      <span class="rel-name">${e.name || id}</span>
    </a>`;
}

function blocColor(id) {
  if (id === 'aeon:bloc.usa')       return '#2a4d8f';
  if (id === 'aeon:bloc.new-china') return '#b5352a';
  if (id === 'aeon:bloc.ec')        return '#8b2020';
  return null;
}

function coordStr(lat, lng) {
  if (lat == null || lng == null) return null;
  const latS = `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'N' : 'S'}`;
  const lngS = `${Math.abs(lng).toFixed(1)}°${lng >= 0 ? 'E' : 'W'}`;
  return `${latS}, ${lngS}`;
}

function timeOffsetStr(min, max) {
  if (min == null) return null;
  if (min === max || max == null) return min === 0 ? 'T0' : (min > 0 ? `T+${min}` : `T${min}`);
  if (min === 0) return `T0 to T+${max}`;
  return min > 0 ? `T+${min} to T+${max}` : `T${min} to T${max}`;
}

function findBacklinks(canon, id) {
  const backs = [];
  const seen = new Set();
  for (const node of canon.entities.values()) {
    if (node.id === id) continue;
    for (const [k, v] of Object.entries(node)) {
      if (SKIP_ALWAYS.has(k)) continue;
      const vals = Array.isArray(v) ? v : [v];
      if (vals.some(x => x === id) && !seen.has(node.id)) {
        seen.add(node.id);
        backs.push({ node, via: k });
      }
    }
  }
  return backs;
}

// ─── TYPE-SPECIFIC SECTIONS ──────────────────────────────────────────────────
function characterSection(canon, node, lang, t) {
  const parts = [];

  // Bloc / AI affiliation
  const refIds = [node.affiliatedWith, node.chosenBy].filter(Boolean);
  if (refIds.length) {
    parts.push(h`
      <div class="wiki-relations">
        <div class="rel-group-label">${t.connections}</div>
        <div class="rel-group">
          ${h.join(refIds.map(id => entityCard(canon, id, lang)))}
        </div>
      </div>`);
  }

  // Designation
  if (node.designation) {
    parts.push(h`<p class="wiki-detail-line"><span class="detail-key">${t.designation}</span><span class="detail-val mono">${node.designation}</span></p>`);
  }

  // Spouse / family
  if (node.spouse) {
    parts.push(h`<p class="wiki-detail-line"><span class="detail-key">${t.spouse || 'Spouse'}</span><span class="detail-val">${node.spouse}</span></p>`);
  }

  // Progression / stats
  const prog = canon.progression?.get(node.id);
  if (prog?.states?.length) {
    const latest = prog.states[prog.states.length - 1];
    const s = latest.stats || {};
    const statKeys = ['strength','agility','endurance','intelligence','perception','willpower','charisma'];
    const hasStats = statKeys.some(k => s[k] != null);
    parts.push(h`
      <div class="wiki-stats-block">
        <div class="stats-header">
          <span class="stat-level">${t.level} ${latest.level ?? 0}</span>
          ${latest.title ? h`<span class="stat-title">${latest.title}</span>` : ''}
          ${latest.statusEffects?.length ? h`<span class="stat-effects">${latest.statusEffects.join(' · ')}</span>` : ''}
        </div>
        ${hasStats ? h`
        <div class="stats-grid-wiki">
          ${h.join(statKeys.filter(k => s[k] != null).map(k => h`
            <div class="stat-row-wiki">
              <span class="stat-k">${k.toUpperCase().slice(0,3)}</span>
              <span class="stat-v">${s[k]}</span>
              <div class="stat-bar"><div class="stat-bar-fill" style="width:${Math.min(100, s[k] * 10)}%"></div></div>
            </div>`))}
        </div>` : ''}
        ${latest.notes ? h`<p class="stat-notes">${latest.notes}</p>` : ''}
      </div>`);
  }

  if (!parts.length) return '';
  return h`<section><div class="wrap-narrow">${h.join(parts)}</div></section>`;
}

function locationSection(canon, node, lang, t) {
  const parts = [];
  const isSettlement = node.type === 'Settlement';

  // Controlling bloc / status
  const row1 = [];
  if (node.controlledBy) row1.push(entityCard(canon, node.controlledBy, lang));
  if (node.partOf)        row1.push(entityCard(canon, node.partOf, lang));
  if (row1.length) {
    parts.push(h`
      <div class="wiki-relations">
        <div class="rel-group-label">${t.connections}</div>
        <div class="rel-group">${h.join(row1)}</div>
      </div>`);
  }

  // Status + place type
  const badges = [];
  if (node.controlStatus) badges.push(h`<span class="badge ${statusBadgeClass(node.controlStatus)}">${statusLabel(node.controlStatus, lang)}</span>`);
  if (node.placeType)      badges.push(h`<span class="badge ${statusBadgeClass(node.placeType)}">${statusLabel(node.placeType, lang)}</span>`);
  if (badges.length) {
    parts.push(h`<div class="wiki-badges">${h.join(badges)}</div>`);
  }

  // Includes
  if (node.includes) {
    parts.push(h`<p class="wiki-detail-line"><span class="detail-key">${t.includes}</span><span class="detail-val">${node.includes}</span></p>`);
  }

  // Coordinates
  const coords = coordStr(node.coordinatesLat, node.coordinatesLng);
  if (coords) {
    parts.push(h`<p class="wiki-detail-line"><span class="detail-key">${t.coordinates}</span><span class="detail-val mono">${coords}</span></p>`);
  }

  if (!parts.length) return '';
  return h`<section><div class="wrap-narrow">${h.join(parts)}</div></section>`;
}

function aiSection(canon, node, lang, t) {
  const parts = [];

  // Affiliated bloc
  const refIds = [node.affiliatedWith, node.unknownToAtStart].filter(Boolean);
  if (refIds.length) {
    parts.push(h`
      <div class="wiki-relations">
        <div class="rel-group-label">${t.connections}</div>
        <div class="rel-group">${h.join(refIds.map(id => entityCard(canon, id, lang)))}</div>
      </div>`);
  }

  if (node.hasOperationName) {
    parts.push(h`<p class="wiki-detail-line"><span class="detail-key">${t.opName}</span><strong class="detail-val">${node.hasOperationName}</strong></p>`);
  }

  // Characters chosen by this AI
  const chosen = [...canon.entities.values()].filter(e => e.type === 'Character' && e.chosenBy === node.id);
  if (chosen.length) {
    parts.push(h`
      <div class="wiki-relations">
        <div class="rel-group-label">${t.chosen}</div>
        <div class="rel-group">${h.join(chosen.map(c => entityCard(canon, c.id, lang)))}</div>
      </div>`);
  }

  if (!parts.length) return '';
  return h`<section><div class="wrap-narrow">${h.join(parts)}</div></section>`;
}

function eventSection(canon, node, lang, t) {
  const parts = [];

  // Timeline offset
  const timeStr = timeOffsetStr(node.timeOffsetYearsMin, node.timeOffsetYearsMax);
  if (timeStr) {
    const rel = node.relativeTo ? canon.entities.get(node.relativeTo) : null;
    parts.push(h`<p class="wiki-detail-line wiki-timeline-pos">
      <span class="detail-key">${t.timeline}</span>
      <span class="detail-val mono">${timeStr}${rel ? ` ${t.relativeTo} ${rel.name}` : ''}</span>
    </p>`);
  }

  // Causal chain
  const chain = [];
  if (node.triggeredBy) chain.push({ label: t.triggeredBy, id: node.triggeredBy });
  if (node.escalatedBy) chain.push({ label: t.escalatedBy, id: node.escalatedBy });
  if (chain.length) {
    parts.push(h`
      <div class="wiki-relations">
        <div class="rel-group-label">${t.causalChain}</div>
        <div class="rel-group causal-chain">
          ${h.join(chain.map(c => h`
            <div class="causal-item">
              <span class="causal-label">${c.label}</span>
              ${entityCard(canon, c.id, lang)}
            </div>`))}
          <div class="causal-item causal-current">
            <span class="causal-label">${t.thisEvent}</span>
            <span class="causal-self">${node.name}</span>
          </div>
        </div>
      </div>`);
  }

  if (!parts.length) return '';
  return h`<section><div class="wrap-narrow">${h.join(parts)}</div></section>`;
}

function typeSection(canon, node, lang, t) {
  switch (node.type) {
    case 'Character':             return characterSection(canon, node, lang, t);
    case 'Location':
    case 'Settlement':            return locationSection(canon, node, lang, t);
    case 'ArtificialIntelligence':return aiSection(canon, node, lang, t);
    case 'Event':
    case 'TimelineMarker':        return eventSection(canon, node, lang, t);
    default:                      return '';
  }
}

// ─── COPY ────────────────────────────────────────────────────────────────────
const COPY = {
  en: {
    browser: 'Wiki',
    lead: () => `A guide to the people, factions, places, and events of Aeonthera.`,
    canon: 'Canon', status: 'Status', entry: 'entry', entries: 'entries', view: 'View →',
    referencedBy: 'Appears in', type: 'Type',
    description: (count, types) => `The Aeonthera world guide — characters, factions, locations, and history.`,
    connections: 'Connections', designation: 'Designation', spouse: 'Spouse / Partner',
    level: 'Level', chosen: 'Selected by this AI',
    opName: 'Operation', includes: 'Includes', coordinates: 'Coordinates',
    timeline: 'Timeline position', relativeTo: 'relative to', causalChain: 'Causal chain',
    triggeredBy: 'Triggered by', escalatedBy: 'Escalated by', thisEvent: 'This event',
    properties: 'Details',
  },
  de: {
    browser: 'Wiki',
    lead: () => `Ein Wegweiser durch die Menschen, Fraktionen, Orte und Ereignisse von Aeonthera.`,
    canon: 'Kanon', status: 'Status', entry: 'Eintrag', entries: 'Einträge', view: 'Ansehen →',
    referencedBy: 'Erscheint in', type: 'Typ',
    description: (count, types) => `Der Aeonthera-Weltguide — Charaktere, Fraktionen, Orte und Geschichte.`,
    connections: 'Verbindungen', designation: 'Bezeichnung', spouse: 'Partner / Ehepartner',
    level: 'Level', chosen: 'Ausgewählt durch diese KI',
    opName: 'Operation', includes: 'Enthält', coordinates: 'Koordinaten',
    timeline: 'Zeitposition', relativeTo: 'relativ zu', causalChain: 'Kausalkette',
    triggeredBy: 'Ausgelöst durch', escalatedBy: 'Eskaliert durch', thisEvent: 'Dieses Ereignis',
    properties: 'Details',
  },
};

// ─── ENTITY PAGE ────────────────────────────────────────────────────────────
export function wikiEntity(canon, node, { lang = 'en' } = {}) {
  const tr = COPY[lang] || COPY.en;
  const backs = findBacklinks(canon, node.id);
  const skipExtra = SKIP_IF_TYPE_SECTION[node.type] || new Set();

  // Remaining props after skipping well-known ones
  const remainProps = Object.keys(node).filter(k =>
    !SKIP_ALWAYS.has(k) && !skipExtra.has(k)
  );

  // Color accent for location bloc
  const accentColor = node.controlledBy ? blocColor(node.controlledBy) : blocColor(node.id) || null;
  const heroStyle   = accentColor ? ` style="--entity-color:${accentColor}"` : '';

  const body = h`
    <header class="hero hero-entity${accentColor ? ' hero-entity-colored' : ''}"${h.raw(heroStyle)}>
      <div class="hero-inner">
        <div class="eyebrow">
          <a href="${entityUrl('aeon:wiki', lang).replace('/wiki/wiki/', '/wiki/')}" style="color:inherit">Wiki</a>
          · <span>${typeLabel(node.type, lang)}</span>
        </div>
        <h1>${node.name || node.id}</h1>
        ${node.description ? h`<p class="lead">${node.description}</p>` : ''}
      </div>
    </header>

    ${h.raw(typeSection(canon, node, lang, tr))}

    ${remainProps.length ? h`
    <section>
      <div class="wrap-narrow">
        <h2 class="section-minor">${tr.properties}</h2>
        <table class="props">
          <tbody>
            ${h.join(remainProps.map(k => h`
              <tr>
                <th>${propLabel(k, lang)}</th>
                <td>${renderValue(canon, k, node[k], lang)}</td>
              </tr>`))}
          </tbody>
        </table>
      </div>
    </section>` : ''}

    ${backs.length ? h`
    <section>
      <div class="wrap-narrow">
        <h2 class="section-minor">${tr.referencedBy}</h2>
        <div class="rel-group">
          ${h.join(backs.map(b => entityCard(canon, b.node.id, lang)))}
        </div>
      </div>
    </section>` : ''}
  `;

  return layout({
    title: node.name || node.id,
    description: node.description || `${typeLabel(node.type, lang)} in the Aeonthera canon.`,
    active: 'wiki',
    canon,
    body,
    lang,
    currentPath: entityUrl(node.id).replace(/^\/de/, ''),
  });
}

// ─── PROP RENDERING ─────────────────────────────────────────────────────────
const ID_PROPS = new Set(['controlledBy','affiliatedWith','chosenBy','partOf','triggeredBy','escalatedBy','unknownToAtStart','relativeTo']);

function renderValue(canon, key, value, lang = 'en') {
  if (value == null) return h`<span class="muted">—</span>`;
  if (Array.isArray(value)) return h.join(value.map(v => renderValue(canon, key, v, lang)), ', ');

  if ((ID_PROPS.has(key) || (typeof value === 'string' && value.startsWith('aeon:'))) && canon.entities.has(value)) {
    const t = canon.entities.get(value);
    return h`<a href="${entityUrl(value, lang)}">${t.name || value}</a>`;
  }
  if (key === 'controlStatus' || key === 'placeType') {
    return h`<span class="badge ${statusBadgeClass(value)}">${statusLabel(value, lang)}</span>`;
  }
  if (key === 'timeOffsetYearsMin' || key === 'timeOffsetYearsMax') {
    return h`<code>${value > 0 ? `T+${value}` : value === 0 ? 'T0' : `T${value}`}</code>`;
  }
  if (typeof value === 'string' && value.startsWith('aeon:')) return h`<code class="muted">${value}</code>`;
  return h`${value}`;
}

function propLabel(key, lang = 'en') {
  if (lang === 'de') {
    const labels = {
      abbreviation:'Abkürzung', designation:'Bezeichnung', hasOperationName:'Operationsname',
      relativeTo:'Relativ zu', timeOffsetYearsMin:'Zeitversatz min.', timeOffsetYearsMax:'Zeitversatz max.',
      unknownToAtStart:'Zu Beginn unbekannt für', escalatedBy:'Eskaliert durch',
    };
    if (labels[key]) return labels[key];
  }
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase()).trim();
}

// ─── INDEX PAGE ─────────────────────────────────────────────────────────────
const TYPE_DISPLAY_ORDER = [
  'PoliticalBloc','SovereignState','ArtificialIntelligence',
  'Character',
  'Location','Settlement',
  'Event','TimelineMarker',
  'Universe','World','PublishingClass',
];

function orderedTypes(groups) {
  const types = [...groups.keys()];
  const ordered = [];
  for (const t of TYPE_DISPLAY_ORDER) {
    if (types.includes(t)) { ordered.push(t); types.splice(types.indexOf(t), 1); }
  }
  return [...ordered, ...types];
}

function indexCardAccent(node) {
  if (node.type === 'PoliticalBloc' || node.type === 'SovereignState') return blocColor(node.id);
  if (node.controlledBy) return blocColor(node.controlledBy);
  if (node.affiliatedWith) return blocColor(node.affiliatedWith);
  if (node.type === 'Event' || node.type === 'TimelineMarker') return '#c84040';
  if (node.type === 'ArtificialIntelligence' && node.id === 'aeon:ai.axiom') return '#c8a870';
  return null;
}

export function wikiIndex(canon, { lang = 'en' } = {}) {
  const tr = COPY[lang] || COPY.en;
  const groups = groupByType(canon);
  const types = orderedTypes(groups);

  const body = h`
    <header class="hero">
      <div class="hero-inner">
        <div class="eyebrow">${tr.browser}</div>
        <h1>Wiki</h1>
        <p class="lead">${tr.lead(canon.entities.size, groups.size)}</p>
        <div class="meta">
          <span>${tr.canon} <strong>v${canon.version.version}</strong></span>
        </div>
      </div>
    </header>

    ${h.join(types.map(t => h`
    <section id="${t}">
      <div class="wrap">
        <div class="eyebrow">${typeLabel(t, lang)}</div>
        <div class="grid grid-3 mt-2">
          ${h.join(groups.get(t).map(node => {
            const accent = indexCardAccent(node);
            const accentStyle = accent ? ` style="border-left-color:${accent}"` : '';
            const sub = node.abbreviation || node.designation
              || (node.placeType ? statusLabel(node.placeType, lang) : '')
              || (node.controlStatus ? statusLabel(node.controlStatus, lang) : '')
              || '';
            return h`
              <a class="card card-bloc" href="${entityUrl(node.id, lang)}"${h.raw(accentStyle)} style="text-decoration:none">
                ${sub ? h`<div class="card-eyebrow">${sub}</div>` : ''}
                <h3>${node.name || node.id}</h3>
                <p>${(node.description || '').slice(0, 160)}${node.description && node.description.length > 160 ? '…' : ''}</p>
                <div class="card-link">${tr.view}</div>
              </a>`;
          }))}
        </div>
      </div>
    </section>`))}
  `;

  return layout({
    title: 'Wiki',
    description: tr.description(canon.entities.size, groups.size),
    active: 'wiki',
    canon,
    body,
    lang,
    currentPath: '/wiki/',
  });
}

export { entitySlug };
