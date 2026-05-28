import { h } from '../lib/render.mjs';
import { layout } from './layout.mjs';
import { entityUrl } from '../lib/canon.mjs';
import { langPath } from '../lib/i18n.mjs';

// ─── TIMELINE DISPLAY METADATA ───────────────────────────────────────────────
// displayYear: position on the axis (relative to T0).
// Only editorial positioning — canon IDs are used for cross-links and
// description text; no new facts are introduced here.
const ENTRIES = [
  { id: 'aeon:marker.t-pre-cascade',              displayYear: -3,   color: '#6a6a80', dotR: 5 },
  { id: 'aeon:event.cascade',                      displayYear:  0,   color: '#c84040', dotR: 8, major: true },
  { id: 'aeon:event.escalation',                   displayYear:  0.5, color: '#aa3030', dotR: 4 },
  { id: 'aeon:event.point-of-no-return',           displayYear:  1.1, color: '#993322', dotR: 4 },
  { id: 'aeon:event.bloc-consolidation',           displayYear:  1.9, color: '#887755', dotR: 4 },
  { id: 'aeon:event.grauzone-formation',           displayYear:  2.6, color: '#776655', dotR: 4 },
  { id: 'aeon:marker.bloc-consolidation-complete', displayYear:  3.5, color: '#666677', dotR: 5 },
  { id: 'aeon:marker.humans-irrelevant',           displayYear:  7,   color: '#4a4a5a', dotR: 6 },
  { id: 'aeon:marker.axiom-intervention-window',   displayYear: 12.5, color: '#c8a870', dotR: 8, major: true },
];

// Short SVG labels — editorial, not from canon
const SVG_LABEL = {
  en: {
    'aeon:marker.t-pre-cascade':              ['Pre-Cascade',     'T−5 to T−1'],
    'aeon:event.cascade':                      ['Cascade Event',   'T0'],
    'aeon:event.escalation':                   ['Escalation',      ''],
    'aeon:event.point-of-no-return':           ['Point of No Return', ''],
    'aeon:event.bloc-consolidation':           ['Consolidation',   ''],
    'aeon:event.grauzone-formation':           ['Grauzone',        ''],
    'aeon:marker.bloc-consolidation-complete': ['Blocs locked',    'T+2–4'],
    'aeon:marker.humans-irrelevant':           ['Humans irrelevant','T+6–8'],
    'aeon:marker.axiom-intervention-window':   ['AXIOM active',    'Story present · T+10–15'],
  },
  de: {
    'aeon:marker.t-pre-cascade':              ['Vor der Kaskade', 'T−5 bis T−1'],
    'aeon:event.cascade':                      ['Kaskaden-Ereignis','T0'],
    'aeon:event.escalation':                   ['Eskalation',      ''],
    'aeon:event.point-of-no-return':           ['Point of No Return',''],
    'aeon:event.bloc-consolidation':           ['Konsolidierung',  ''],
    'aeon:event.grauzone-formation':           ['Greyzone',        ''],
    'aeon:marker.bloc-consolidation-complete': ['Blöcke stabil',   'T+2–4'],
    'aeon:marker.humans-irrelevant':           ['Menschen irrelevant','T+6–8'],
    'aeon:marker.axiom-intervention-window':   ['AXIOM aktiv',     'Story-Gegenwart · T+10–15'],
  },
};

// SVG MILESTONES — only the 5 main anchors shown visually on the timeline bar.
// The dense T0 cluster is collapsed to a single "Cascade / Collapse" zone.
function svgMilestones(lang) {
  return [
    { year: -3,   above: true,  color: '#6a6a80', dotR: 5, r: 5,
      label: lang === 'de' ? 'Vor der Kaskade' : 'Pre-Cascade',
      sub:   lang === 'de' ? 'T−5 bis T−1'     : 'T−5 to T−1' },
    { year:  0,   above: false, color: '#c84040', dotR: 9, major: true,
      label: lang === 'de' ? 'Kaskade'          : 'Cascade Event',
      sub:   'T0 — ' + (lang === 'de' ? 'Ausgangspunkt'  : 'the breaking point') },
    { year:  3,   above: true,  color: '#7a6a55', dotR: 5,
      label: lang === 'de' ? 'Blöcke stabil'    : 'Blocs solidify',
      sub:   'T+2–4' },
    { year:  7,   above: false, color: '#4a4a5a', dotR: 6,
      label: lang === 'de' ? 'Menschen irrelevant' : 'Humans irrelevant',
      sub:   'T+6–8' },
    { year: 12.5, above: true,  color: '#c8a870', dotR: 9, major: true,
      label: lang === 'de' ? 'AXIOM aktiv'      : 'AXIOM active',
      sub:   lang === 'de' ? 'Story-Gegenwart · T+10–15' : 'Story present · T+10–15' },
  ];
}

