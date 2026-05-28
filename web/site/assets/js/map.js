// Companion map — Natural Earth countries (TopoJSON 110m) projected with
// plate carrée, coloured per bloc, overlaid with canon regions, settlements
// and chapter-aware character markers. Pure vanilla JS, single dependency:
// topojson-client (loaded via CDN script tag).

const SVG_W = 900;
const SVG_H = 470;
const TOP_OFFSET = 10; // vertical breathing room
const UI_LANG = document.documentElement.lang === 'de' ? 'de' : 'en';

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 8;
const PLACE_LABEL_ZOOM = 1.4;
const COUNTRY_NAME_ZOOM = 1.8;
const STORY_LABEL_ZOOM_MAX = 2.3;

const viewport = { zoom: 1, tx: 0, ty: 0 };
let labelThresholds = {
  places: viewport.zoom >= PLACE_LABEL_ZOOM,
  countryNames: viewport.zoom >= COUNTRY_NAME_ZOOM,
};
let labelBoxes = [];

const BLOC_LABELS = {
  'aeon:bloc.usa':       'ORION · USA Bloc',
  'aeon:bloc.new-china': 'MANDATE · New China',
  'aeon:bloc.ec':        'DOMINION · Eurasian Concord',
};

const STATUS_BADGE = {
  'bloc-territory':     ['Bloc Territory',     'b-bloc'],
  'ungoverned':         ['Ungoverned',         'b-ungov'],
  'contested':          ['Contested',          'b-contest'],
  'collapsed':          ['Collapsed',          'b-collapse'],
  'facility':           ['Facility — Unknown', 'b-facility'],
  'residential-sector': ['Residential Sector', 'b-bloc'],
  'military-compound':  ['Military Compound',  'b-bloc'],
  'small-city':         ['Small City',         'b-ungov'],
};
const STATUS_BADGE_DE = {
  'bloc-territory':     ['Blockgebiet',       'b-bloc'],
  'ungoverned':         ['Ungesteuert',       'b-ungov'],
  'contested':          ['Umkämpft',          'b-contest'],
  'collapsed':          ['Kollabiert',        'b-collapse'],
  'facility':           ['Anlage — Unbekannt','b-facility'],
  'residential-sector': ['Wohnsektor',        'b-bloc'],
  'military-compound':  ['Militärkomplex',    'b-bloc'],
  'small-city':         ['Kleinstadt',        'b-ungov'],
};
const MAP_UI = {
  en: {
    country: 'Country',
    region: 'Region',
    place: 'Place',
    character: 'Character',
    unaffiliated: 'Unaffiliated',
    unknown: '—',
    iso: 'ISO numeric',
    countryNote: 'Country-level affiliation is editorial — based on the canon\'s bloc descriptions. Region-level detail lives in the details layer.',
    partOf: 'Part of',
    firstSeen: 'First seen',
    wikiEntry: 'Wiki entry →',
    level: 'Level',
    stats: 'Stats',
    statusEffects: 'Status Effects',
    abilities: 'Abilities',
    skills: 'Skills',
    equipment: 'Equipment',
    inventory: 'Inventory',
    notes: 'Notes',
    none: 'none',
    empty: '—',
  },
  de: {
    country: 'Land',
    region: 'Region',
    place: 'Ort',
    character: 'Charakter',
    unaffiliated: 'Nicht zugeordnet',
    unknown: '—',
    iso: 'ISO numerisch',
    countryNote: 'Die Länderzuordnung ist redaktionell und basiert auf den Blockbeschreibungen im Kanon. Regionale Details liegen im Details-Layer.',
    partOf: 'Teil von',
    firstSeen: 'Erstmals sichtbar',
    wikiEntry: 'Wiki-Eintrag →',
    level: 'Level',
    stats: 'Werte',
    statusEffects: 'Status-Effekte',
    abilities: 'Fähigkeiten',
    skills: 'Skills',
    equipment: 'Ausrüstung',
    inventory: 'Inventar',
    notes: 'Notizen',
    none: 'keine',
    empty: '—',
  },
};

const BLOC_CSS = {
  'aeon:bloc.usa':       'c-orion',
  'aeon:bloc.new-china': 'c-mandate',
  'aeon:bloc.ec':        'c-dominion',
  'ungoverned':          'c-ungoverned',
  'contested':           'c-contested',
  'collapsed':           'c-collapsed',
};

