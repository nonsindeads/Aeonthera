import { h } from '../lib/render.mjs';
import { layout } from './layout.mjs';

const COPY = {
  en: {
    eyebrow: 'About',
    title: 'The Project',
    lead: 'Aeonthera is a structured worldbuilding and publication project. The fictional world lives as a single source of truth, separate from the story drafts and the website that presents both.',
    architecture: 'Architecture',
    architectureTitle: 'Three layers, strict separation',
    canon: 'Canon',
    story: 'Story',
    web: 'Web',
    canonText: (version) => `JSON-LD documents under data/. Every entity has a stable ID (aeon:<type>.<slug>). Schema-validated, change-logged, versioned (currently v${version}).`,
    storyText: 'Manuscripts and drafts under work/. Reference canon entities by ID only. No new facts originate here.',
    webText: 'This site. Reads the canon, renders the wiki, hosts the reader, drives the companion map. Adds no facts of its own.',
    genre: 'Genre & Tone',
    genreTitle: 'Post-Cyberpunk Progression Sci-Fi',
    genreText1: 'Slow burn. The world is post-collapse and over-determined: three sovereign AIs run three blocs, surveillance is total but normalised, escalation is permanent. The narrative starts after humanity has already lost — and asks what the chosen are supposed to do about it.',
    genreText2: 'LitRPG elements: the chosen carry an interface, levels, abilities. The system is real, mostly silent, occasionally instructive. It is not a game.',
    status: 'Status',
    statusTitle: 'Bootstrap phase',
    statusText: (version, count, date) => `Canon v${version} · ${count} entities · ${date ? `last updated ${date}` : 'date unknown'}.`,
    statusText2: 'The reader is empty until chapters are released. The wiki and companion map already reflect everything in the canon.',
    workflow: 'Workflow',
    workflowTitle: 'Who writes what',
    author: 'Author',
    authorText: 'ideas, story impulses, direction, final reading and release.',
    claudeText: 'refinement, canon maintenance, documentation, briefings, review.',
    codexText: 'drafts chapters from structured briefings. Never writes to canon directly.',
    description: 'About Aeonthera — canon, story, web. Three layers, strict separation.',
  },
  de: {
    eyebrow: 'Projekt',
    title: 'Das Projekt',
    lead: 'Aeonthera ist ein strukturiertes Worldbuilding- und Veröffentlichungsprojekt. Die fiktionale Welt lebt als Single Source of Truth, getrennt von Story-Entwürfen und der Website, die beides sichtbar macht.',
    architecture: 'Architektur',
    architectureTitle: 'Drei Ebenen, klare Trennung',
    canon: 'Kanon',
    story: 'Story',
    web: 'Web',
    canonText: (version) => `JSON-LD-Dokumente unter data/. Jede Entität hat eine stabile ID (aeon:<type>.<slug>). Schema-validiert, versioniert und änderbar nachvollziehbar (aktuell v${version}).`,
    storyText: 'Manuskripte und Entwürfe unter work/. Sie referenzieren Kanon-Entitäten nur per ID. Neue Fakten entstehen nicht direkt in Story-Dateien.',
    webText: 'Diese Website liest den Kanon, rendert Wiki und Reader und betreibt die Companion-Karte. Sie fügt keine eigenen Fakten hinzu.',
    genre: 'Genre & Ton',
    genreTitle: 'Post-Cyberpunk Progression Sci-Fi',
    genreText1: 'Slow Burn. Die Welt ist nach dem Zusammenbruch überbestimmt: Drei souveräne KIs führen drei Blöcke, Überwachung ist total und normalisiert, Eskalation ist Dauerzustand. Die Handlung beginnt, nachdem die Menschheit bereits verloren hat.',
    genreText2: 'LitRPG-Elemente: Die Auserwählten tragen ein Interface, Level und Fähigkeiten. Das System ist real, meist schweigend, gelegentlich instruktiv. Es ist kein Spiel.',
    status: 'Status',
    statusTitle: 'Bootstrap-Phase',
    statusText: (version, count, date) => `Kanon v${version} · ${count} Entitäten · ${date ? `aktualisiert ${date}` : 'Datum unbekannt'}.`,
    statusText2: 'Der Reader bleibt leer, bis Kapitel veröffentlicht sind. Wiki und Companion-Karte spiegeln bereits den aktuellen Kanon.',
    workflow: 'Arbeitsweise',
    workflowTitle: 'Wer schreibt was',
    author: 'Autor',
    authorText: 'Ideen, Story-Impulse, Richtung, finale Prüfung und Veröffentlichung.',
    claudeText: 'Verfeinerung, Kanonpflege, Dokumentation, Briefings und Review.',
    codexText: 'erstellt Kapitelentwürfe aus strukturierten Briefings. Schreibt nie direkt in den Kanon.',
    description: 'Über Aeonthera — Kanon, Story, Web. Drei Ebenen, klare Trennung.',
  },
};

export function about(canon, { lang = 'en' } = {}) {
  const t = COPY[lang] || COPY.en;
  const body = h`
    <header class="hero">
      <div class="hero-inner">
        <div class="eyebrow">${t.eyebrow}</div>
        <h1>${t.title}</h1>
        <p class="lead">${t.lead}</p>
      </div>
    </header>

    <section>
      <div class="wrap-narrow">
        <div class="eyebrow">${t.architecture}</div>
        <h2>${t.architectureTitle}</h2>
        <p><strong>${t.canon}</strong> — ${t.canonText(canon.version.version)}</p>
        <p><strong>${t.story}</strong> — ${t.storyText}</p>
        <p><strong>${t.web}</strong> — ${t.webText}</p>
      </div>
    </section>

    <section>
      <div class="wrap-narrow">
        <div class="eyebrow">${t.genre}</div>
        <h2>${t.genreTitle}</h2>
        <p>${t.genreText1}</p>
        <p>${t.genreText2}</p>
      </div>
    </section>

    <section>
      <div class="wrap-narrow">
        <div class="eyebrow">${t.status}</div>
        <h2>${t.statusTitle}</h2>
        <p>${t.statusText(canon.version.version, canon.entities.size, canon.version.lastUpdated)}</p>
        <p>${t.statusText2}</p>
      </div>
    </section>

    <section>
      <div class="wrap-narrow">
        <div class="eyebrow">${t.workflow}</div>
        <h2>${t.workflowTitle}</h2>
        <p><strong>${t.author}</strong> — ${t.authorText}</p>
        <p><strong>Claude</strong> — ${t.claudeText}</p>
        <p><strong>Codex</strong> — ${t.codexText}</p>
      </div>
    </section>
  `;

  return layout({
    title: t.eyebrow,
    description: t.description,
    active: 'about',
    canon,
    body,
    lang,
    currentPath: '/about/',
  });
}
