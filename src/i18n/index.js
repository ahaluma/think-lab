import de from './de.js';

const LANGS = { de };
let current = LANGS.de;

export function setLang(code) {
  current = LANGS[code] || LANGS.de;
}

/** t('ui.start'), t('map.solved', { n: 2, m: 10 }); arrays come back as arrays. */
export function t(path, vars = {}) {
  const v = path.split('.').reduce((o, k) => (o == null ? o : o[k]), current);
  if (typeof v !== 'string') return v ?? path;
  return v.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
}