const STORY_AREAS = [
  {
    id: 'story:orion',
    name: 'ORION',
    description: 'USA-led bloc sphere. Predictive stabilization, national continuity and optimization via sovereign AI.',
    descriptionDe: 'US-geführte Block-Sphäre. Prädiktive Stabilisierung, nationale Kontinuität und Optimierung durch eine souveräne KI.',
    controlledBy: 'aeon:bloc.usa',
    controlStatus: 'bloc-territory',
    lat: 48,
    lng: -65,
    mapColor: '#2a4d8f',
  },
  {
    id: 'story:mandate',
    name: 'MANDATE',
    description: 'New China sphere. Geopolitical consolidation centred on China and long-term expansion by sovereign AI.',
    descriptionDe: 'New-China-Sphäre. Geopolitische Konsolidierung mit Zentrum China und langfristige Expansion durch eine souveräne KI.',
    controlledBy: 'aeon:bloc.new-china',
    controlStatus: 'bloc-territory',
    lat: 31,
    lng: 112,
    mapColor: '#b5352a',
  },
  {
    id: 'story:dominion',
    name: 'DOMINION',
    description: 'Eurasian Concord sphere. Authoritarian Eurasian bloc spanning Russia, North/South Korea and parts of the Middle East.',
    descriptionDe: 'Eurasian-Concord-Sphäre. Autoritärer eurasischer Block mit Russland, Nord-/Südkorea und Teilen des Nahen Ostens.',
    controlledBy: 'aeon:bloc.ec',
    controlStatus: 'bloc-territory',
    lat: 56,
    lng: 70,
    mapColor: '#8b2020',
  },
  {
    id: 'story:greyzone',
    name: 'Greyzone',
    description: 'Ungoverned or contested spaces outside stable bloc control. This includes the DACH Grauzone and other unstable regions.',
    descriptionDe: 'Ungesteuerte oder umkämpfte Räume außerhalb stabiler Blockkontrolle. Dazu gehören die DACH-Greyzone und weitere instabile Gebiete.',
    controlledBy: null,
    controlStatus: 'ungoverned',
    lat: 42,
    lng: 28,
    mapColor: '#8b7355',
  },
];

const CORE_GREYZONE_COUNTRIES = new Set(['276', '040', '756', '438']); // DACH + Liechtenstein

// Plate-carrée projection — same as the canon (lat, lng → svg x, y)
function proj(lat, lng) {
  return {
    x: ((lng + 180) / 360) * SVG_W,
    y: ((90 - lat) / 180) * (SVG_H - TOP_OFFSET * 2) + TOP_OFFSET,
  };
}

// Convert a GeoJSON ring (array of [lng, lat]) to an SVG path d-string.
function ringToPath(ring) {
  let d = '';
  for (let i = 0; i < ring.length; i++) {
    const [lng, lat] = ring[i];
    const { x, y } = proj(lat, lng);
    d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1);
  }
  return d + 'Z';
}

function featureToPath(feature) {
  const geo = feature.geometry;
  if (!geo) return '';
  if (geo.type === 'Polygon') {
    return geo.coordinates.map(ringToPath).join(' ');
  }
  if (geo.type === 'MultiPolygon') {
    return geo.coordinates.flatMap(poly => poly.map(ringToPath)).join(' ');
  }
  return '';
}

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== false && v != null) el.setAttribute(k, v);
  }
  return el;
}

// ─── STATE ────────────────────────────────────────────────────────────────
const state = {
  canon: null,
  countries: [],
  countryBlocs: {},
  chapter: '',
  chapterOrder: [],
  layers: {
    countries: true,
    regions: true,
    regionDetails: false,
    places: true,
    chars: true,
    countryNames: false,
  },
};

// ─── INIT ─────────────────────────────────────────────────────────────────
(async function init() {
  try {
    const [canonRes, geoRes] = await Promise.all([
      fetch('/assets/data/canon.json'),
      fetch('/assets/data/countries-110m.json'),
    ]);
    state.canon = await canonRes.json();
    const world = await geoRes.json();
    const features = topojson.feature(world, world.objects.countries).features;
    state.countries = features;
    state.countryBlocs = state.canon.countryBlocs || {};
  } catch (err) {
    console.error('Map data load failed', err);
    document.querySelector('.companion-map').innerHTML =
      '<div class="empty" style="margin:2rem"><div class="icon">!</div>Map data failed to load.</div>';
    return;
  }

  buildChapterOrder();
  populateChapterSelect();
  bindControls();
  applyViewport();
  renderAll();
})();

