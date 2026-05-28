// Loads chapter markdown files from work/ and converts them to reader-ready HTML.
// The manifest defines which files to include and in what order.

import { readFile } from 'node:fs/promises';
import path from 'node:path';

const MICROARC_01 = [
  { num: 1, slug: 'ch-01', file: 'chapter-01.expanded.draft.md' },
  { num: 2, slug: 'ch-02', file: 'chapter-02.expanded.draft.md' },
  { num: 3, slug: 'ch-03', file: 'chapter-03.draft.md' },
  { num: 4, slug: 'ch-04', file: 'chapter-04.draft.md' },
  { num: 5, slug: 'ch-05', file: 'chapter-05.draft.md' },
  { num: 6, slug: 'ch-06', file: 'chapter-06.draft.md' },
];

export async function loadChapters(workDir) {
  const arcDir = path.join(workDir, 'microarcs', 'microarc-01');
  const chapters = [];

  for (const entry of MICROARC_01) {
    const full = path.join(arcDir, entry.file);
    let raw;
    try {
      raw = await readFile(full, 'utf8');
    } catch {
      console.warn(`  warning: chapter file not found: ${entry.file}`);
      continue;
    }
    chapters.push({
      ...entry,
      title: extractTitle(raw),
      html:  mdToHtml(raw),
    });
  }

  return {
    arcId:       'microarc-01',
    arcTitle:    'Awakening',
    arcSubtitle: 'MicroArc 1',
    pov:         'David',
    chapters,
  };
}

// ─── MD → HTML ───────────────────────────────────────────────────────────────

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function extractTitle(md) {
  const m = md.match(/^#\s+(.+)$/m);
  return m ? m[1].trim() : '';
}

export function mdToHtml(md) {
  // Split on blank lines to get paragraphs/blocks
  const blocks = md.split(/\n{2,}/);
  const parts = [];

  for (const block of blocks) {
    const trimmed = block.trim();
    if (!trimmed) continue;

    // H1 title line — skip (rendered separately by layout)
    if (trimmed.startsWith('# ')) continue;

    // Inline [system message] highlight — applied after escaping
    const escaped = esc(trimmed.replace(/\n/g, ' '));
    const withSys = escaped.replace(/\[([^\]]+)\]/g, '<span class="sys-msg">[$1]</span>');
    parts.push(`<p>${withSys}</p>`);
  }

  return parts.join('\n');
}
