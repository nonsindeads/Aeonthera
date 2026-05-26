// Companion map — Natural Earth countries (TopoJSON 110m) projected with
// plate carrée, coloured per bloc, overlaid with canon regions, settlements
// and chapter-aware character markers. Pure vanilla JS, single dependency:
// topojson-client (loaded via CDN script tag).

const SVG_W = 900;
const SVG_H = 470;
const TOP_OFFSET = 10; // vertical breathing room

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

const BLOC_CSS = {
  'aeon:bloc.usa':       'c-orion',
  'aeon:bloc.new-china': 'c-mandate',
  'aeon:bloc.ec':        'c-dominion',
  'ungoverned':          'c-ungoverned',
  'contested':           'c-contested',
  'collapsed':           'c-collapsed',
};

// Plate-carrée projection — same as the canon (lat, lng → svg x, y)
function proj(lat, lng) {
  return {
    x: ((lng + 180) / 360) * SVG_W,
    y: ((90 - lat) / 180) * (SVG_H - TOP_OFFSET * 2) + TOP_OFFSET,
  };
}

// Convert a GeoJSON ring (array of [lng, lat]) to an SVG path d-string,
// splitting features that wrap the antimeridian to avoid spaghetti strokes.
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
  layers: { countries: true, regions: true, places: true, chars: true },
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

// ─── RENDER ───────────────────────────────────────────────────────────────
function renderAll() {
  renderGraticule();
  renderCountries();
  renderRegions();
  renderPlaces();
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
    const cls = bloc ? (BLOC_CSS[bloc] || '') : '';

    const p = svgEl('path', { d: featureToPath(f), class: 'country ' + cls });
    p.dataset.iso = id;
    p.dataset.name = f.properties?.name || '';
    p.dataset.bloc = bloc || '';
    p.addEventListener('click', e => { e.stopPropagation(); showCountry(p.dataset); });
    g.appendChild(p);
  }
}