function buildChapterOrder() {
  // Derive a stable order from place.firstRevealedIn + character.states[].chapter
  const seen = new Set();
  const add = (c) => { if (c && !seen.has(c)) { seen.add(c); state.chapterOrder.push(c); } };
  for (const p of state.canon.places || []) add(p.firstRevealedIn);
  for (const c of state.canon.characters || []) {
    for (const s of (c.states || [])) add(s.chapter);
  }
}

function populateChapterSelect() {
  const sel = document.getElementById('chapter-select');
  if (!sel) return;
  for (const ch of state.chapterOrder) {
    const opt = document.createElement('option');
    opt.value = ch;
    opt.textContent = ch.replace(/^aeon:microarc\./, 'MA-').replace('#', ' · ');
    sel.appendChild(opt);
  }
  sel.addEventListener('change', e => {
    state.chapter = e.target.value;
    renderAll();
  });
}

function chapterIndex(ch) { return state.chapterOrder.indexOf(ch); }

function isPlaceVisible(p) {
  if (!state.chapter) return true; // show all places when no chapter is selected
  if (!p.firstRevealedIn) return true;
  return chapterIndex(p.firstRevealedIn) <= chapterIndex(state.chapter);
}

function getCharStateAt(char) {
  if (!state.chapter || !char.states?.length) return null;
  const ci = chapterIndex(state.chapter);
  let best = null;
  for (const s of char.states) {
    const si = chapterIndex(s.chapter);
    if (si <= ci && (!best || chapterIndex(best.chapter) < si)) best = s;
  }
  return best;
}

// ─── VIEWPORT ─────────────────────────────────────────────────────────────
function applyViewport() {
  const g = document.getElementById('g-viewport');
  if (!g) return;
  g.setAttribute('transform', `translate(${viewport.tx},${viewport.ty}) scale(${viewport.zoom})`);
}

function clampViewport() {
  viewport.zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, viewport.zoom));

  const scaledW = SVG_W * viewport.zoom;
  const scaledH = SVG_H * viewport.zoom;
  const visibleX = Math.min(120, SVG_W * 0.25, scaledW * 0.5);
  const visibleY = Math.min(90, SVG_H * 0.25, scaledH * 0.5);

  const minTx = visibleX - scaledW;
  const maxTx = SVG_W - visibleX;
  const minTy = visibleY - scaledH;
  const maxTy = SVG_H - visibleY;

  viewport.tx = Math.min(maxTx, Math.max(minTx, viewport.tx));
  viewport.ty = Math.min(maxTy, Math.max(minTy, viewport.ty));
}

function zoomAt(svgX, svgY, factor) {
  const wx = (svgX - viewport.tx) / viewport.zoom;
  const wy = (svgY - viewport.ty) / viewport.zoom;
  viewport.zoom *= factor;
  clampViewport();
  viewport.tx = svgX - wx * viewport.zoom;
  viewport.ty = svgY - wy * viewport.zoom;
  clampViewport();
  applyViewport();
  onZoomChange();
}

function zoomStep(factor) {
  zoomAt(SVG_W / 2, SVG_H / 2, factor);
}

function resetViewport() {
  viewport.zoom = 1;
  viewport.tx = 0;
  viewport.ty = 0;
  labelThresholds = {
    places: viewport.zoom >= PLACE_LABEL_ZOOM,
    countryNames: viewport.zoom >= COUNTRY_NAME_ZOOM,
  };
  applyViewport();
  renderAll();
}

function svgPointFromEvent(svg, e) {
  const rect = svg.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) / rect.width * SVG_W,
    y: (e.clientY - rect.top) / rect.height * SVG_H,
  };
}

function onZoomChange() {
  const next = {
    places: viewport.zoom >= PLACE_LABEL_ZOOM,
    countryNames: viewport.zoom >= COUNTRY_NAME_ZOOM,
  };
  labelThresholds = next;
  resetLabelBoxes();
  renderRegions();
  renderPlaces();
  renderCountryNames();
  renderChars();
}

function resetLabelBoxes() {
  labelBoxes = [];
}

function screenPoint(x, y) {
  return {
    x: viewport.tx + x * viewport.zoom,
    y: viewport.ty + y * viewport.zoom,
  };
}

function compactLabel(text) {
  return String(text ?? '').replace(/\s*\([^)]*\)\s*$/, '').trim();
}

function labelFontSize(size) {
  // Text lives inside the zoomed viewport group. Dividing by zoom keeps the
  // visible font size stable while map geometry scales underneath.
  return `${(size / viewport.zoom).toFixed(2)}px`;
}

function markerSize(size) {
  return size / viewport.zoom;
}

function markerStroke(size) {
  return Math.max(0.35, size / viewport.zoom);
}