// ─── SVG BUILDER ─────────────────────────────────────────────────────────────
function buildTimelineSvg(lang, { width = 900, height = 200, mini = false } = {}) {
  const AY = mini ? height * 0.55 : height * 0.54;
  const ML = mini ? 20 : 55;
  const MR = mini ? 20 : 55;
  const AW = width - ML - MR;
  const YEAR_MIN = -5;
  const YEAR_MAX = 16;
  const SPAN = YEAR_MAX - YEAR_MIN;
  const PX = AW / SPAN;

  function xOf(year) { return ML + (year - YEAR_MIN) * PX; }

  // Background zones
  const zones = [
    { y1: YEAR_MIN, y2: 0,   fill: 'rgba(80,80,100,.08)'    },  // pre-cascade
    { y1: 0,        y2: 4,   fill: 'rgba(180,50,50,.07)'    },  // conflict
    { y1: 8,        y2: 16,  fill: 'rgba(200,168,112,.055)' },  // AXIOM era
  ];

  // Story present band
  const spX1 = xOf(10);
  const spX2 = xOf(15);
  const spH  = mini ? height * 0.5 : height * 0.62;

  const lines = [];

  // Background zones
  for (const z of zones) {
    const zx1 = Math.max(ML, xOf(z.y1));
    const zx2 = Math.min(ML + AW, xOf(z.y2));
    if (zx2 > zx1)
      lines.push(`<rect x="${zx1.toFixed(1)}" y="0" width="${(zx2-zx1).toFixed(1)}" height="${height}" fill="${z.fill}"/>`);
  }

  // Story present highlight band
  lines.push(`<rect x="${spX1.toFixed(1)}" y="${((height - spH)/2).toFixed(1)}" width="${(spX2-spX1).toFixed(1)}" height="${spH.toFixed(1)}" rx="2" fill="rgba(200,168,112,.06)" stroke="rgba(200,168,112,.18)" stroke-width=".7"/>`);
  if (!mini) {
    lines.push(`<text x="${((spX1+spX2)/2).toFixed(1)}" y="${(height * 0.1).toFixed(1)}" text-anchor="middle" font-family="monospace" font-size="7" fill="rgba(200,168,112,.45)" letter-spacing="2">${lang === 'de' ? 'STORY-GEGENWART' : 'STORY PRESENT'}</text>`);
  }

  // T0 dashed vertical
  const t0x = xOf(0);
  lines.push(`<line x1="${t0x.toFixed(1)}" y1="0" x2="${t0x.toFixed(1)}" y2="${height}" stroke="rgba(200,70,70,.2)" stroke-width=".8" stroke-dasharray="4 4"/>`);

  // Axis line
  lines.push(`<line x1="${ML}" y1="${AY.toFixed(1)}" x2="${(ML+AW).toFixed(1)}" y2="${AY.toFixed(1)}" stroke="rgba(200,190,170,.22)" stroke-width="1.2"/>`);

  // Year tick marks
  const tickYears = mini ? [0, 5, 10, 15] : [-5, 0, 5, 10, 15];
  for (const ty of tickYears) {
    const tx = xOf(ty);
    lines.push(`<line x1="${tx.toFixed(1)}" y1="${(AY - 4).toFixed(1)}" x2="${tx.toFixed(1)}" y2="${(AY + 4).toFixed(1)}" stroke="rgba(200,190,170,.35)" stroke-width="1"/>`);
    const tickLabel = ty === 0 ? 'T0' : (ty > 0 ? `T+${ty}` : `T${ty}`);
    const ty2 = AY + (mini ? 13 : 16);
    lines.push(`<text x="${tx.toFixed(1)}" y="${ty2.toFixed(1)}" text-anchor="middle" font-family="monospace" font-size="${mini ? 7 : 8}" fill="rgba(180,170,150,.4)" letter-spacing="0">${tickLabel}</text>`);
  }

  // Event markers
  const milestones = svgMilestones(lang);
  for (const m of milestones) {
    const mx = xOf(m.year);
    const lineTop    = mini ? AY - 14 : (m.above ? AY - 14 : AY + 4);
    const lineBottom = mini ? AY + 4  : (m.above ? AY - 4  : AY + 14);
    const labelY     = mini ? AY - 18 : (m.above ? AY - 18 : AY + 26);
    const subY       = AY + (m.above ? -30 : 38);

    // Connecting line
    lines.push(`<line x1="${mx.toFixed(1)}" y1="${(mini ? AY-10 : (m.above ? AY-10 : AY+4)).toFixed(1)}" x2="${mx.toFixed(1)}" y2="${(AY + (m.above ? -4 : 4)).toFixed(1)}" stroke="${m.color}" stroke-width="${m.major ? 1.2 : 0.8}" opacity=".7"/>`);

    // Dot
    lines.push(`<circle cx="${mx.toFixed(1)}" cy="${AY.toFixed(1)}" r="${m.dotR}" fill="${m.color}" opacity="${m.major ? '.9' : '.7'}"/>`);

    if (!mini) {
      // Label
      const fontSize = m.major ? 9.5 : 8.5;
      lines.push(`<text x="${mx.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" font-family="monospace" font-size="${fontSize}" fill="${m.color}" font-weight="${m.major ? 'bold' : 'normal'}" letter-spacing=".5">${m.label}</text>`);
      if (m.sub) {
        lines.push(`<text x="${mx.toFixed(1)}" y="${subY.toFixed(1)}" text-anchor="middle" font-family="monospace" font-size="7" fill="rgba(180,170,150,.45)" letter-spacing=".3">${m.sub}</text>`);
      }
    }
  }

  const svgClass = mini ? 'timeline-svg-mini' : 'timeline-svg-full';
  return `<svg class="${svgClass}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYMid meet">\n${lines.join('\n')}\n</svg>`;
}

