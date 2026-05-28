import { h } from '../lib/render.mjs';
import { layout } from './layout.mjs';
import { entityUrl } from '../lib/canon.mjs';
import { langPath } from '../lib/i18n.mjs';
import { buildTimelineSvg } from './timeline.mjs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const logoSvg = readFileSync(
  path.resolve(fileURLToPath(import.meta.url), '../../../site/assets/img/logo.svg'),
  'utf8'
).replace(/<\?xml[^>]*\?>/, '');

// Editorial copy lives here so the build is reproducible without inventing
// canon facts in random places. If the canon changes shape, this needs review.
const PITCH = 'Three sovereign AIs hold the world. One acts from outside the triad. A thousand humans have been chosen — none of them know why.';
const PITCH_DE = 'Drei souveräne KIs halten die Welt. Eine handelt außerhalb der Triade. Tausend Menschen wurden ausgewählt — keiner von ihnen weiß warum.';
const GENRE = 'Post-Cyberpunk Progression Sci-Fi · LitRPG elements · Slow burn';
const GENRE_DE = 'Post-Cyberpunk Progression Sci-Fi · LitRPG-Elemente · Slow Burn';
const HOOK = 'David was a technician in what used to be Germany — now the Greyzone, ungoverned and fractured. AXIOM selected him. Along with 999 others, scattered across every bloc and fault line. No message. No instructions. Just a signal — and something that changes quietly inside. Three perspectives. One question none of them dare ask aloud.';
const HOOK_DE = 'David war Techniker in dem, was einst Deutschland war — heute die Greyzone, ungesteuert und gespalten. AXIOM hat ihn ausgewählt. Zusammen mit 999 anderen, verteilt über jeden Block und jede Bruchlinie. Keine Nachricht. Keine Anweisungen. Nur ein Signal — und etwas, das sich still im Inneren verändert. Drei Perspektiven. Eine Frage, die keiner von ihnen laut auszusprechen wagt.';

const COPY = {
  en: {
    pitch: PITCH,
    hook: HOOK,
    genre: GENRE,
    cta1: 'Enter the Reader',
    cta2: 'Explore the World',
    eyebrowWorlds: 'The Three Worlds',
    worldsTitle: 'Three blocs. Three sovereign AIs. Three enforcement models.',
    readMore: 'Read more →',
    outside: 'Outside the Triad',
    op: 'Operation designation',
    began: 'How it began',
    timeline: 'Read the timeline →',
    explore: 'Explore',
    exploreTitle: 'Reader · Wiki · Companion',
    readerEyebrow: 'Reader',
    readerTitle: 'The Story',
    readerText: 'Chapters and prologues as they are released. Slow-burn, structured around David, Mei Ling and Sergei.',
    readerLink: 'Enter the reader →',
    wikiEyebrow: 'Wiki',
    wikiTitle: 'The Canon',
    wikiText: (count) => `Every entity in the world, cross-linked: blocs, AIs, regions, settlements, events, characters. Currently ${count} entries.`,
    wikiLink: 'Browse the canon →',
    mapEyebrow: 'Companion',
    mapTitle: 'The Map',
    mapText: (regions, settlements) => `Interactive world map. Bloc territory, the Greyzone, settlements, character positions per chapter. ${regions} regions · ${settlements} specific places.`,
    mapLink: 'Open the map →',
    updated: 'Updated',
  },
  de: {
    pitch: PITCH_DE,
    hook: HOOK_DE,
    genre: GENRE_DE,
    cta1: 'Zum Reader',
    cta2: 'Welt erkunden',
    eyebrowWorlds: 'Die drei Welten',
    worldsTitle: 'Drei Blöcke. Drei souveräne KIs. Drei Kontrollmodelle.',
    readMore: 'Mehr lesen →',
    outside: 'Außerhalb der Triade',
    op: 'Operationsbezeichnung',
    began: 'Wie alles begann',
    timeline: 'Zur Zeitlinie →',
    explore: 'Erkunden',
    exploreTitle: 'Lesen · Wiki · Karte',
    readerEyebrow: 'Lesen',
    readerTitle: 'Die Geschichte',
    readerText: 'Kapitel und Prologe erscheinen hier nach ihrer Veröffentlichung. Slow Burn, strukturiert um David, Mei Ling und Sergei.',
    readerLink: 'Zum Reader →',
    wikiEyebrow: 'Wiki',
    wikiTitle: 'Der Kanon',
    wikiText: (count) => `Alle Entitäten der Welt, vernetzt: Blöcke, KIs, Regionen, Siedlungen, Ereignisse und Charaktere. Aktuell ${count} Einträge.`,
    wikiLink: 'Kanon durchsuchen →',
    mapEyebrow: 'Karte',
    mapTitle: 'Die Weltkarte',
    mapText: (regions, settlements) => `Interaktive Weltkarte. Blockgebiete, Greyzone, Siedlungen und Charakterpositionen je Kapitel. ${regions} Regionen · ${settlements} konkrete Orte.`,
    mapLink: 'Karte öffnen →',
    updated: 'Aktualisiert',
  },
};