function claimLabelBox(x, y, text, fontSize, padding = 6) {
  const p = screenPoint(x, y);
  const width = Math.max(20, text.length * fontSize * 0.62);
  const height = fontSize * 1.35;
  const box = {
    x1: p.x - width / 2 - padding,
    x2: p.x + width / 2 + padding,
    y1: p.y - height / 2 - padding,
    y2: p.y + height / 2 + padding,
  };

  if (box.x2 < -40 || box.x1 > SVG_W + 40 || box.y2 < -40 || box.y1 > SVG_H + 40) {
    return false;
  }

  for (const existing of labelBoxes) {
    const overlaps = box.x1 < existing.x2 && box.x2 > existing.x1 && box.y1 < existing.y2 && box.y2 > existing.y1;
    if (overlaps) return false;
  }

  labelBoxes.push(box);
  return true;
}

function makeLabel(text, x, y, className, options = {}) {
  const label = compactLabel(text);
  if (!label) return null;

  const fontSize = options.fontSize || 10;
  const offsets = options.offsets || [{ x: options.offsetX || 0, y: options.offsetY || 0 }];
  let labelX = x;
  let labelY = y;
  let fits = false;

  for (const offset of offsets) {
    labelX = x + (offset.x || 0) / viewport.zoom;
    labelY = y + (offset.y || 0) / viewport.zoom;
    if (options.collision === false || claimLabelBox(labelX, labelY, label, fontSize, options.padding || 6)) {
      fits = true;
      break;
    }
  }

  if (!fits) return null;

  const el = svgEl('text', {
    x: labelX,
    y: labelY,
    'text-anchor': options.anchor || 'middle',
    class: className,
    style: `font-size:${labelFontSize(fontSize)}`,
  });
  el.textContent = options.uppercase ? label.toUpperCase() : label;

  if (!options.pill) return el;

  // Pill: semi-transparent background rect behind the text
  const z = viewport.zoom;
  const approxW = Math.max(20, label.length * fontSize * 0.62) / z;
  const fh = fontSize / z;
  const pad = (options.pillPad ?? 5) / z;
  const bg = svgEl('rect', {
    x: labelX - approxW / 2 - pad,
    y: labelY - fh * 0.78 - pad * 0.5,
    width: approxW + pad * 2,
    height: fh * 1.3 + pad,
    rx: (3 / z).toFixed(2),
    fill: 'rgba(6,6,12,.86)',
    stroke: 'rgba(139,115,85,.32)',
    'stroke-width': (0.7 / z).toFixed(2),
  });
  const g = svgEl('g', {});
  g.appendChild(bg);
  g.appendChild(el);
  return g;
}

// ─── RENDER ───────────────────────────────────────────────────────────────
function renderAll() {
  resetLabelBoxes();
  renderGraticule();
  renderCountries();
  renderRegions();
  renderPlaces();
  renderCountryNames();
  renderChars();
}

function renderGraticule() {
  const g = document.getElementById('g-graticule');
  g.innerHTML = '';
  // Equator + prime meridian (major)
  g.appendChild(svgEl('line', {
    x1: 0, y1: proj(0, 0).y, x2: SVG_W, y2: proj(0, 0).y, class: 'grat-major',
  }));
  g.appendChild(svgEl('line', {
    x1: proj(0, 0).x, y1: TOP_OFFSET, x2: proj(0, 0).x, y2: SVG_H - TOP_OFFSET, class: 'grat-major',
  }));
  // Minor: 30°, 60° latitude
  for (const lat of [-60, -30, 30, 60]) {
    g.appendChild(svgEl('line', {
      x1: 0, y1: proj(lat, 0).y, x2: SVG_W, y2: proj(lat, 0).y,
      class: 'grat-line', 'stroke-dasharray': '3 6',
    }));
  }
}

function renderCountries() {
  const g = document.getElementById('g-countries');
  g.innerHTML = '';
  if (!state.layers.countries) return;

  for (const f of state.countries) {
    const id = String(f.id).padStart(3, '0');
    const bloc = state.countryBlocs[id] || state.countryBlocs[String(f.id)];
    const displayBloc = countryDisplayBloc(id, bloc);
    const cls = displayBloc ? (BLOC_CSS[displayBloc] || '') : '';

    const p = svgEl('path', { d: featureToPath(f), class: 'country ' + cls });
    p.dataset.iso = id;
    p.dataset.name = f.properties?.name || '';
    p.dataset.bloc = displayBloc || bloc || '';
    p.addEventListener('click', e => { e.stopPropagation(); showCountry(p.dataset); });
    g.appendChild(p);
  }
}

