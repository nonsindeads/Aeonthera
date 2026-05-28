import { h } from '../lib/render.mjs';
import { layout } from './layout.mjs';

const COPY = {
  en: {
    era: 'Era',
    pre: 'T−X · Pre-Cascade',
    t0: 'T0 · Cascade',
    present: 'T+10-15 · Story',
    chapter: 'Chapter',
    none: '— none —',
    show: 'Show',
    borders: 'Borders',
    storyAreas: 'Story Areas',
    details: 'Details',
    places: 'Places',
    characters: 'Characters',
    countries: 'Countries',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    reset: 'Reset view',
    greyzone: 'Greyzone core',
    marker: 'Place / Region marker',
    info: 'Info',
    default1: 'Click a country, region, place or character to see details.',
    default2: 'Use the chapter selector to track positions through the story. Borders show the present-day political map (T+10-15), with bloc colouring overlaid on Natural Earth country outlines.',
    title: 'Companion',
    description: 'World map of the Aeonthera blocs, regions, settlements and character positions.',
  },
  de: {
    era: 'Zeit',
    pre: 'T−X · Vor der Kaskade',
    t0: 'T0 · Kaskade',
    present: 'T+10-15 · Story',
    chapter: 'Kapitel',
    none: '— keines —',
    show: 'Anzeige',
    borders: 'Grenzen',
    storyAreas: 'Story-Gebiete',
    details: 'Details',
    places: 'Orte',
    characters: 'Charaktere',
    countries: 'Länder',
    zoomIn: 'Vergrößern',
    zoomOut: 'Verkleinern',
    reset: 'Ansicht zurücksetzen',
    greyzone: 'Greyzone-Kern',
    marker: 'Ort / Regionsmarker',
    info: 'Info',
    default1: 'Klicke auf ein Land, eine Region, einen Ort oder einen Charakter, um Details zu sehen.',
    default2: 'Nutze die Kapitelauswahl, um Positionen im Verlauf der Story zu verfolgen. Die Grenzen zeigen die politische Karte bei T+10-15 mit farbiger Blockzuordnung.',
    title: 'Karte',
    description: 'Weltkarte der Aeonthera-Blöcke, Regionen, Siedlungen und Charakterpositionen.',
  },
};

// Companion = world map + chapter-aware progression.
// All data comes from /assets/data/canon.json (built from JSON-LD) and
// /assets/data/countries-110m.json (Natural Earth). The map UI lives in
// /assets/js/map.js so this template stays presentation-only.

export function companion(canon, { lang = 'en' } = {}) {
  const t = COPY[lang] || COPY.en;
  const head = `<link rel="stylesheet" href="/assets/css/companion.css?v=20260526-i18n-contrast">
<link rel="preload" as="fetch" href="/assets/data/canon.json" crossorigin>
<link rel="preload" as="fetch" href="/assets/data/countries-110m.json" crossorigin>
<script src="https://cdn.jsdelivr.net/npm/topojson-client@3/dist/topojson-client.min.js" defer></script>
<script type="module" src="/assets/js/map.js?v=20260526-map-story-clean"></script>`;

  const body = h`
    <div class="companion-shell">
      <aside class="companion-toolbar">
        <div class="tb-group">
          <span class="tb-label">${t.era}</span>
          <button class="tb" data-era="pre">${t.pre}</button>
          <button class="tb" data-era="t0">${t.t0}</button>
          <button class="tb active" data-era="present">${t.present}</button>
        </div>
        <div class="tb-group">
          <span class="tb-label">${t.chapter}</span>
          <select class="tb" id="chapter-select">
            <option value="">${t.none}</option>
          </select>
        </div>
        <div class="tb-group">
          <span class="tb-label">${t.show}</span>
          <button class="tb active" data-layer="countries">${t.borders}</button>
          <button class="tb active" data-layer="regions">${t.storyAreas}</button>
          <button class="tb" data-layer="regionDetails">${t.details}</button>
          <button class="tb active" data-layer="places">${t.places}</button>
          <button class="tb active" data-layer="chars">${t.characters}</button>
          <button class="tb" data-layer="countryNames">${t.countries}</button>
        </div>
      </aside>

      <div class="companion-main">
        <div class="companion-map">
          <svg id="world-svg" viewBox="0 0 900 470" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
            <defs>
              <pattern id="hatch" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="6" stroke="#3a2a10" stroke-width="1.5"/>
              </pattern>
            </defs>
            <g id="g-viewport">
              <g id="g-graticule"></g>
              <g id="g-countries"></g>
              <g id="g-country-names"></g>
              <g id="g-regions"></g>
              <g id="g-places"></g>
              <g id="g-chars"></g>
            </g>
          </svg>
          <div class="map-zoom-controls">
            <button class="map-zoom-btn" id="zoom-in" title="${t.zoomIn}">+</button>
            <button class="map-zoom-btn" id="zoom-out" title="${t.zoomOut}">−</button>
            <button class="map-zoom-btn" id="zoom-reset" title="${t.reset}">⌂</button>
          </div>
          <div class="map-legend">
            <div class="leg-row"><span class="dot" style="background:#2a4d8f"></span>ORION</div>
            <div class="leg-row"><span class="dot" style="background:#b5352a"></span>MANDATE</div>
            <div class="leg-row"><span class="dot" style="background:#8b2020"></span>DOMINION</div>
            <div class="leg-row"><span class="dot dot-hatch"></span>${t.greyzone}</div>
            <div class="leg-row"><span class="dot dot-ring"></span>${t.marker}</div>
            <div class="leg-row"><span class="diamond"></span>${t.characters}</div>
          </div>
        </div>

        <aside class="companion-sidebar">
          <div class="panel active" id="panel-default">
            <div class="panel-title">${t.info}</div>
            <p>${t.default1}</p>
            <p class="mt-1">${t.default2}</p>
            <p class="mt-2 muted" style="font-size:.7rem">Canon v${canon.version.version} · ${canon.entities.size} entities</p>
          </div>
          <div class="panel" id="panel-location"></div>
          <div class="panel" id="panel-char"></div>
        </aside>
      </div>
    </div>

  `;

  return layout({
    title: 'Companion',
    description: t.description,
    active: 'companion',
    canon,
    body,
    extraHead: head,
    bodyClass: 'body-companion',
    lang,
    currentPath: '/companion/',
  });
}