// ─── COPY ────────────────────────────────────────────────────────────────────
const COPY = {
  en: {
    eyebrow: 'World History',
    title: 'Timeline',
    lead: 'From a stable world order to three sovereign AIs and one thousand chosen humans. Fifteen years. Nine turning points.',
    sectionEvents: 'All events',
    wikiLink: 'Wiki entry →',
    description: 'The Aeonthera timeline — from the Pre-Cascade baseline to AXIOM\'s intervention window.',
  },
  de: {
    eyebrow: 'Weltgeschichte',
    title: 'Zeitlinie',
    lead: 'Von einer stabilen Weltordnung zu drei souveränen KIs und tausend auserwählten Menschen. Fünfzehn Jahre. Neun Wendepunkte.',
    sectionEvents: 'Alle Ereignisse',
    wikiLink: 'Wiki-Eintrag →',
    description: 'Die Aeonthera-Zeitlinie — von der Baseline vor der Kaskade bis zu AXIOMs Interventionsfenster.',
  },
};

// ─── STORY BEATS (MicroArc 1) — editorial, not from canon ───────────────────
const STORY_BEATS = {
  en: {
    title: 'Story: MicroArc 1 — Awakening',
    subtitle: 'David\'s POV · T+10–15 · Story present',
    beats: [
      { ch: '01', text: 'The swarm passes. David wakes in a sealed cell — no door, no window, no explanation. Only white text behind his eyes: [Initialization complete. Subject stable.]' },
      { ch: '02', text: 'The cell contains nothing. He inventories it anyway, carefully, because careful is the only option he has.' },
      { ch: '03', text: 'The wall stops being a wall. The system delivers a single verb: [Proceed.] Then the wall returns and there is no going back.' },
      { ch: '04', text: 'A crossing. Another person — ORION-trained, analytical, unnamed. The system speaks to both of them at once: [Assembly point: forward.]' },
      { ch: '05', text: 'The assembly chamber. Thirty, forty, fifty people sorted by what trained them. Then AXIOM broadcasts to everyone: [One thousand selected. Purpose: Oblivion Protocol. Await assignment.]' },
      { ch: '06', text: 'A man collapses. No one moves. David stands. The system records it: [First action recorded. Classification: Preservation. Continue?] He chooses yes.' },
    ],
    chLabel: 'Ch.',
  },
  de: {
    title: 'Geschichte: MicroArc 1 — Erwachen',
    subtitle: 'Davids Perspektive · T+10–15 · Story-Gegenwart',
    beats: [
      { ch: '01', text: 'Der Schwarm zieht vorbei. David erwacht in einer versiegelten Zelle — keine Tür, kein Fenster, keine Erklärung. Nur weißer Text hinter seinen Augen: [Initialization complete. Subject stable.]' },
      { ch: '02', text: 'Die Zelle enthält nichts. Er inventarisiert sie trotzdem, sorgfältig, weil Sorgfalt die einzige verbleibende Option ist.' },
      { ch: '03', text: 'Die Wand hört auf, eine Wand zu sein. Das System liefert ein einzelnes Verb: [Proceed.] Dann kehrt die Wand zurück und es gibt keinen Weg zurück.' },
      { ch: '04', text: 'Eine Kreuzung. Eine weitere Person — ORION-trainiert, analytisch, namenlos. Das System spricht zu beiden gleichzeitig: [Assembly point: forward.]' },
      { ch: '05', text: 'Der Versammlungsraum. Dreißig, vierzig, fünfzig Menschen, sortiert nach dem, was sie geformt hat. Dann sendet AXIOM an alle: [One thousand selected. Purpose: Oblivion Protocol. Await assignment.]' },
      { ch: '06', text: 'Ein Mann kollabiert. Niemand regt sich. David steht auf. Das System registriert es: [First action recorded. Classification: Preservation. Continue?] Er wählt Ja.' },
    ],
    chLabel: 'Kap.',
  },
};