function countryDisplayBloc(id, bloc) {
  if (!bloc) return '';
  if (String(bloc).startsWith('aeon:bloc.')) return bloc;
  if (CORE_GREYZONE_COUNTRIES.has(id)) return 'ungoverned';
  return state.layers.regionDetails ? bloc : '';
}

function renderCountryNames() {
  const g = document.getElementById('g-country-names');
  g.innerHTML = '';
  if (!state.layers.countryNames || viewport.zoom < COUNTRY_NAME_ZOOM) return;

  for (const f of state.countries) {
    const name = f.properties?.name;
    const label = countryLabelPoint(f);
    if (!name || !label || label.area < 600) continue;

    const t = makeLabel(name, label.x, label.y, 'map-label map-label-country', {
      fontSize: 9,
      padding: 8,
    });
    if (t) g.appendChild(t);
  }
}

function countryLabelPoint(feature) {
  const rings = [];
  const geo = feature.geometry;
  if (!geo) return null;
  if (geo.type === 'Polygon') {
    rings.push(...geo.coordinates);
  } else if (geo.type === 'MultiPolygon') {
    for (const poly of geo.coordinates) rings.push(...poly);
  }

  let best = null;
  for (const ring of rings) {
    const stats = ringStats(ring);
    if (!stats) continue;
    if (!best || stats.area > best.area) best = stats;
  }
  return best;
}

function ringStats(ring) {
  if (!ring || ring.length < 3) return null;

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let sumX = 0;
  let sumY = 0;
  let count = 0;

  for (const [lng, lat] of ring) {
    const { x, y } = proj(lat, lng);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
    sumX += x;
    sumY += y;
    count += 1;
  }

  const area = (maxX - minX) * (maxY - minY);
  return {
    x: sumX / count,
    y: sumY / count,
    area,
  };
}

function renderRegions() {
  const g = document.getElementById('g-regions');
  g.innerHTML = '';
  if (state.layers.regions) {
    renderStoryAreas(g);
  }
  if (state.layers.regionDetails) {
    renderRegionDetails(g);
  }
}

function renderStoryAreas(g) {
  for (const r of STORY_AREAS) {
    if (r.lat == null || r.lng == null) continue;
    const { x, y } = proj(r.lat, r.lng);

    const marker = svgEl('g', { class: 'region-marker region-marker-story' });
    marker.dataset.interactive = 'true';
    marker.appendChild(svgEl('circle', {
      cx: x,
      cy: y,
      r: markerSize(8),
      fill: 'rgba(10,10,15,.72)',
      stroke: r.mapColor || '#c8a870',
      'stroke-width': markerStroke(1.8),
    }));
    marker.appendChild(svgEl('circle', {
      cx: x,
      cy: y,
      r: markerSize(3),
      fill: r.mapColor || '#c8a870',
    }));
    marker.addEventListener('click', e => { e.stopPropagation(); showRegion(r); });
    g.appendChild(marker);

    if (viewport.zoom <= STORY_LABEL_ZOOM_MAX) {
      const label = makeLabel(r.name, x, y, 'map-label map-label-story-area', {
        fontSize: 16,
        padding: 14,
        offsets: [
          { x: 0, y: -20 },
          { x: 0, y: 26 },
          { x: 56, y: -4 },
          { x: -56, y: -4 },
        ],
        collision: false,
        pill: true,
        pillPad: 6,
      });
      if (label) {
        label.addEventListener('click', () => showRegion(r));
        label.style.pointerEvents = 'auto';
        label.style.cursor = 'pointer';
        g.appendChild(label);
      }
    }
  }
}

function renderRegionDetails(g) {
  for (const r of state.canon.regions || []) {
    if (r.lat == null || r.lng == null) continue;
    const { x, y } = proj(r.lat, r.lng);

    const marker = svgEl('g', { class: 'region-marker region-marker-detail' });
    marker.dataset.interactive = 'true';
    marker.appendChild(svgEl('circle', {
      cx: x,
      cy: y,
      r: markerSize(4.5),
      fill: 'rgba(10,10,15,.55)',
      stroke: r.mapColor || '#c8a870',
      'stroke-width': markerStroke(1),
    }));
    marker.addEventListener('click', e => { e.stopPropagation(); showRegion(r); });
    g.appendChild(marker);

    const label = makeLabel(r.name, x, y, 'map-label map-label-region-detail', {
      fontSize: 10,
      padding: 6,
      offsets: [
        { x: 0, y: -11 },
        { x: 0, y: 16 },
        { x: 30, y: 0 },
        { x: -30, y: 0 },
      ],
    });
    if (!label) continue;
    label.addEventListener('click', () => showRegion(r));
    label.style.pointerEvents = 'auto';
    label.style.cursor = 'pointer';
    g.appendChild(label);
  }
}