const BLOC_ORDER = ['aeon:bloc.usa', 'aeon:bloc.new-china', 'aeon:bloc.ec'];
const BLOC_CLASS = {
  'aeon:bloc.usa':       'orion',
  'aeon:bloc.new-china': 'mandate',
  'aeon:bloc.ec':        'dominion',
};

function findAiForBloc(canon, blocId) {
  for (const e of canon.entities.values()) {
    if (e.type === 'ArtificialIntelligence' && e.affiliatedWith === blocId) return e;
  }
  return null;
}

const BLOC_TEXT_EN = {
  'aeon:bloc.usa':       'Predictive stabilization at civilizational scale. ORION has made dissent structurally impossible — not through suppression, but through anticipation. The most comfortable bloc to live in, for those who fit the model.',
  'aeon:bloc.new-china': 'Total order, generationally planned. MANDATE\'s compliance is not enforced by police — it is the architecture of daily life. Citizens are designated. Futures are allocated. The system works exactly as intended.',
  'aeon:bloc.ec':        'Permanent mobilization as governance. DOMINION controls through presence: soldiers, drills, readiness at all times. It does not predict resistance — it makes the cost immediate.',
};
const BLOC_TEXT_DE = {
  'aeon:bloc.usa': 'Prädiktive Stabilisierung im zivilisatorischen Maßstab. ORION hat Widerstand strukturell unmöglich gemacht — nicht durch Unterdrückung, sondern durch Vorwegnahme. Der komfortabelste Block, für alle, die ins Modell passen.',
  'aeon:bloc.new-china': 'Absolute Ordnung, generationenübergreifend geplant. MANDATEs Compliance wird nicht von Polizei durchgesetzt — sie ist die Architektur des Alltags. Bürger werden bezeichnet. Zukunft wird zugeteilt.',
  'aeon:bloc.ec': 'Permanente Mobilisierung als Regierungsmodell. DOMINION kontrolliert durch Präsenz: Soldaten, Übungen, ständige Bereitschaft. Kein Vorhersagen von Widerstand — nur sofortige Konsequenzen.',
};

function blocCard(canon, blocId, lang = 'en') {
  const bloc = canon.entities.get(blocId);
  const ai = findAiForBloc(canon, blocId);
  const t = COPY[lang] || COPY.en;
  if (!bloc) return null;
  return h`
    <article class="card card-bloc ${BLOC_CLASS[blocId] || ''}">
      <div class="card-eyebrow">${ai ? ai.name : 'Bloc'}</div>
      <h3>${bloc.name}</h3>
      <p>${lang === 'de' ? (BLOC_TEXT_DE[blocId] || bloc.description || '') : (BLOC_TEXT_EN[blocId] || bloc.description || '')}</p>
      <a class="card-link" href="${entityUrl(blocId, lang)}">${t.readMore}</a>
    </article>`;
}