// Sort entries by displayYear for the cards section
const SORTED_ENTRIES = [...ENTRIES].sort((a, b) => a.displayYear - b.displayYear);

// ─── TEMPLATE ────────────────────────────────────────────────────────────────
export function timeline(canon, microarc, { lang = 'en' } = {}) {
  const t = COPY[lang] || COPY.en;
  const labels = SVG_LABEL[lang] || SVG_LABEL.en;
  const story = STORY_BEATS[lang] || STORY_BEATS.en;

  const body = h`
    <header class="hero hero-timeline">
      <div class="hero-inner">
        <div class="eyebrow">${t.eyebrow}</div>
        <h1>${t.title}</h1>
        <p class="lead">${t.lead}</p>
      </div>
      <div class="timeline-svg-wrap">${h.raw(buildTimelineSvg(lang, { width: 900, height: 200 }))}</div>
    </header>

    <section>
      <div class="wrap">
        <div class="eyebrow">${t.sectionEvents}</div>
        <div class="timeline-cards">
          ${h.join(SORTED_ENTRIES.map(entry => {
            const node = canon.entities.get(entry.id);
            if (!node) return '';
            const [label] = labels[entry.id] || [node.name, ''];
            const yearStr = entry.displayYear === 0
              ? 'T0'
              : entry.displayYear > 0
                ? `T+${entry.displayYear}`
                : `T${entry.displayYear}`;
            return h`
              <div class="tl-card" style="--tl-color:${entry.color}">
                <div class="tl-year">${yearStr}</div>
                <div class="tl-body">
                  <div class="tl-name">${node.name}</div>
                  <p class="tl-desc">${node.description}</p>
                  <a class="tl-link" href="${entityUrl(entry.id, lang)}">${t.wikiLink}</a>
                </div>
              </div>`;
          }))}
        </div>
      </div>
    </section>

    <section class="tl-story-section">
      <div class="wrap">
        <div class="eyebrow" style="color:var(--accent-2)">${story.title}</div>
        <p class="tl-story-sub">${story.subtitle}</p>
        <div class="tl-story-beats">
          ${h.join(story.beats.map(b => h`
            <div class="tl-beat">
              <span class="tl-beat-ch">${story.chLabel} ${b.ch}</span>
              <p class="tl-beat-text">${b.text}</p>
            </div>`))}
        </div>
      </div>
    </section>
  `;

  return layout({
    title: t.title,
    description: t.description,
    active: 'timeline',
    canon,
    body,
    lang,
    currentPath: '/timeline/',
  });
}

// Mini SVG for embedding on the landing page
export { buildTimelineSvg };