function renderPlaces() {
  const g = document.getElementById('g-places');
  g.innerHTML = '';
  if (!state.layers.places) return;

  for (const p of state.canon.places || []) {
    if (!isPlaceVisible(p)) continue;
    if (p.lat == null || p.lng == null) continue;
    const { x, y } = proj(p.lat, p.lng);

    const outer = svgEl('circle', {
      cx: x,
      cy: y,
      r: markerSize(5.5),
      fill: 'none',
      stroke: p.mapColor || '#ddd8cc',
      'stroke-width': markerStroke(1.2),
    });
    const inner = svgEl('circle', {
      cx: x,
      cy: y,
      r: markerSize(2.5),
      fill: p.mapColor || '#ddd8cc',
    });
    [outer, inner].forEach(el => {
      el.classList.add('place-dot');
      el.addEventListener('click', e => { e.stopPropagation(); showPlace(p); });
    });

    g.appendChild(outer);
    g.appendChild(inner);

    if (viewport.zoom >= PLACE_LABEL_ZOOM) {
      const label = makeLabel(p.name, x, y, 'map-label map-label-place', {
        fontSize: 10,
        offsets: [
          { x: 0, y: -14 },
          { x: 0, y: 18 },
          { x: 34, y: 0 },
          { x: -34, y: 0 },
        ],
        padding: 7,
      });
      if (label) g.appendChild(label);
    }
  }
}

function renderChars() {
  const g = document.getElementById('g-chars');
  g.innerHTML = '';
  if (!state.layers.chars || !state.chapter) return;

  for (const char of state.canon.characters || []) {
    const cstate = getCharStateAt(char);
    if (!cstate || !cstate.locatedAt) continue;

    const loc = [...(state.canon.regions || []), ...(state.canon.places || [])]
      .find(l => l.id === cstate.locatedAt);
    if (!loc || loc.lat == null) continue;

    const { x, y } = proj(loc.lat, loc.lng);
    const group = svgEl('g', { class: 'char-marker', transform: `translate(${x},${y}) scale(${markerSize(1)})` });
    group.dataset.interactive = 'true';
    const pulse = svgEl('circle', { cx: 0, cy: 0, r: 10, fill: '#e8d090', 'fill-opacity': .3, class: 'char-pulse' });
    const diamond = svgEl('polygon', {
      points: '0,-8 7,0 0,8 -7,0',
      fill: '#e8d090', 'fill-opacity': .9,
      stroke: '#0a0a0f', 'stroke-width': 1, class: 'char-inner',
    });
    const label = svgEl('text', {
      x: 0,
      y: 18,
      'text-anchor': 'middle',
      class: 'map-label map-label-char',
      style: 'font-size:11px',
    });
    label.textContent = char.name;

    group.appendChild(pulse);
    group.appendChild(diamond);
    group.appendChild(label);
    group.addEventListener('click', e => { e.stopPropagation(); showChar(char, cstate); });
    g.appendChild(group);
  }
}

// ─── PANELS ──────────────────────────────────────────────────────────────
function showPanel(id) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function entityLink(id) {
  const prefix = UI_LANG === 'de' ? '/de' : '';
  return id ? `${prefix}/wiki/${id.replace(/^aeon:/, '').replace(/[.#]/g, '-')}/` : '#';
}

function showCountry(data) {
  const ui = MAP_UI[UI_LANG];
  const panel = document.getElementById('panel-location');
  const blocLabel = data.bloc
    ? (BLOC_LABELS[data.bloc] || data.bloc.replace(/^aeon:bloc\./, '').toUpperCase())
    : ui.unknown;
  const status = data.bloc?.startsWith('aeon:') ? 'bloc-territory' : (data.bloc || '');
  const badges = UI_LANG === 'de' ? STATUS_BADGE_DE : STATUS_BADGE;
  const [statusText, statusCls] = badges[status] || [ui.unaffiliated, ''];

  panel.innerHTML = `
    <div class="panel-title">${escapeHtml(ui.country)}</div>
    <div class="detail-name">${escapeHtml(data.name || ui.unknown)}</div>
    <div class="detail-sub">${escapeHtml(blocLabel)}</div>
    <span class="badge ${statusCls}">${escapeHtml(statusText)}</span>
    <p class="detail-desc mt-2">${escapeHtml(ui.iso)}: <code>${escapeHtml(data.iso || '')}</code></p>
    <p class="detail-desc mt-1">${escapeHtml(ui.countryNote)}</p>
  `;
  showPanel('panel-location');
}

