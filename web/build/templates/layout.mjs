import { h } from '../lib/render.mjs';
import { langConfig, langPath, otherLangPath } from '../lib/i18n.mjs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const logoSvg = readFileSync(
  path.resolve(fileURLToPath(import.meta.url), '../../../site/assets/img/logo.svg'),
  'utf8'
).replace(/<\?xml[^>]*\?>/, '');

export function layout({ title, description, active, canon, body, extraHead = '', bodyClass = '', lang = 'en', currentPath = '/' }) {
  const cfg = langConfig(lang);
  const labels = cfg.labels;
  const fullTitle = title === 'Aeonthera'
    ? 'Aeonthera — Post-Cyberpunk Progression Sci-Fi'
    : `${title} · Aeonthera`;

  return h`<!DOCTYPE html>
<html lang="${cfg.code}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${fullTitle}</title>
  <meta name="description" content="${description || 'Aeonthera — strukturierter Sci-Fi-Kanon: Reader, Wiki, Companion.'}">
  <link rel="icon" type="image/svg+xml" href="/assets/img/favicon.svg">
  <link rel="stylesheet" href="/assets/css/base.css?v=20260526-i18n-contrast">
  <link rel="alternate" hreflang="en" href="${otherLangPath(currentPath, 'de')}">
  <link rel="alternate" hreflang="de" href="${otherLangPath(currentPath, 'en')}">
  <meta name="theme-color" content="#0a0a0f">
  ${h.raw(extraHead)}
</head>
<body${bodyClass ? h` class="${bodyClass}"` : ''}>
  <nav class="site-nav">
    <a href="${langPath('/', lang)}" class="brand" aria-label="Aeonthera home">
      ${h.raw(logoSvg)}
      <span class="brand-name">AEONTHERA<span class="brand-ver">v${canon.version.version}</span></span>
    </a>
    <div class="nav-links">
      <a href="${langPath('/', lang)}"           class="${active === 'home'      ? 'active' : ''}">${labels.home}</a>
      <a href="${langPath('/wiki/', lang)}"      class="${active === 'wiki'      ? 'active' : ''}">${labels.wiki}</a>
      <a href="${langPath('/reader/', lang)}"    class="${active === 'reader'    ? 'active' : ''}">${labels.reader}</a>
      <a href="${langPath('/companion/', lang)}" class="${active === 'companion' ? 'active' : ''}">${labels.companion}</a>
      <a href="${langPath('/timeline/', lang)}"  class="${active === 'timeline'  ? 'active' : ''}">${labels.timeline}</a>
      <a href="${langPath('/about/', lang)}"     class="${active === 'about'     ? 'active' : ''}">${labels.about}</a>
      <span class="lang-switch">
        <a href="${otherLangPath(currentPath, 'de')}" class="${lang === 'en' ? 'active-lang' : ''}">EN</a>
        <span>/</span>
        <a href="${otherLangPath(currentPath, 'en')}" class="${lang === 'de' ? 'active-lang' : ''}">DE</a>
      </span>
    </div>
  </nav>

  <main>${body}</main>

  <footer class="site-footer">
    <div>
      Aeonthera ${labels.canon} · v${canon.version.version} · ${canon.version.status}
      ${canon.version.lastUpdated ? h` · ${labels.updated} ${canon.version.lastUpdated}` : ''}
    </div>
    <div class="right">
      <a href="${langPath('/about/', lang)}">${labels.about}</a> ·
      <a href="https://github.com/" rel="noopener">${labels.source}</a>
    </div>
  </footer>
</body>
</html>
`;
}
