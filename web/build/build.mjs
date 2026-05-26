#!/usr/bin/env node
// Builds the static site from the canon. Pure node, no dependencies.
//
//   web/site/
//     index.html              ← landing
//     about/index.html        ← about
//     reader/index.html       ← reader stub
//     companion/index.html    ← map + progression
//     wiki/index.html         ← canon browser
//     wiki/<slug>/index.html  ← one page per canon entity
//     assets/data/canon.json  ← runtime data for the map
//
// Anything under wiki/ is regenerated on each build. The rest of site/ is
// overwritten in place — manually placed assets in assets/ are kept.

import { mkdir, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCanon, entitySlug } from './lib/canon.mjs';
import { landing } from './templates/landing.mjs';
import { about } from './templates/about.mjs';
import { reader } from './templates/reader.mjs';
import { companion } from './templates/companion.mjs';
import { wikiIndex, wikiEntity } from './templates/wiki.mjs';

const root = path.resolve(fileURLToPath(import.meta.url), '../..');
const dataDir = path.resolve(root, '..', 'data');
const siteDir = path.join(root, 'site');

async function writePage(relPath, html) {
  const full = path.join(siteDir, relPath, 'index.html');
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, html.toString(), 'utf8');
  return full;
}

async function main() {
  const t0 = Date.now();
  console.log('▸ Loading canon from', path.relative(process.cwd(), dataDir));
  const canon = await loadCanon(dataDir);
  console.log(`  ${canon.entities.size} entities · v${canon.version.version} (${canon.version.status})`);

  // Clean wiki output — it is fully regenerated
  await rm(path.join(siteDir, 'wiki'), { recursive: true, force: true });

  // Static pages
  const pages = [
    ['',           landing(canon)],
    ['about',      about(canon)],
    ['reader',     reader(canon)],
    ['companion',  companion(canon)],
    ['wiki',       wikiIndex(canon)],
  ];

  for (const [p, html] of pages) {
    const f = await writePage(p, html);
    console.log('  wrote', path.relative(root, f));
  }

  // One page per entity
  let entityCount = 0;
  for (const node of canon.entities.values()) {
    const slug = entitySlug(node.id);
    await writePage(path.join('wiki', slug), wikiEntity(canon, node));
    entityCount++;
  }
  console.log(`  wrote ${entityCount} entity pages`);

  // Map runtime data (slim JSON — only the fields the map needs)
  const places = [...canon.entities.values()].filter(e => e.type === 'Settlement');
  const regions = [...canon.entities.values()].filter(e => e.type === 'Location');
  const blocs = [...canon.entities.values()].filter(e => e.type === 'PoliticalBloc' || e.type === 'SovereignState');
  const ais = [...canon.entities.values()].filter(e => e.type === 'ArtificialIntelligence');
  const characters = [...canon.entities.values()].filter(e => e.type === 'Character');

  const canonExport = {
    version: canon.version,
    blocs: blocs.map(b => ({ id: b.id, name: b.name, abbreviation: b.abbreviation, description: b.description })),
    ais: ais.map(a => ({ id: a.id, name: a.name, affiliatedWith: a.affiliatedWith, description: a.description })),
    regions: regions.map(r => ({
      id: r.id, name: r.name, controlledBy: r.controlledBy || null,
      controlStatus: r.controlStatus, lat: r.coordinatesLat, lng: r.coordinatesLng,
      mapColor: r.mapColor, description: r.description, includes: r.includes || null,
    })),
    places: places.map(p => ({
      id: p.id, name: p.name, placeType: p.placeType, partOf: p.partOf || null,
      lat: p.coordinatesLat, lng: p.coordinatesLng, mapColor: p.mapColor,
      firstRevealedIn: p.firstRevealedIn || null, description: p.description,
    })),
    characters: characters.map(c => {
      const prog = canon.progression.get(c.id);
      return {
        id: c.id, name: c.name,
        affiliatedWith: c.affiliatedWith || null,
        chosenBy: c.chosenBy || null,
        description: c.description,
        states: prog ? (prog.states || []) : [],
      };
    }),
    // Bloc → ORION/MANDATE/DOMINION → country mapping for choropleth.
    // Natural Earth countries-110m uses ISO-3166 numeric IDs. The mapping
    // below assigns countries to blocs based on canon prose. Edge-cases
    // (DACH, India, etc.) are listed separately.
    countryBlocs: COUNTRY_BLOCS,
  };

  const canonJsonPath = path.join(siteDir, 'assets', 'data', 'canon.json');
  await mkdir(path.dirname(canonJsonPath), { recursive: true });
  await writeFile(canonJsonPath, JSON.stringify(canonExport, null, 2), 'utf8');
  console.log('  wrote', path.relative(root, canonJsonPath));

  console.log(`✓ done in ${Date.now() - t0}ms`);
}