function showRegion(r) {
  const ui = MAP_UI[UI_LANG];
  const panel = document.getElementById('panel-location');
  const blocLabel = r.controlledBy ? (BLOC_LABELS[r.controlledBy] || r.controlledBy) : ui.unaffiliated;
  const badges = UI_LANG === 'de' ? STATUS_BADGE_DE : STATUS_BADGE;
  const [statusText, statusCls] = badges[r.controlStatus] || [ui.unknown, ''];

  panel.innerHTML = `
    <div class="panel-title">${escapeHtml(ui.region)}</div>
    <div class="detail-name">${escapeHtml(r.name)}</div>
    <div class="detail-sub">${escapeHtml(blocLabel)}</div>
    <span class="badge ${statusCls}">${escapeHtml(statusText)}</span>
    <p class="detail-desc mt-2">${escapeHtml(UI_LANG === 'de' && r.descriptionDe ? r.descriptionDe : r.description || '')}</p>
    ${r.includes ? `<p class="detail-desc mt-1 muted"><strong>Includes:</strong> ${escapeHtml(r.includes)}</p>` : ''}
    <a class="detail-link" href="${entityLink(r.id)}">${escapeHtml(ui.wikiEntry)}</a>
  `;
  showPanel('panel-location');
}

function showPlace(p) {
  const ui = MAP_UI[UI_LANG];
  const panel = document.getElementById('panel-location');
  const badges = UI_LANG === 'de' ? STATUS_BADGE_DE : STATUS_BADGE;
  const [statusText, statusCls] = badges[p.placeType] || [ui.unknown, ''];

  panel.innerHTML = `
    <div class="panel-title">${escapeHtml(ui.place)}</div>
    <div class="detail-name">${escapeHtml(p.name)}</div>
    <div class="detail-sub">${escapeHtml(p.partOf ? `${ui.partOf} ${p.partOf.replace(/^aeon:location\./, '').replace(/-/g, ' ')}` : '')}</div>
    <span class="badge ${statusCls}">${escapeHtml(statusText)}</span>
    <p class="detail-desc mt-2">${escapeHtml(p.description || '')}</p>
    ${p.firstRevealedIn ? `<p class="detail-desc mt-1 muted">${escapeHtml(ui.firstSeen)} · <code>${escapeHtml(p.firstRevealedIn)}</code></p>` : ''}
    <a class="detail-link" href="${entityLink(p.id)}">${escapeHtml(ui.wikiEntry)}</a>
  `;
  showPanel('panel-location');
}

function showChar(char, cstate) {
  const ui = MAP_UI[UI_LANG];
  const panel = document.getElementById('panel-char');
  const stats = cstate.stats || {};
  const hp = stats.health ?? 0;
  const maxHp = stats.maxHealth ?? 100;
  const statKeys = ['health','maxHealth','mana','maxMana','strength','agility','endurance','intelligence','perception','willpower','charisma'];
  const statsHtml = statKeys
    .filter(k => stats[k] !== undefined)
    .map(k => `<div class="stat-row"><span class="stat-name">${k}</span><span class="stat-val">${stats[k]}</span></div>`)
    .join('');

  const effects = (cstate.statusEffects || []).map(e => `<span class="effect-tag">${escapeHtml(e)}</span>`).join('') || `<span class="item-none">${escapeHtml(ui.none)}</span>`;
  const abilities = listOrNone(cstate.abilities, a => `<span>${escapeHtml(a.name)}</span><span class="tag">${escapeHtml(a.rank || '')}</span>`);
  const skills = listOrNone(cstate.skills, s => `<span>${escapeHtml(s.name)}</span><span class="tag">lv${s.level || 0}</span>`);
  const inventory = listOrNone(cstate.inventory, i => `<span>${escapeHtml(i.name)}${i.quantity > 1 ? ' ×' + i.quantity : ''}</span><span class="tag">${escapeHtml(i.rarity || '')}</span>`);

  const equip = cstate.equipment || {};
  const slots = [['Head','head'],['Chest','chest'],['Hands','hands'],['Legs','legs'],['Feet','feet'],['Main','weaponMain'],['Off','weaponOff']];
  const equipHtml = slots.map(([label, key]) => {
    const item = equip[key];
    return `<div class="equip-slot"><div class="slot-name">${label}</div>${item ? `<div class="slot-item">${escapeHtml(item.name)}</div>` : '<div class="slot-empty">—</div>'}</div>`;
  }).join('');

  panel.innerHTML = `
    <div class="panel-title">${escapeHtml(ui.character)}</div>
    <div class="char-name">${escapeHtml(char.name)}</div>
    <div class="char-title">${escapeHtml(cstate.title ? cstate.title : ui.empty)}</div>
    <div class="char-level">${escapeHtml(ui.level)} ${cstate.level ?? 0} · XP ${cstate.experience ?? 0}</div>
    <div class="hp-bar"><div class="hp-fill" style="width:${Math.round((hp / Math.max(maxHp,1)) * 100)}%"></div></div>
    <div class="section-head">${escapeHtml(ui.stats)}</div>
    <div class="stats-grid">${statsHtml}</div>
    <div class="section-head">${escapeHtml(ui.statusEffects)}</div>
    <div class="effect-list">${effects}</div>
    <div class="section-head">${escapeHtml(ui.abilities)}</div>
    <ul class="item-list">${abilities}</ul>
    <div class="section-head">${escapeHtml(ui.skills)}</div>
    <ul class="item-list">${skills}</ul>
    <div class="section-head">${escapeHtml(ui.equipment)}</div>
    <div class="equip-grid">${equipHtml}</div>
    <div class="section-head">${escapeHtml(ui.inventory)}</div>
    <ul class="item-list">${inventory}</ul>
    <div class="section-head">${escapeHtml(ui.notes)}</div>
    <div class="notes-box">${escapeHtml(cstate.notes || ui.empty)}</div>
    <a class="detail-link" href="${entityLink(char.id)}">${escapeHtml(ui.wikiEntry)}</a>
  `;
  showPanel('panel-char');
}