function renderRegions() {
  const g = document.getElementById('g-regions');
  g.innerHTML = '';
  if (!state.layers.regions) return;

  for (const r of state.canon.regions || []) {
    if (r.lat == null || r.lng == null) continue;
    const { x, y } = proj(r.lat, r.lng);
    // Show region as a label cluster — country shapes carry the colouring
    const label = svgEl('text', {
      x, y, 'text-anchor': 'middle', class: 'map-label map-label-region',
    });
    label.textContent = r.name.toUpperCase();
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

    const outer = svgEl('circle', { cx: x, cy: y, r: 5.5, fill: 'none', stroke: p.mapColor || '#ddd8cc', 'stroke-width': 1.2 });
    const inner = svgEl('circle', { cx: x, cy: y, r: 2.5, fill: p.mapColor || '#ddd8cc' });
    [outer, inner].forEach(el => {
      el.classList.add('place-dot');
      el.addEventListener('click', e => { e.stopPropagation(); showPlace(p); });
    });

    const label = svgEl('text', { x, y: y - 9, 'text-anchor': 'middle', class: 'map-label map-label-place' });
    label.textContent = p.name;

    g.appendChild(outer);
    g.appendChild(inner);
    g.appendChild(label);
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
    const group = svgEl('g', { class: 'char-marker', transform: `translate(${x},${y})` });
    const pulse = svgEl('circle', { cx: 0, cy: 0, r: 10, fill: '#e8d090', 'fill-opacity': .3, class: 'char-pulse' });
    const diamond = svgEl('polygon', {
      points: '0,-8 7,0 0,8 -7,0',
      fill: '#e8d090', 'fill-opacity': .9,
      stroke: '#0a0a0f', 'stroke-width': 1, class: 'char-inner',
    });
    const label = svgEl('text', { x: 0, y: 18, 'text-anchor': 'middle', class: 'map-label map-label-char' });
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
  return id ? `/wiki/${id.replace(/^aeon:/, '').replace(/[.#]/g, '-')}/` : '#';
}

function showCountry(data) {
  const panel = document.getElementById('panel-location');
  const blocLabel = data.bloc
    ? (BLOC_LABELS[data.bloc] || data.bloc.replace(/^aeon:bloc\./, '').toUpperCase())
    : '—';
  const status = data.bloc?.startsWith('aeon:') ? 'bloc-territory' : (data.bloc || '');
  const [statusText, statusCls] = STATUS_BADGE[status] || ['Unaffiliated', ''];

  panel.innerHTML = `
    <div class="panel-title">Country</div>
    <div class="detail-name">${escapeHtml(data.name || '—')}</div>
    <div class="detail-sub">${escapeHtml(blocLabel)}</div>
    <span class="badge ${statusCls}">${escapeHtml(statusText)}</span>
    <p class="detail-desc mt-2">ISO numeric: <code>${escapeHtml(data.iso || '')}</code></p>
    <p class="detail-desc mt-1">Country-level affiliation is editorial — based on the canon's bloc descriptions. Region-level detail lives in the regions layer.</p>
  `;
  showPanel('panel-location');
}

function showRegion(r) {
  const panel = document.getElementById('panel-location');
  const blocLabel = r.controlledBy ? (BLOC_LABELS[r.controlledBy] || r.controlledBy) : 'Unaffiliated';
  const [statusText, statusCls] = STATUS_BADGE[r.controlStatus] || ['—', ''];

  panel.innerHTML = `
    <div class="panel-title">Region</div>
    <div class="detail-name">${escapeHtml(r.name)}</div>
    <div class="detail-sub">${escapeHtml(blocLabel)}</div>
    <span class="badge ${statusCls}">${escapeHtml(statusText)}</span>
    <p class="detail-desc mt-2">${escapeHtml(r.description || '')}</p>
    ${r.includes ? `<p class="detail-desc mt-1 muted"><strong>Includes:</strong> ${escapeHtml(r.includes)}</p>` : ''}
    <a class="detail-link" href="${entityLink(r.id)}">Wiki entry →</a>
  `;
  showPanel('panel-location');
}

function showPlace(p) {
  const panel = document.getElementById('panel-location');
  const [statusText, statusCls] = STATUS_BADGE[p.placeType] || ['—', ''];

  panel.innerHTML = `
    <div class="panel-title">Place</div>
    <div class="detail-name">${escapeHtml(p.name)}</div>
    <div class="detail-sub">${escapeHtml(p.partOf ? `Part of ${p.partOf.replace(/^aeon:location\./, '').replace(/-/g, ' ')}` : '')}</div>
    <span class="badge ${statusCls}">${escapeHtml(statusText)}</span>
    <p class="detail-desc mt-2">${escapeHtml(p.description || '')}</p>
    ${p.firstRevealedIn ? `<p class="detail-desc mt-1 muted">First seen · <code>${escapeHtml(p.firstRevealedIn)}</code></p>` : ''}
    <a class="detail-link" href="${entityLink(p.id)}">Wiki entry →</a>
  `;
  showPanel('panel-location');
}

function showChar(char, cstate) {
  const panel = document.getElementById('panel-char');
  const stats = cstate.stats || {};
  const hp = stats.health ?? 0;
  const maxHp = stats.maxHealth ?? 100;
  const statKeys = ['health','maxHealth','mana','maxMana','strength','agility','endurance','intelligence','perception','willpower','charisma'];
  const statsHtml = statKeys
    .filter(k => stats[k] !== undefined)
    .map(k => `<div class="stat-row"><span class="stat-name">${k}</span><span class="stat-val">${stats[k]}</span></div>`)
    .join('');

  const effects = (cstate.statusEffects || []).map(e => `<span class="effect-tag">${escapeHtml(e)}</span>`).join('') || '<span class="item-none">none</span>';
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
    <div class="panel-title">Character</div>
    <div class="char-name">${escapeHtml(char.name)}</div>
    <div class="char-title">${escapeHtml(cstate.title ? cstate.title : '—')}</div>
    <div class="char-level">Level ${cstate.level ?? 0} · XP ${cstate.experience ?? 0}</div>
    <div class="hp-bar"><div class="hp-fill" style="width:${Math.round((hp / Math.max(maxHp,1)) * 100)}%"></div></div>
    <div class="section-head">Stats</div>
    <div class="stats-grid">${statsHtml}</div>
    <div class="section-head">Status Effects</div>
    <div class="effect-list">${effects}</div>
    <div class="section-head">Abilities</div>
    <ul class="item-list">${abilities}</ul>
    <div class="section-head">Skills</div>
    <ul class="item-list">${skills}</ul>
    <div class="section-head">Equipment</div>
    <div class="equip-grid">${equipHtml}</div>
    <div class="section-head">Inventory</div>
    <ul class="item-list">${inventory}</ul>
    <div class="section-head">Notes</div>
    <div class="notes-box">${escapeHtml(cstate.notes || '—')}</div>
    <a class="detail-link" href="${entityLink(char.id)}">Wiki entry →</a>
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

  // Click background to reset panel
  document.getElementById('world-svg').addEventListener('click', e => {
    if (e.target.id === 'world-svg' || e.target.tagName === 'line') showPanel('panel-default');
  });
}
