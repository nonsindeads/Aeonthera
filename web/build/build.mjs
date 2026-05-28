#!/usr/bin/env node
// Builds the static site from the canon. Pure node, no dependencies.
//
//   web/site/
//     index.html              ← landing
//     about/index.html        ← about
//     reader/index.html       ← chapter list
//     reader/<slug>/index.html← individual chapter pages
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
import { loadChapters } from './lib/chapters.mjs';
import { landing } from './templates/landing.mjs';
import { about } from './templates/about.mjs';
import { reader, readerChapter } from './templates/reader.mjs';
import { companion } from './templates/companion.mjs';
import { wikiIndex, wikiEntity } from './templates/wiki.mjs';
import { timeline } from './templates/timeline.mjs';
import { langPath } from './lib/i18n.mjs';

const root    = path.resolve(fileURLToPath(import.meta.url), '../..');
const dataDir = path.resolve(root, '..', 'data');
const workDir = path.resolve(root, '..', 'work');
const siteDir = path.join(root, 'site');

async function writePage(relPath, html) {
  const full = path.join(siteDir, relPath, 'index.html');
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, html.toString(), 'utf8');
  return full;
}

function redirectPage(target, title = 'Redirect', lang = 'en') {
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="refresh" content="0; url=${target}">
  <link rel="canonical" href="${target}">
  <title>${title}</title>
</head>
<body>
  <p><a href="${target}">${lang === 'de' ? 'Weiter zu' : 'Continue to'} ${target}</a></p>
</body>
</html>
`;
}

async function main() {
  const t0 = Date.now();
  console.log('▸ Loading canon from', path.relative(process.cwd(), dataDir));
  const canon = await loadCanon(dataDir);
  console.log(`  ${canon.entities.size} entities · v${canon.version.version} (${canon.version.status})`);

  console.log('▸ Loading chapters from', path.relative(process.cwd(), workDir));
  const microarc = await loadChapters(workDir);
  console.log(`  ${microarc.chapters.length} chapters · ${microarc.arcTitle}`);

  // Clean regenerated output dirs
  await rm(path.join(siteDir, 'wiki'),    { recursive: true, force: true });
  await rm(path.join(siteDir, 'de', 'wiki'), { recursive: true, force: true });

  // Static pages
  const pages = [
    ['',             landing(canon, { lang: 'en' })],
    ['about',        about(canon, { lang: 'en' })],
    ['reader',       reader(canon, microarc, { lang: 'en' })],
    ['companion',    companion(canon, { lang: 'en' })],
    ['map',          redirectPage('/companion/', 'Aeonthera Map', 'en')],
    ['wiki',         wikiIndex(canon, { lang: 'en' })],
    ['timeline',     timeline(canon, microarc, { lang: 'en' })],
    ['de',           landing(canon, { lang: 'de' })],
    ['de/about',     about(canon, { lang: 'de' })],
    ['de/reader',    reader(canon, microarc, { lang: 'de' })],
    ['de/companion', companion(canon, { lang: 'de' })],
    ['de/map',       redirectPage(langPath('/companion/', 'de'), 'Aeonthera Karte', 'de')],
    ['de/wiki',      wikiIndex(canon, { lang: 'de' })],
    ['de/timeline',  timeline(canon, microarc, { lang: 'de' })],
  ];

  for (const [p, html] of pages) {
    const f = await writePage(p, html);
    console.log('  wrote', path.relative(root, f));
  }

  // Individual chapter pages (EN + DE)
  let chapterCount = 0;
  for (let i = 0; i < microarc.chapters.length; i++) {
    const ch   = microarc.chapters[i];
    const prev = i > 0 ? microarc.chapters[i - 1] : null;
    const next = i < microarc.chapters.length - 1 ? microarc.chapters[i + 1] : null;

    await writePage(
      path.join('reader', ch.slug),
      readerChapter(canon, microarc, ch, { lang: 'en', prev, next })
    );
    await writePage(
      path.join('de', 'reader', ch.slug),
      readerChapter(canon, microarc, ch, { lang: 'de', prev, next })
    );
    chapterCount += 2;
  }
  if (chapterCount) console.log(`  wrote ${chapterCount} chapter pages`);

  // One page per entity (wiki)
  let entityCount = 0;
  for (const node of canon.entities.values()) {
    const slug = entitySlug(node.id);
    await writePage(path.join('wiki', slug),       wikiEntity(canon, node, { lang: 'en' }));
    await writePage(path.join('de', 'wiki', slug), wikiEntity(canon, node, { lang: 'de' }));
    entityCount += 2;
  }
  console.log(`  wrote ${entityCount} entity pages`);

  // Map runtime data (slim JSON — only the fields the map needs)
  const places     = [...canon.entities.values()].filter(e => e.type === 'Settlement');
  const regions    = [...canon.entities.values()].filter(e => e.type === 'Location');
  const blocs      = [...canon.entities.values()].filter(e => e.type === 'PoliticalBloc' || e.type === 'SovereignState');
  const ais        = [...canon.entities.values()].filter(e => e.type === 'ArtificialIntelligence');
  const characters = [...canon.entities.values()].filter(e => e.type === 'Character');

  const canonExport = {
    version: canon.version,
    blocs: blocs.map(b => ({ id: b.id, name: b.name, abbreviation: b.abbreviation, description: b.description })),
    ais:   ais.map(a => ({ id: a.id, name: a.name, affiliatedWith: a.affiliatedWith, description: a.description })),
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
  '344': 'aeon:bloc.new-china', // Hong Kong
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
  '410': 'aeon:bloc.ec', // South Korea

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
  '616': 'contested', '203': 'contested', '703': 'contested', '348': 'contested',
  '642': 'contested', '100': 'contested', '233': 'contested', '428': 'contested',
  '440': 'contested', '498': 'contested', '804': 'contested', '688': 'contested',
  '191': 'contested', '705': 'contested', '070': 'contested', '807': 'contested',
  '008': 'contested', '499': 'contested', '051': 'contested', '031': 'contested',
  '268': 'contested',

  // Contested — Middle East
  '364': 'contested', '368': 'contested', '760': 'contested', '792': 'contested',
  '376': 'contested', '275': 'contested', '400': 'contested', '422': 'contested',
  '682': 'contested', '784': 'contested', '414': 'contested', '634': 'contested',
  '048': 'contested', '512': 'contested', '887': 'contested', '004': 'contested',
  '586': 'contested',

  // South America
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

  // Africa — collapsed
  '012': 'collapsed', '434': 'collapsed', '788': 'collapsed', '504': 'collapsed', '729': 'collapsed',
  '818': 'collapsed', '728': 'collapsed', '231': 'collapsed', '262': 'collapsed', '232': 'collapsed',
  '404': 'collapsed', '834': 'collapsed', '800': 'collapsed', '646': 'collapsed', '180': 'collapsed',
  '178': 'collapsed', '108': 'collapsed', '454': 'collapsed', '894': 'collapsed', '716': 'collapsed',
  '710': 'collapsed', '516': 'collapsed', '072': 'collapsed', '748': 'collapsed', '266': 'collapsed',
  '226': 'collapsed', '120': 'collapsed', '140': 'collapsed', '148': 'collapsed', '736': 'collapsed',
  '562': 'collapsed', '854': 'collapsed', '384': 'collapsed', '430': 'collapsed', '694': 'collapsed',
  '288': 'collapsed', '270': 'collapsed', '624': 'collapsed', '466': 'collapsed',
  '478': 'collapsed', '212': 'collapsed', '768': 'collapsed', '204': 'collapsed', '566': 'collapsed',

  // Central America
  '320': 'aeon:bloc.usa', '340': 'aeon:bloc.usa', '188': 'aeon:bloc.usa', '222': 'aeon:bloc.usa',
  '558': 'aeon:bloc.usa', '591': 'aeon:bloc.usa', '084': 'aeon:bloc.usa',
};

main().catch(err => { console.error(err); process.exit(1); });