export function landing(canon, { lang = 'en' } = {}) {
  const t = COPY[lang] || COPY.en;
  const axiom = canon.entities.get('aeon:ai.axiom');
  const cascade = canon.entities.get('aeon:event.cascade');
  const counts = {
    regions:    [...canon.entities.values()].filter(e => e.type === 'Location').length,
    settlements:[...canon.entities.values()].filter(e => e.type === 'Settlement').length,
    characters: [...canon.entities.values()].filter(e => e.type === 'Character').length,
    events:     [...canon.entities.values()].filter(e => e.type === 'Event' || e.type === 'TimelineMarker').length,
  };

  const body = h`
    <header class="hero">
      <div class="hero-sigil" aria-hidden="true">${h.raw(logoSvg)}</div>
      <div class="hero-inner">
        <div class="eyebrow">Worldbuilding Canon · ${t.genre}</div>
        <h1>Aeonthera</h1>
        <p class="lead">${t.pitch}</p>
        <p class="hero-hook">${t.hook}</p>
        <div class="hero-cta">
          <a class="btn btn-primary" href="${langPath('/reader/', lang)}">${t.cta1}</a>
          <a class="btn btn-secondary" href="${langPath('/companion/', lang)}">${t.cta2}</a>
        </div>
        <div class="hero-mini-timeline">${h.raw(buildTimelineSvg(lang, { width: 740, height: 68, mini: true }))}</div>
        <div class="meta">
          <span>Canon <strong>v${canon.version.version}</strong></span>
          <span>Status <strong>${canon.version.status}</strong></span>
          ${canon.version.lastUpdated ? h`<span>${t.updated} <strong>${canon.version.lastUpdated}</strong></span>` : ''}
        </div>
      </div>
    </header>

    <section>
      <div class="wrap">
        <div class="eyebrow">${t.eyebrowWorlds}</div>
        <h2>${t.worldsTitle}</h2>
        <div class="grid grid-3 mt-2">
          ${h.join(BLOC_ORDER.map(id => blocCard(canon, id, lang)).filter(Boolean))}
        </div>
      </div>
    </section>

    ${axiom ? h`
    <section>
      <div class="wrap-narrow">
        <div class="eyebrow">${t.outside}</div>
        <h2>${axiom.name}</h2>
        <p class="lead serif">${axiom.description}</p>
        ${axiom.hasOperationName ? h`<p class="muted mono">${t.op} · <strong>${axiom.hasOperationName}</strong></p>` : ''}
      </div>
    </section>` : ''}

    ${cascade ? h`
    <section>
      <div class="wrap-narrow">
        <div class="eyebrow">${t.began}</div>
        <h2>${cascade.name}</h2>
        <p>${cascade.description}</p>
        <p class="mt-1"><a href="${langPath('/timeline/', lang)}">${t.timeline}</a></p>
      </div>
    </section>` : ''}

    <section>
      <div class="wrap">
        <div class="eyebrow">${t.explore}</div>
        <h2>${t.exploreTitle}</h2>
        <div class="grid grid-3 mt-2">
          <article class="card">
            <div class="card-eyebrow">${t.readerEyebrow}</div>
            <h3>${t.readerTitle}</h3>
            <p>${t.readerText}</p>
            <a class="card-link" href="${langPath('/reader/', lang)}">${t.readerLink}</a>
          </article>
          <article class="card">
            <div class="card-eyebrow">${t.wikiEyebrow}</div>
            <h3>${t.wikiTitle}</h3>
            <p>${t.wikiText(canon.entities.size)}</p>
            <a class="card-link" href="${langPath('/wiki/', lang)}">${t.wikiLink}</a>
          </article>
          <article class="card">
            <div class="card-eyebrow">${t.mapEyebrow}</div>
            <h3>${t.mapTitle}</h3>
            <p>${t.mapText(counts.regions, counts.settlements)}</p>
            <a class="card-link" href="${langPath('/companion/', lang)}">${t.mapLink}</a>
          </article>
        </div>
      </div>
    </section>
  `;

  return layout({
    title: 'Aeonthera',
    description: t.pitch,
    active: 'home',
    canon,
    body,
    lang,
    currentPath: '/',
  });
}
