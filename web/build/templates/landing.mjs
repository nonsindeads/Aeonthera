import { h } from '../lib/render.mjs';
import { layout } from './layout.mjs';
import { entityUrl } from '../lib/canon.mjs';

// Editorial copy lives here so the build is reproducible without inventing
// canon facts in random places. If the canon changes shape, this needs review.
const PITCH = 'Three sovereign AIs hold the world. One acts from outside the triad. A thousand humans have been chosen — none of them know why.';
const GENRE = 'Post-Cyberpunk Progression Sci-Fi · LitRPG elements · Slow burn';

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

function blocCard(canon, blocId) {
  const bloc = canon.entities.get(blocId);
  const ai = findAiForBloc(canon, blocId);
  if (!bloc) return null;
  return h`
    <article class="card card-bloc ${BLOC_CLASS[blocId] || ''}">
      <div class="card-eyebrow">${ai ? ai.name : 'Bloc'}</div>
      <h3>${bloc.name}</h3>
      <p>${bloc.description || ''}</p>
      <a class="card-link" href="${entityUrl(blocId)}">Read more →</a>
    </article>`;
}

export function landing(canon) {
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
      <div class="hero-inner">
        <div class="eyebrow">Worldbuilding Canon · ${GENRE}</div>
        <h1>Aeonthera</h1>
        <p class="lead">${PITCH}</p>
        <div class="meta">
          <span>Canon <strong>v${canon.version.version}</strong></span>
          <span>Status <strong>${canon.version.status}</strong></span>
          ${canon.version.lastUpdated ? h`<span>Updated <strong>${canon.version.lastUpdated}</strong></span>` : ''}
        </div>
      </div>
    </header>

    <section>
      <div class="wrap">
        <div class="eyebrow">The Three Worlds</div>
        <h2>Three blocs. Three sovereign AIs. Three enforcement models.</h2>
        <div class="grid grid-3 mt-2">
          ${h.join(BLOC_ORDER.map(id => blocCard(canon, id)).filter(Boolean))}
        </div>
      </div>
    </section>

    ${axiom ? h`
    <section>
      <div class="wrap-narrow">
        <div class="eyebrow">Outside the Triad</div>
        <h2>${axiom.name}</h2>
        <p class="lead serif">${axiom.description}</p>
        ${axiom.hasOperationName ? h`<p class="muted mono">Operation designation · <strong>${axiom.hasOperationName}</strong></p>` : ''}
      </div>
    </section>` : ''}

    ${cascade ? h`
    <section>
      <div class="wrap-narrow">
        <div class="eyebrow">How it began</div>
        <h2>${cascade.name}</h2>
        <p>${cascade.description}</p>
        <p class="mt-1"><a href="${entityUrl(cascade.id)}">Read the timeline →</a></p>
      </div>
    </section>` : ''}

    <section>
      <div class="wrap">
        <div class="eyebrow">Explore</div>
        <h2>Reader · Wiki · Companion</h2>
        <div class="grid grid-3 mt-2">
          <article class="card">
            <div class="card-eyebrow">Reader</div>
            <h3>The Story</h3>
            <p>Chapters and prologues as they are released. Slow-burn, structured around David, Mei Ling and Sergei.</p>
            <a class="card-link" href="/reader/">Enter the reader →</a>
          </article>
          <article class="card">
            <div class="card-eyebrow">Wiki</div>
            <h3>The Canon</h3>
            <p>Every entity in the world, cross-linked: blocs, AIs, regions, settlements, events, characters. Currently ${canon.entities.size} entries.</p>
            <a class="card-link" href="/wiki/">Browse the canon →</a>
          </article>
          <article class="card">
            <div class="card-eyebrow">Companion</div>
            <h3>The Map</h3>
            <p>Interactive world map. Bloc territory, the Grauzone, settlements, character positions per chapter. ${counts.regions} regions · ${counts.settlements} specific places.</p>
            <a class="card-link" href="/companion/">Open the map →</a>
          </article>
        </div>
      </div>
    </section>
  `;

  return layout({
    title: 'Aeonthera',
    description: PITCH,
    active: 'home',
    canon,
    body,
  });
}
