import { h } from '../lib/render.mjs';
import { layout } from './layout.mjs';

// Companion = world map + chapter-aware progression.
// All data comes from /assets/data/canon.json (built from JSON-LD) and
// /assets/data/countries-110m.json (Natural Earth). The map UI lives in
// /assets/js/map.js so this template stays presentation-only.

export function companion(canon) {
  const head = `<link rel="stylesheet" href="/assets/css/companion.css">
<link rel="preload" as="fetch" href="/assets/data/canon.json" crossorigin>
<link rel="preload" as="fetch" href="/assets/data/countries-110m.json" crossorigin>
<script src="https://cdn.jsdelivr.net/npm/topojson-client@3/dist/topojson-client.min.js" defer></script>
<script type="module" src="/assets/js/map.js"></script>`;

  const body = h`
    <div class="companion-shell">
      <aside class="companion-toolbar">
        <div class="tb-group">
          <span class="tb-label">Era</span>
          <button class="tb" data-era="pre">T−X · Pre-Cascade</button>
          <button class="tb" data-era="t0">T0 · Cascade</button>
          <button class="tb active" data-era="present">T+10-15 · Story</button>
        </div>
        <div class="tb-group">
          <span class="tb-label">Chapter</span>
          <select class="tb" id="chapter-select">
            <option value="">— none —</option>
          </select>
        </div>
        <div class="tb-group">
          <span class="tb-label">Show</span>
          <button class="tb active" data-layer="countries">Borders</button>
          <button class="tb active" data-layer="regions">Regions</button>
          <button class="tb active" data-layer="places">Places</button>
          <button class="tb active" data-layer="chars">Characters</button>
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
            <g id="g-graticule"></g>
            <g id="g-countries"></g>
            <g id="g-regions"></g>
            <g id="g-places"></g>
            <g id="g-chars"></g>
          </svg>
          <div class="map-legend">
            <div class="leg-row"><span class="dot" style="background:#2a4d8f"></span>ORION · USA bloc</div>
            <div class="leg-row"><span class="dot" style="background:#b5352a"></span>MANDATE · New China</div>
            <div class="leg-row"><span class="dot" style="background:#8b2020"></span>DOMINION · Eurasian Concord</div>
            <div class="leg-row"><span class="dot" style="background:#8b7355"></span>Grauzone</div>
            <div class="leg-row"><span class="dot" style="background:#6b5b45"></span>Contested</div>
            <div class="leg-row"><span class="dot" style="background:#5a5040"></span>Collapsed</div>
            <div class="leg-row"><span class="dot dot-ring"></span>Specific place</div>
            <div class="leg-row"><span class="diamond"></span>Character</div>
          </div>
        </div>

        <aside class="companion-sidebar">
          <div class="panel active" id="panel-default">
            <div class="panel-title">Info</div>
            <p>Click a country, region, place or character to see details.</p>
            <p class="mt-1">Use the chapter selector to track positions through the story. Borders show the present-day political map (T+10-15), with bloc colouring overlaid on Natural Earth country outlines.</p>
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
    description: 'World map of the Aeonthera blocs, regions, settlements and character positions.',
    active: 'companion',
    canon,
    body,
    extraHead: head,
    bodyClass: 'body-companion',
  });
}
