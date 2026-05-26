import { h } from '../lib/render.mjs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const logoSvg = readFileSync(
  path.resolve(fileURLToPath(import.meta.url), '../../../site/assets/img/logo.svg'),
  'utf8'
).replace(/<\?xml[^>]*\?>/, '');

export function layout({ title, description, active, canon, body, extraHead = '', bodyClass = '' }) {
  const fullTitle = title === 'Aeonthera'
    ? 'Aeonthera — Post-Cyberpunk Progression Sci-Fi'
    : `${title} · Aeonthera`;

  return h`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${fullTitle}</title>
  <meta name="description" content="${description || 'Aeonthera — strukturierter Sci-Fi-Kanon: Reader, Wiki, Companion.'}">
  <link rel="icon" type="image/svg+xml" href="/assets/img/favicon.svg">
  <link rel="stylesheet" href="/assets/css/base.css">
  <meta name="theme-color" content="#0a0a0f">
  ${h.raw(extraHead)}
</head>
<body${bodyClass ? h` class="${bodyClass}"` : ''}>
  <nav class="site-nav">
    <a href="/" class="brand" aria-label="Aeonthera home">
      ${h.raw(logoSvg)}
      <span class="brand-name">AEONTHERA<span class="brand-ver">v${canon.version.version}</span></span>
    </a>
    <div class="nav-links">
      <a href="/"           class="${active === 'home'      ? 'active' : ''}">Home</a>
      <a href="/wiki/"      class="${active === 'wiki'      ? 'active' : ''}">Wiki</a>
      <a href="/reader/"    class="${active === 'reader'    ? 'active' : ''}">Reader</a>
      <a href="/companion/" class="${active === 'companion' ? 'active' : ''}">Companion</a>
      <a href="/about/"     class="${active === 'about'     ? 'active' : ''}">About</a>
    </div>
  </nav>

  <main>${body}</main>

  <footer class="site-footer">
    <div>
      Aeonthera Canon · v${canon.version.version} · ${canon.version.status}
      ${canon.version.lastUpdated ? h` · Updated ${canon.version.lastUpdated}` : ''}
    </div>
    <div class="right">
      <a href="/about/">About</a> ·
      <a href="https://github.com/" rel="noopener">Source</a>
    </div>
  </footer>
</body>
</html>
`;
}
