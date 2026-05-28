export const LANGS = {
  en: {
    code: 'en',
    prefix: '',
    labels: {
      home: 'Home',
      wiki: 'Wiki',
      reader: 'Reader',
      companion: 'Companion',
      timeline: 'Timeline',
      about: 'About',
      source: 'Source',
      updated: 'Updated',
      status: 'Status',
      canon: 'Canon',
      continueTo: 'Continue to',
    },
  },
  de: {
    code: 'de',
    prefix: '/de',
    labels: {
      home: 'Start',
      wiki: 'Wiki',
      reader: 'Lesen',
      companion: 'Karte',
      timeline: 'Zeitlinie',
      about: 'Projekt',
      source: 'Quelle',
      updated: 'Aktualisiert',
      status: 'Status',
      canon: 'Kanon',
      continueTo: 'Weiter zu',
    },
  },
};

export function langConfig(lang = 'en') {
  return LANGS[lang] || LANGS.en;
}

export function langPath(path, lang = 'en') {
  const cfg = langConfig(lang);
  if (!path || path === '/') return cfg.prefix ? `${cfg.prefix}/` : '/';
  const clean = path.startsWith('/') ? path : `/${path}`;
  return cfg.prefix ? `${cfg.prefix}${clean}` : clean;
}

export function otherLangPath(path, lang = 'en') {
  return langPath(path, lang === 'de' ? 'en' : 'de');
}