function listOrNone(arr, tplFn) {
  if (!arr || !arr.length) return '<li class="item-none">—</li>';
  return arr.map(item => `<li>${tplFn(item)}</li>`).join('');
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;' })[c]);
}

// ─── CONTROLS ─────────────────────────────────────────────────────────────
function bindControls() {
  const svg = document.getElementById('world-svg');
  let drag = null;
  let didDrag = false;

  // Layer toggles
  document.querySelectorAll('button.tb[data-layer]').forEach(btn => {
    btn.addEventListener('click', () => {
      const layer = btn.dataset.layer;
      state.layers[layer] = !state.layers[layer];
      btn.classList.toggle('active', state.layers[layer]);
      renderAll();
    });
  });

  // Era buttons (visual only — present-day data only for now)
  document.querySelectorAll('button.tb[data-era]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('button.tb[data-era]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderAll();
    });
  });

  svg.addEventListener('wheel', e => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.2 : 1 / 1.2;
    const p = svgPointFromEvent(svg, e);
    zoomAt(p.x, p.y, factor);
  }, { passive: false });

  svg.addEventListener('mousedown', e => {
    if (e.button !== 0) return;
    const p = svgPointFromEvent(svg, e);
    drag = {
      x: p.x,
      y: p.y,
      tx: viewport.tx,
      ty: viewport.ty,
    };
    didDrag = false;
    svg.classList.add('dragging');
  });

  window.addEventListener('mousemove', e => {
    if (!drag) return;
    const p = svgPointFromEvent(svg, e);
    const dx = p.x - drag.x;
    const dy = p.y - drag.y;
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) didDrag = true;
    viewport.tx = drag.tx + dx;
    viewport.ty = drag.ty + dy;
    clampViewport();
    applyViewport();
  });

  window.addEventListener('mouseup', () => {
    if (!drag) return;
    drag = null;
    svg.classList.remove('dragging');
  });

  svg.addEventListener('dblclick', e => {
    e.preventDefault();
    const p = svgPointFromEvent(svg, e);
    zoomAt(p.x, p.y, 2);
  });

  document.getElementById('zoom-in')?.addEventListener('click', () => zoomStep(1.3));
  document.getElementById('zoom-out')?.addEventListener('click', () => zoomStep(1 / 1.3));
  document.getElementById('zoom-reset')?.addEventListener('click', resetViewport);

  // Click background to reset panel
  svg.addEventListener('click', e => {
    if (didDrag) {
      didDrag = false;
      return;
    }

    const t = e.target;
    if (
      t.id === 'world-svg' ||
      t.id === 'g-viewport' ||
      t.tagName === 'line' ||
      (t.tagName === 'g' && !t.dataset.interactive)
    ) {
      showPanel('panel-default');
    }
  });
}
