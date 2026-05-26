import { h } from '../lib/render.mjs';
import { layout } from './layout.mjs';
import { entityUrl } from '../lib/canon.mjs';

// Reader is stub-state: no chapter has been released yet (only drafts exist in
// work/). We surface the planned arcs / characters from the canon so the page
// is meaningful before the first publish.

export function reader(canon) {
  const chars = [...canon.entities.values()]
    .filter(e => e.type === 'Character')
    .sort((a, b) => (a.name || '').localeCompare(b.name || ''));

  const body = h`
    <header class="hero">
      <div class="hero-inner">
        <div class="eyebrow">Reader</div>
        <h1>The Story</h1>
        <p class="lead">Chapters and prologues appear here as they are released. The world is bootstrapped — the first chapters are in review.</p>
      </div>
    </header>

    <section>
      <div class="wrap-narrow">
        <div class="empty">
          <div class="icon">∅</div>
          <h3 style="color:var(--text-bright); letter-spacing:0; text-transform:none; font-size:1.1rem; margin-bottom:.5rem;">No published chapters yet</h3>
          <p style="max-width:none">First releases land in the <em>Awakening</em> microarc (David) and the <em>Three Worlds</em> prologue (Mei Ling, Sergei).</p>
        </div>
      </div>
    </section>

    <section>
      <div class="wrap">
        <div class="eyebrow">Point of view</div>
        <h2>Characters you will follow</h2>
        <div class="grid grid-3 mt-2">
          ${h.join(chars.map(c => h`
            <article class="card">
              <div class="card-eyebrow">${c.affiliatedWith === 'aeon:bloc.new-china' ? 'MANDATE' : c.affiliatedWith === 'aeon:bloc.ec' ? 'DOMINION' : c.chosenBy ? 'CHOSEN' : 'WORLD POV'}</div>
              <h3>${c.name}</h3>
              <p>${c.description}</p>
              <a class="card-link" href="${entityUrl(c.id)}">Profile →</a>
            </article>`))}
        </div>
      </div>
    </section>
  `;

  return layout({
    title: 'Reader',
    description: 'Read Aeonthera as it is released, chapter by chapter.',
    active: 'reader',
    canon,
    body,
  });
}
