import { h } from '../lib/render.mjs';
import { layout } from './layout.mjs';

export function about(canon) {
  const body = h`
    <header class="hero">
      <div class="hero-inner">
        <div class="eyebrow">About</div>
        <h1>The Project</h1>
        <p class="lead">Aeonthera is a structured worldbuilding and publication project. The fictional world lives as a single source of truth, separate from the story drafts and the website that presents both.</p>
      </div>
    </header>

    <section>
      <div class="wrap-narrow">
        <div class="eyebrow">Architecture</div>
        <h2>Three layers, strict separation</h2>
        <p><strong>Canon</strong> — JSON-LD documents under <code>data/</code>. Every entity has a stable ID (<code>aeon:&lt;type&gt;.&lt;slug&gt;</code>). Schema-validated, change-logged, versioned (currently v${canon.version.version}).</p>
        <p><strong>Story</strong> — Manuscripts and drafts under <code>work/</code>. Reference canon entities by ID only. No new facts originate here.</p>
        <p><strong>Web</strong> — This site. Reads the canon, renders the wiki, hosts the reader, drives the companion map. Adds no facts of its own.</p>
      </div>
    </section>

    <section>
      <div class="wrap-narrow">
        <div class="eyebrow">Genre &amp; Tone</div>
        <h2>Post-Cyberpunk Progression Sci-Fi</h2>
        <p>Slow burn. The world is post-collapse and over-determined: three sovereign AIs run three blocs, surveillance is total but normalised, escalation is permanent. The narrative starts after humanity has already lost — and asks what the chosen are supposed to do about it.</p>
        <p>LitRPG elements: the chosen carry an interface, levels, abilities. The system is real, mostly silent, occasionally instructive. It is not a game.</p>
      </div>
    </section>

    <section>
      <div class="wrap-narrow">
        <div class="eyebrow">Status</div>
        <h2>Bootstrap phase</h2>
        <p>Canon <strong>v${canon.version.version}</strong> · ${canon.entities.size} entities · ${canon.version.lastUpdated ? `last updated ${canon.version.lastUpdated}` : 'date unknown'}.</p>
        <p>The reader is empty until chapters are released. The wiki and companion map already reflect everything in the canon.</p>
      </div>
    </section>

    <section>
      <div class="wrap-narrow">
        <div class="eyebrow">Workflow</div>
        <h2>Who writes what</h2>
        <p><strong>Author</strong> — ideas, story impulses, direction, final reading and release.</p>
        <p><strong>Claude</strong> — refinement, canon maintenance, documentation, briefings, review.</p>
        <p><strong>Codex</strong> — drafts chapters from structured briefings. Never writes to canon directly.</p>
      </div>
    </section>
  `;

  return layout({
    title: 'About',
    description: 'About Aeonthera — canon, story, web. Three layers, strict separation.',
    active: 'about',
    canon,
    body,
  });
}
