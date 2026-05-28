import { h } from '../lib/render.mjs';
import { layout } from './layout.mjs';
import { entityUrl } from '../lib/canon.mjs';
import { langPath } from '../lib/i18n.mjs';

// ─── COPY ────────────────────────────────────────────────────────────────────
const COPY = {
  en: {
    eyebrow: 'Reader',
    title: 'The Story',
    lead: 'Six chapters. One man. A facility he cannot map and a system he cannot ignore.',
    arcLabel: 'MicroArc',
    chapters: 'Chapters',
    povLabel: 'Point of view',
    readNow: 'Read →',
    chapterOf: (n, total) => `Chapter ${n} of ${total}`,
    backToReader: '← All chapters',
    prev: '← Previous',
    next: 'Next →',
    description: 'Read Aeonthera, chapter by chapter. MicroArc 1: Awakening — David wakes in a sealed cell and the system speaks.',
    noChapters: 'No chapters loaded.',
    wordCount: (approx) => `~${approx} words`,
    profile: 'Character profile →',
    chosen: 'SELECTED',
    worldPov: 'WORLD POV',
  },
  de: {
    eyebrow: 'Lesen',
    title: 'Die Geschichte',
    lead: 'Sechs Kapitel. Ein Mann. Eine Anlage ohne Karte und ein System ohne Erklärung.',
    arcLabel: 'MicroArc',
    chapters: 'Kapitel',
    povLabel: 'Perspektive',
    readNow: 'Lesen →',
    chapterOf: (n, total) => `Kapitel ${n} von ${total}`,
    backToReader: '← Alle Kapitel',
    prev: '← Zurück',
    next: 'Weiter →',
    description: 'Aeonthera Kapitel für Kapitel lesen. MicroArc 1: Awakening — David erwacht in einer versiegelten Zelle.',
    noChapters: 'Keine Kapitel geladen.',
    wordCount: (approx) => `~${approx} Wörter`,
    profile: 'Charakter-Profil →',
    chosen: 'AUSERWÄHLT',
    worldPov: 'WELT-POV',
  },
};

// ─── CHAPTER INDEX ───────────────────────────────────────────────────────────
export function reader(canon, microarc, { lang = 'en' } = {}) {
  const t = COPY[lang] || COPY.en;

  const chars = [...canon.entities.values()]
    .filter(e => e.type === 'Character')
    .sort((a, b) => (a.name || '').localeCompare(b.name || ''));

  const chapterItems = microarc?.chapters?.length
    ? microarc.chapters.map((ch, i) => h`
        <a class="chapter-item" href="${langPath(`/reader/${ch.slug}/`, lang)}">
          <span class="chapter-num">0${ch.num}</span>
          <span class="chapter-title-col">
            <span class="chapter-title">${ch.title || `Chapter ${ch.num}`}</span>
            <span class="chapter-arc-label">${microarc.arcTitle} · ${t.arcLabel} 1</span>
          </span>
          <span class="chapter-read-link">${t.readNow}</span>
        </a>`)
    : [h`<p class="muted">${t.noChapters}</p>`];

  const body = h`
    <header class="hero">
      <div class="hero-inner">
        <div class="eyebrow">${t.eyebrow}</div>
        <h1>${t.title}</h1>
        <p class="lead">${t.lead}</p>
      </div>
    </header>

    ${microarc?.chapters?.length ? h`
    <section>
      <div class="wrap">
        <div class="eyebrow">${t.arcLabel} 1 — ${microarc.arcTitle}</div>
        <div class="chapter-list">
          ${h.join(chapterItems)}
        </div>
      </div>
    </section>` : ''}

    <section>
      <div class="wrap">
        <div class="eyebrow">${t.povLabel}</div>
        <div class="grid grid-3 mt-2">
          ${h.join(chars.map(c => h`
            <article class="card">
              <div class="card-eyebrow">${
                c.affiliatedWith === 'aeon:bloc.new-china' ? 'MANDATE' :
                c.affiliatedWith === 'aeon:bloc.ec' ? 'DOMINION' :
                c.chosenBy ? t.chosen : t.worldPov
              }</div>
              <h3>${c.name}</h3>
              <p>${c.description}</p>
              <a class="card-link" href="${entityUrl(c.id, lang)}">${t.profile}</a>
            </article>`))}
        </div>
      </div>
    </section>
  `;

  return layout({
    title: t.eyebrow,
    description: t.description,
    active: 'reader',
    canon,
    body,
    lang,
    currentPath: '/reader/',
  });
}

// ─── INDIVIDUAL CHAPTER PAGE ─────────────────────────────────────────────────
export function readerChapter(canon, microarc, chapter, { lang = 'en', prev = null, next = null } = {}) {
  const t = COPY[lang] || COPY.en;
  const readerRoot = langPath('/reader/', lang);

  const navTop = h`
    <nav class="chapter-nav chapter-nav-top">
      <a href="${readerRoot}" class="chapter-nav-back">${t.backToReader}</a>
      <span class="chapter-nav-pos">${t.chapterOf(chapter.num, microarc.chapters.length)}</span>
      <div class="chapter-nav-arrows">
        ${prev
          ? h`<a href="${langPath(`/reader/${prev.slug}/`, lang)}" class="chapter-nav-prev">${t.prev}</a>`
          : h`<span class="chapter-nav-disabled">${t.prev}</span>`}
        ${next
          ? h`<a href="${langPath(`/reader/${next.slug}/`, lang)}" class="chapter-nav-next">${t.next}</a>`
          : h`<span class="chapter-nav-disabled">${t.next}</span>`}
      </div>
    </nav>`;

  const navBottom = h`
    <nav class="chapter-nav chapter-nav-bottom">
      <a href="${readerRoot}" class="chapter-nav-back">${t.backToReader}</a>
      <div class="chapter-nav-arrows">
        ${prev
          ? h`<a href="${langPath(`/reader/${prev.slug}/`, lang)}" class="chapter-nav-prev">${t.prev}</a>`
          : h`<span class="chapter-nav-disabled">${t.prev}</span>`}
        ${next
          ? h`<a href="${langPath(`/reader/${next.slug}/`, lang)}" class="chapter-nav-next">${t.next}</a>`
          : h`<span class="chapter-nav-disabled">${t.next}</span>`}
      </div>
    </nav>`;

  const body = h`
    <header class="hero hero-chapter">
      <div class="hero-inner">
        <div class="eyebrow">
          <a href="${readerRoot}" style="color:inherit">${t.eyebrow}</a>
          · ${microarc.arcTitle}
        </div>
        <h1 class="chapter-h1">${chapter.title || `Chapter ${chapter.num}`}</h1>
      </div>
    </header>

    <section class="chapter-section">
      <div class="wrap-reader">
        ${h.raw(navTop.toString())}
        <div class="prose chapter-prose">
          ${h.raw(chapter.html)}
        </div>
        ${h.raw(navBottom.toString())}
      </div>
    </section>
  `;

  return layout({
    title: chapter.title || `Chapter ${chapter.num}`,
    description: `${chapter.title} — ${microarc.arcTitle}, Aeonthera.`,
    active: 'reader',
    canon,
    body,
    lang,
    currentPath: `/reader/${chapter.slug}/`,
  });
}