// ────────────────────────────────────────────────────────────────────────────
// Country → bloc/status mapping. ISO-3166 numeric (matches countries-110m.json).
// Values are bloc IDs ("aeon:bloc.*") or status strings ("ungoverned",
// "contested", "collapsed"). Reflects canon descriptions of T+10-15.
// ────────────────────────────────────────────────────────────────────────────
const COUNTRY_BLOCS = {
  // ORION / USA Bloc
  '840': 'aeon:bloc.usa',   // United States
  '124': 'aeon:bloc.usa',   // Canada
  '484': 'aeon:bloc.usa',   // Mexico
  '250': 'aeon:bloc.usa',   // France
  '826': 'aeon:bloc.usa',   // United Kingdom
  '372': 'aeon:bloc.usa',   // Ireland
  '528': 'aeon:bloc.usa',   // Netherlands
  '056': 'aeon:bloc.usa',   // Belgium
  '442': 'aeon:bloc.usa',   // Luxembourg
  '208': 'aeon:bloc.usa',   // Denmark
  '578': 'aeon:bloc.usa',   // Norway
  '752': 'aeon:bloc.usa',   // Sweden
  '246': 'aeon:bloc.usa',   // Finland
  '352': 'aeon:bloc.usa',   // Iceland
  '380': 'aeon:bloc.usa',   // Italy
  '724': 'aeon:bloc.usa',   // Spain
  '620': 'aeon:bloc.usa',   // Portugal
  '300': 'aeon:bloc.usa',   // Greece
  '392': 'aeon:bloc.usa',   // Japan
  '036': 'aeon:bloc.usa',   // Australia
  '554': 'aeon:bloc.usa',   // New Zealand

  // MANDATE / New China
  '156': 'aeon:bloc.new-china', // China
  '158': 'aeon:bloc.new-china', // Taiwan
  '344': 'aeon:bloc.new-china', // Hong Kong (NE rolls into 156 usually, kept for safety)
  '704': 'aeon:bloc.new-china', // Vietnam
  '764': 'aeon:bloc.new-china', // Thailand
  '104': 'aeon:bloc.new-china', // Myanmar
  '116': 'aeon:bloc.new-china', // Cambodia
  '418': 'aeon:bloc.new-china', // Laos
  '458': 'aeon:bloc.new-china', // Malaysia
  '702': 'aeon:bloc.new-china', // Singapore
  '360': 'aeon:bloc.new-china', // Indonesia
  '608': 'aeon:bloc.new-china', // Philippines

  // DOMINION / Eurasian Concord
  '643': 'aeon:bloc.ec', // Russia
  '112': 'aeon:bloc.ec', // Belarus
  '398': 'aeon:bloc.ec', // Kazakhstan
  '417': 'aeon:bloc.ec', // Kyrgyzstan
  '762': 'aeon:bloc.ec', // Tajikistan
  '795': 'aeon:bloc.ec', // Turkmenistan
  '860': 'aeon:bloc.ec', // Uzbekistan
  '496': 'aeon:bloc.ec', // Mongolia
  '408': 'aeon:bloc.ec', // North Korea
  '410': 'aeon:bloc.ec', // South Korea (forced reunification per canon)

  // Ungoverned — DACH Grauzone
  '276': 'ungoverned', // Germany
  '040': 'ungoverned', // Austria
  '756': 'ungoverned', // Switzerland
  '438': 'ungoverned', // Liechtenstein

  // Ungoverned — Indian subcontinent
  '356': 'ungoverned', // India
  '050': 'ungoverned', // Bangladesh
  '524': 'ungoverned', // Nepal
  '064': 'ungoverned', // Bhutan
  '144': 'ungoverned', // Sri Lanka

  // Contested — Eastern Europe
  '616': 'contested', // Poland
  '203': 'contested', // Czechia
  '703': 'contested', // Slovakia
  '348': 'contested', // Hungary
  '642': 'contested', // Romania
  '100': 'contested', // Bulgaria
  '233': 'contested', // Estonia
  '428': 'contested', // Latvia
  '440': 'contested', // Lithuania
  '498': 'contested', // Moldova
  '804': 'contested', // Ukraine
  '688': 'contested', // Serbia
  '191': 'contested', // Croatia
  '705': 'contested', // Slovenia
  '070': 'contested', // Bosnia and Herzegovina
  '807': 'contested', // North Macedonia
  '008': 'contested', // Albania
  '499': 'contested', // Montenegro
  '051': 'contested', // Armenia
  '031': 'contested', // Azerbaijan
  '268': 'contested', // Georgia

  // Contested — Middle East
  '364': 'contested', // Iran
  '368': 'contested', // Iraq
  '760': 'contested', // Syria
  '792': 'contested', // Turkey
  '376': 'contested', // Israel
  '275': 'contested', // Palestine
  '400': 'contested', // Jordan
  '422': 'contested', // Lebanon
  '682': 'contested', // Saudi Arabia
  '784': 'contested', // United Arab Emirates
  '414': 'contested', // Kuwait
  '634': 'contested', // Qatar
  '048': 'contested', // Bahrain
  '512': 'contested', // Oman
  '887': 'contested', // Yemen
  '004': 'contested', // Afghanistan
  '586': 'contested', // Pakistan

  // South America — partial ORION south, contested centre, ungoverned Amazon
  '076': 'contested',     // Brazil
  '032': 'aeon:bloc.usa', // Argentina
  '152': 'aeon:bloc.usa', // Chile
  '858': 'aeon:bloc.usa', // Uruguay
  '600': 'contested',     // Paraguay
  '068': 'ungoverned',    // Bolivia
  '604': 'contested',     // Peru
  '218': 'contested',     // Ecuador
  '170': 'contested',     // Colombia
  '862': 'collapsed',     // Venezuela
  '328': 'ungoverned',    // Guyana
  '740': 'ungoverned',    // Suriname

  // Africa — collapsed, automated extraction
  '012': 'collapsed', '434': 'collapsed', '788': 'collapsed', '504': 'collapsed', '729': 'collapsed',
  '818': 'collapsed', '728': 'collapsed', '231': 'collapsed', '262': 'collapsed', '232': 'collapsed',
  '404': 'collapsed', '834': 'collapsed', '800': 'collapsed', '646': 'collapsed', '180': 'collapsed',
  '178': 'collapsed', '108': 'collapsed', '454': 'collapsed', '894': 'collapsed', '716': 'collapsed',
  '710': 'collapsed', '516': 'collapsed', '072': 'collapsed', '748': 'collapsed', '266': 'collapsed',
  '226': 'collapsed', '120': 'collapsed', '140': 'collapsed', '148': 'collapsed', '736': 'collapsed',
  '562': 'collapsed', '854': 'collapsed', '384': 'collapsed', '430': 'collapsed', '694': 'collapsed',
  '288': 'collapsed', '270': 'collapsed', '624': 'collapsed', '466': 'collapsed', '562': 'collapsed',
  '478': 'collapsed', '212': 'collapsed', '768': 'collapsed', '204': 'collapsed', '566': 'collapsed',

  // Central America — quietly under USA logistics
  '320': 'aeon:bloc.usa', '340': 'aeon:bloc.usa', '188': 'aeon:bloc.usa', '222': 'aeon:bloc.usa',
  '558': 'aeon:bloc.usa', '591': 'aeon:bloc.usa', '084': 'aeon:bloc.usa',
};

main().catch(err => { console.error(err); process.exit(1); });
